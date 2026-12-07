# Run from the rgr-nodegoat root:  powershell -ExecutionPolicy Bypass -File audit\stage3\start-original.ps1
# Stop:  docker compose -f audit\stage3\docker-compose.original.yml down -v

$ErrorActionPreference = "Stop"
$commit = "c5cb68a"
$target = Join-Path (Split-Path (Get-Location).Path -Parent) "rgr-nodegoat-original"

if (-not (Test-Path $target)) {
    New-Item -ItemType Directory $target | Out-Null
    $tar = Join-Path $env:TEMP "rgr-original.tar"
    git archive $commit -o $tar
    tar -xf $tar -C $target
    Remove-Item $tar
}

docker compose -f audit\stage3\docker-compose.original.yml up -d --build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Output "Done. Open http://127.0.0.1:4001 (the first start takes about a minute)."
