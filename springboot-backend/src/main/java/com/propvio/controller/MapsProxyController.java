package com.propvio.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.URL;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Resolves shortened Google Maps URLs (goo.gl/maps, maps.app.goo.gl) to their
 * final destination so the frontend can extract lat/lon coordinates.
 *
 * Only Google Maps domains are allowed — anything else is rejected to prevent SSRF.
 */
@RestController
public class MapsProxyController {

    private static final Set<String> ALLOWED_HOSTS = Set.of(
        "maps.google.com",
        "www.google.com",
        "maps.app.goo.gl",
        "goo.gl",
        "maps.googleapis.com",
        "google.com"
    );

    // All known patterns for lat/lon in Google Maps URLs
    private static final Pattern[] COORD_PATTERNS = {
        Pattern.compile("@(-?\\d+\\.\\d+),(-?\\d+\\.\\d+)"),          // @lat,lon
        Pattern.compile("[?&]q=(-?\\d+\\.\\d+)[,+](-?\\d+\\.\\d+)"), // ?q=lat,lon
        Pattern.compile("[?&]ll=(-?\\d+\\.\\d+),(-?\\d+\\.\\d+)"),    // ?ll=lat,lon
        Pattern.compile("/place/(-?\\d+\\.\\d+),(-?\\d+\\.\\d+)"),    // /place/lat,lon
        Pattern.compile("[?&]sll=(-?\\d+\\.\\d+),(-?\\d+\\.\\d+)"),   // ?sll=lat,lon
    };

    // GET /api/util/resolve-maps?url=https://maps.app.goo.gl/XXXX
    @GetMapping("/api/util/resolve-maps")
    public ResponseEntity<Map<String, Object>> resolveMaps(@RequestParam String url) {
        Map<String, Object> result = new LinkedHashMap<>();

        // Validate that URL is from a Google Maps domain
        try {
            URI uri = new URI(url);
            String host = uri.getHost();
            if (host == null) {
                result.put("error", "Invalid URL: no host");
                return ResponseEntity.badRequest().body(result);
            }
            boolean allowed = ALLOWED_HOSTS.stream().anyMatch(h -> host.equals(h) || host.endsWith("." + h));
            if (!allowed) {
                result.put("error", "Only Google Maps URLs are allowed");
                return ResponseEntity.badRequest().body(result);
            }
        } catch (URISyntaxException e) {
            result.put("error", "Malformed URL");
            return ResponseEntity.badRequest().body(result);
        }

        // Follow redirects manually (HEAD requests, up to 10 hops)
        try {
            String resolvedUrl = followRedirects(url, 10);
            result.put("resolvedUrl", resolvedUrl);

            // Try to extract coordinates from the resolved URL
            for (Pattern p : COORD_PATTERNS) {
                Matcher m = p.matcher(resolvedUrl);
                if (m.find()) {
                    result.put("lat", Double.parseDouble(m.group(1)));
                    result.put("lon", Double.parseDouble(m.group(2)));
                    break;
                }
            }

            return ResponseEntity.ok(result);
        } catch (IOException e) {
            result.put("error", "Failed to resolve URL: " + e.getMessage());
            return ResponseEntity.status(502).body(result);
        }
    }

    /**
     * Follows HTTP 3xx redirects up to maxHops times using HEAD requests.
     * Returns the final URL after all redirects.
     */
    private String followRedirects(String startUrl, int maxHops) throws IOException {
        String currentUrl = startUrl;
        for (int i = 0; i < maxHops; i++) {
            HttpURLConnection conn = (HttpURLConnection) new URL(currentUrl).openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setRequestMethod("HEAD");
            conn.setConnectTimeout(6000);
            conn.setReadTimeout(6000);
            conn.setRequestProperty("User-Agent",
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36");
            conn.setRequestProperty("Accept-Language", "en-US,en;q=0.9");

            int status;
            String location;
            try {
                status   = conn.getResponseCode();
                location = conn.getHeaderField("Location");
            } finally {
                conn.disconnect();
            }

            if (status >= 300 && status < 400 && location != null) {
                // Handle relative redirects
                if (!location.startsWith("http")) {
                    URL base = new URL(currentUrl);
                    currentUrl = new URL(base, location).toString();
                } else {
                    currentUrl = location;
                }
            } else {
                break; // Not a redirect or no Location header — we've reached the final URL
            }
        }
        return currentUrl;
    }
}
