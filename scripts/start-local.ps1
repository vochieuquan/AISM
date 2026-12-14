$ErrorActionPreference = 'Stop'
$projectPath = Split-Path -Parent $PSScriptRoot
$localPath = Join-Path $projectPath '.local'
New-Item -ItemType Directory -Path $localPath -Force | Out-Null

function Test-LocalPort([int]$Port) {
    $client = [System.Net.Sockets.TcpClient]::new()
    try {
        $connect = $client.ConnectAsync('127.0.0.1', $Port)
        return $connect.Wait(500) -and $client.Connected
    } catch { return $false }
    finally { $client.Dispose() }
}

if (-not (Test-Path -LiteralPath (Join-Path $projectPath 'backend/.env'))) {
    throw 'Create backend/.env using backend/.env.example first.'
}

if (-not (Test-LocalPort 27017)) {
    $mongoExe = Get-ChildItem (Join-Path $localPath 'mongodb') -Filter mongod.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $mongoExe) { throw 'MongoDB not found. Start your installed MongoDB or extract the official Windows ZIP into .local/mongodb.' }
    $dataPath = Join-Path $localPath 'mongo-data'
    New-Item -ItemType Directory -Path $dataPath -Force | Out-Null
    $logPath = Join-Path $localPath 'mongodb.log'
    Start-Process -FilePath $mongoExe.FullName -ArgumentList @('--dbpath', "`"$dataPath`"", '--bind_ip', '127.0.0.1', '--port', '27017', '--logpath', "`"$logPath`"", '--logappend') -WindowStyle Hidden | Out-Null
    for ($attempt = 0; $attempt -lt 20 -and -not (Test-LocalPort 27017); $attempt++) { Start-Sleep -Milliseconds 500 }
    if (-not (Test-LocalPort 27017)) { throw "MongoDB failed to start. Check $logPath" }
}

$nodePath = (Get-Command node -ErrorAction Stop).Source
if (-not (Test-LocalPort 5000)) {
    Start-Process -FilePath $nodePath -ArgumentList 'server.js' -WorkingDirectory (Join-Path $projectPath 'backend') -WindowStyle Hidden -RedirectStandardOutput (Join-Path $localPath 'backend.log') -RedirectStandardError (Join-Path $localPath 'backend-error.log') | Out-Null
}
if (-not (Test-LocalPort 3000)) {
    Start-Process -FilePath $nodePath -ArgumentList @('node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '3000', '--strictPort') -WorkingDirectory (Join-Path $projectPath 'frontend') -WindowStyle Hidden -RedirectStandardOutput (Join-Path $localPath 'frontend.log') -RedirectStandardError (Join-Path $localPath 'frontend-error.log') | Out-Null
}

for ($attempt = 0; $attempt -lt 30; $attempt++) {
    try {
        $health = Invoke-RestMethod 'http://127.0.0.1:5000/api/health' -TimeoutSec 1
        if ($health.success -and (Test-LocalPort 3000)) {
            Write-Output 'Ready: http://127.0.0.1:3000/estimate'
            return
        }
    } catch { }
    Start-Sleep -Milliseconds 500
}
throw 'App not ready. Check backend-error.log and frontend-error.log inside .local.'
