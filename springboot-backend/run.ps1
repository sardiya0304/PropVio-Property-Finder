# Load .env into the current process, then start Spring Boot
$envFile = "$PSScriptRoot\.env"
if (-not (Test-Path $envFile)) {
    Write-Error ".env not found at $envFile"; exit 1
}

Get-Content $envFile | Where-Object { $_ -notmatch '^\s*#' -and $_ -match '=' } | ForEach-Object {
    $kv = $_ -split '=', 2
    $key   = $kv[0].Trim()
    $value = $kv[1].Trim()
    [System.Environment]::SetEnvironmentVariable($key, $value, 'Process')
}

Write-Host "Env loaded from .env — starting Spring Boot..." -ForegroundColor Cyan

# Use the bundled Maven wrapper if `mvn` isn't installed on PATH.
if (Get-Command mvn -ErrorAction SilentlyContinue) {
    mvn spring-boot:run
} else {
    $wrapperJar = "$PSScriptRoot\.mvn\wrapper\maven-wrapper.jar"
    java -cp $wrapperJar "-Dmaven.multiModuleProjectDirectory=$PSScriptRoot" org.apache.maven.wrapper.MavenWrapperMain spring-boot:run
}
