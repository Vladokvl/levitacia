param(
  [string]$Tag = "",
  [string]$CoolifyToken = "",
  [switch]$NoWait
)

$ErrorActionPreference = "Stop"

# Load local deploy overrides (.env.deploy.local is git-ignored via .env*.local)
$rootDir = Split-Path -Parent $PSScriptRoot
$localEnvPath = Join-Path $rootDir ".env.deploy.local"
if (Test-Path $localEnvPath) {
  Get-Content $localEnvPath | ForEach-Object {
    $line = $_.Trim()
    if (-not $line -or $line.StartsWith("#")) { return }
    $idx = $line.IndexOf("=")
    if ($idx -gt 0) {
      $key = $line.Substring(0, $idx).Trim()
      $val = $line.Substring($idx + 1).Trim()
      if (-not [Environment]::GetEnvironmentVariable($key)) {
        [Environment]::SetEnvironmentVariable($key, $val, "Process")
      }
    }
  }
}

$coolifyUrl = if ($env:COOLIFY_URL) { $env:COOLIFY_URL.TrimEnd("/") } else { "https://coolify.zhovtok.work" }
$appUuid = $env:COOLIFY_APP_UUID
$token = if ($CoolifyToken) { $CoolifyToken } else { $env:COOLIFY_API_TOKEN }
$registryImage = if ($env:REGISTRY_IMAGE) { $env:REGISTRY_IMAGE } else { "registry.zhovtok.work/levitacia" }
$imageTag = if ($Tag) { $Tag } elseif ($env:IMAGE_TAG) { $env:IMAGE_TAG } else { "latest" }
$fullImage = "${registryImage}:${imageTag}"

Push-Location $rootDir
try {
  Write-Host "==> [1/3] Building linux/amd64 image: $fullImage" -ForegroundColor Cyan
  docker build --platform linux/amd64 -t $fullImage .
  if ($LASTEXITCODE -ne 0) { throw "Docker build failed." }

  Write-Host "==> [2/3] Pushing image to private registry..." -ForegroundColor Cyan
  docker push $fullImage
  if ($LASTEXITCODE -ne 0) { throw "Docker push failed. Run: docker login registry.zhovtok.work" }

  if (-not $token -or $token -eq "your_coolify_api_token_here" -or -not $appUuid) {
    Write-Host "==> [3/3] Push succeeded! Add COOLIFY_API_TOKEN & COOLIFY_APP_UUID to .env.deploy.local to auto-trigger deploy." -ForegroundColor Yellow
    exit 0
  }

  Write-Host "==> [3/3] Triggering Coolify deploy for $appUuid..." -ForegroundColor Cyan
  $headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type"  = "application/json"
    "Accept"        = "application/json"
  }
  $body = @{ uuid = $appUuid; force = $true } | ConvertTo-Json
  $deployRes = Invoke-RestMethod -Method Post -Uri "$coolifyUrl/api/v1/deploy" -Headers $headers -Body $body

  $deploymentUuid = $null
  if ($deployRes.deployments -and $deployRes.deployments.Count -gt 0) {
    $deploymentUuid = $deployRes.deployments[0].deployment_uuid
  } elseif ($deployRes.deployment_uuid) {
    $deploymentUuid = $deployRes.deployment_uuid
  }

  Write-Host "    Queued deployment: $deploymentUuid" -ForegroundColor Green

  if (-not $NoWait -and $deploymentUuid) {
    for ($i = 0; $i -lt 40; $i++) {
      Start-Sleep -Seconds 3
      $statusRes = Invoke-RestMethod -Method Get -Uri "$coolifyUrl/api/v1/deployments/$deploymentUuid" -Headers $headers
      $status = $statusRes.status
      Write-Host "    Status: $status"
      if ($status -eq "finished") {
        Write-Host "==> Deploy finished! Live at https://levitacia.zhovtok.work" -ForegroundColor Green
        exit 0
      }
      if ($status -eq "failed" -or $status -eq "cancelled-by-user") {
        throw "Coolify deployment ended with status: $status"
      }
    }
    Write-Host "    Timed out waiting for status; check Coolify UI for $deploymentUuid." -ForegroundColor Yellow
  }
} finally {
  Pop-Location
}
