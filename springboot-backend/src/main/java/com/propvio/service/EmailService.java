package com.propvio.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.mail.from-name:Propvio}")
    private String fromName;

    @Value("${app.website.url}")
    private String websiteUrl;

    // ── Public email methods ─────────────────────────────────────────────────

    @Async
    public void sendEmailVerification(String to, String name, String token) {
        String url = websiteUrl + "/verify-email/" + token;
        String body = """
                <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#111827">Verify your email address</h2>
                <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6">
                  Hi %s, thanks for signing up! Click the button below to verify your email and activate your Propvio account.
                </p>
                %s
                <p style="margin:24px 0 0;color:#9ca3af;font-size:13px">
                  This link expires in <strong>24 hours</strong>. If you didn't create an account, you can safely ignore this email.
                </p>
                """.formatted(name, button(url, "Verify Email", "#1a56db"));
        send(to, "Verify your Propvio email", layout(body, "#1a56db"));
    }

    @Async
    public void sendWelcomeEmail(String to, String name) {
        String body = """
                <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#111827">Welcome to Propvio! 🎉</h2>
                <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6">
                  Hi %s, your email is verified and your account is ready. Start exploring thousands of properties across India.
                </p>
                %s
                """.formatted(name, button(websiteUrl, "Browse Properties", "#1a56db"));
        send(to, "Welcome to Propvio!", layout(body, "#1a56db"));
    }

    @Async
    public void sendAppointmentConfirmed(String to, String name, String propertyTitle,
                                         String date, String time, String meetingLink) {
        String meetingSection = (meetingLink != null && !meetingLink.isBlank())
                ? "<p style=\"margin:24px 0 8px;color:#374151;font-size:14px;font-weight:600\">Meeting Link</p>"
                  + button(meetingLink, "Join Meeting", "#1a56db")
                : "<p style=\"margin:16px 0 0;color:#6b7280;font-size:14px\">"
                  + "Our team will share meeting details with you shortly.</p>";

        String body = """
                <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#111827">Appointment Confirmed ✓</h2>
                <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6">
                  Hi %s, your appointment has been confirmed. Here are your booking details:
                </p>

                <table width="100%%" cellpadding="0" cellspacing="0"
                       style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;margin:0 0 24px">
                  <tr>
                    <td style="padding:20px 24px">
                      <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:#111827">%s</p>
                      <table cellpadding="0" cellspacing="0">
                        <tr>
                          <td style="padding:4px 20px 4px 0;color:#6b7280;font-size:14px;white-space:nowrap">📅 Date</td>
                          <td style="padding:4px 0;color:#111827;font-size:14px;font-weight:600">%s</td>
                        </tr>
                        <tr>
                          <td style="padding:4px 20px 4px 0;color:#6b7280;font-size:14px;white-space:nowrap">🕐 Time</td>
                          <td style="padding:4px 0;color:#111827;font-size:14px;font-weight:600">%s</td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                %s

                <p style="margin:28px 0 0;color:#9ca3af;font-size:13px">
                  Need to reschedule? <a href="%s/appointments" style="color:#1a56db;text-decoration:none">Manage your appointments</a>
                </p>
                """.formatted(name, propertyTitle, date, time, meetingSection, websiteUrl);
        send(to, "Appointment Confirmed — " + propertyTitle, layout(body, "#16a34a"));
    }

    @Async
    public void sendAppointmentCancelled(String to, String name, String propertyTitle,
                                         String date, String reason) {
        String reasonBlock = (reason != null && !reason.isBlank())
                ? """
                  <table width="100%%" cellpadding="0" cellspacing="0"
                         style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;margin:16px 0 0">
                    <tr><td style="padding:16px 20px">
                      <p style="margin:0 0 4px;font-size:13px;font-weight:600;color:#dc2626">Reason</p>
                      <p style="margin:0;font-size:14px;color:#374151">%s</p>
                    </td></tr>
                  </table>
                  """.formatted(reason)
                : "";

        String body = """
                <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#111827">Appointment Cancelled</h2>
                <p style="margin:0 0 16px;color:#6b7280;font-size:15px;line-height:1.6">
                  Hi %s, your appointment for <strong>%s</strong> on <strong>%s</strong> has been cancelled.
                </p>
                %s
                <p style="margin:28px 0 16px;color:#374151;font-size:14px">
                  Would you like to book a new appointment?
                </p>
                %s
                """.formatted(name, propertyTitle, date, reasonBlock, button(websiteUrl, "Browse Properties", "#1a56db"));
        send(to, "Appointment Cancelled — " + propertyTitle, layout(body, "#dc2626"));
    }

    @Async
    public void sendPasswordResetEmail(String to, String token) {
        String url = websiteUrl + "/reset/" + token;
        String body = """
                <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#111827">Reset your password</h2>
                <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6">
                  We received a request to reset your Propvio password. Click the button below to choose a new one.
                </p>
                %s
                <p style="margin:24px 0 0;color:#9ca3af;font-size:13px">
                  This link expires in <strong>10 minutes</strong>. If you didn't request a password reset, ignore this email — your account is safe.
                </p>
                """.formatted(button(url, "Reset Password", "#1a56db"));
        send(to, "Reset your Propvio password", layout(body, "#1a56db"));
    }

    // ── Private helpers ──────────────────────────────────────────────────────

    private String button(String url, String label, String color) {
        return """
               <table cellpadding="0" cellspacing="0">
                 <tr>
                   <td style="background:%s;border-radius:8px">
                     <a href="%s"
                        style="display:inline-block;padding:14px 28px;color:#fff;font-size:15px;font-weight:600;text-decoration:none;font-family:sans-serif">
                       %s
                     </a>
                   </td>
                 </tr>
               </table>
               """.formatted(color, url, label);
    }

    private String layout(String content, String accentColor) {
        return """
               <!DOCTYPE html>
               <html lang="en">
               <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
               <body style="margin:0;padding:0;background:#f3f4f6;font-family:'Helvetica Neue',Arial,sans-serif">
                 <table width="100%%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:40px 16px">
                   <tr><td align="center">

                     <table width="600" cellpadding="0" cellspacing="0"
                            style="max-width:600px;width:100%%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)">

                       <!-- Header -->
                       <tr>
                         <td style="background:%s;padding:28px 40px;text-align:center">
                           <span style="color:#ffffff;font-size:26px;font-weight:800;letter-spacing:-0.5px;font-family:'Helvetica Neue',Arial,sans-serif">
                             Propvio
                           </span>
                         </td>
                       </tr>

                       <!-- Body -->
                       <tr>
                         <td style="padding:40px 40px 32px">
                           %s
                         </td>
                       </tr>

                       <!-- Footer -->
                       <tr>
                         <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:20px 40px;text-align:center">
                           <p style="margin:0 0 4px;color:#9ca3af;font-size:12px">
                             © 2025 Propvio &nbsp;·&nbsp;
                             <a href="%s" style="color:#6b7280;text-decoration:none">Visit Website</a>
                           </p>
                           <p style="margin:0;color:#d1d5db;font-size:11px">
                             This email was sent by Propvio. Please do not reply to this email.
                           </p>
                         </td>
                       </tr>

                     </table>
                   </td></tr>
                 </table>
               </body>
               </html>
               """.formatted(accentColor, content, websiteUrl);
    }

    private void send(String to, String subject, String html) {
        try {
            System.out.println("[EmailService] Sending '" + subject + "' from <" + fromEmail + "> to <" + to + ">");
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setFrom(new InternetAddress(fromEmail, fromName, "UTF-8"));
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(msg);
            System.out.println("[EmailService] SUCCESS — email delivered to " + to);
        } catch (Exception e) {
            // Log but don't crash. Print the full cause chain so Gmail's real
            // response (535 bad credentials vs 454 rate-limit) is visible —
            // e.getMessage() alone just says "Authentication failed".
            System.err.println("[EmailService] Failed to send to " + to + " (from <" + fromEmail + ">): " + e.getMessage());
            Throwable cause = e.getCause();
            while (cause != null) {
                System.err.println("[EmailService]   caused by: " + cause.getClass().getSimpleName() + " — " + cause.getMessage());
                cause = cause.getCause();
            }
        }
    }
}
