# CORRIGIR APACHE PARA ACEITAR CONEXOES EXTERNAS

# Verificar se esta rodando como Admin
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERRO: Execute como Administrador!" -ForegroundColor Red
    pause
    exit
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "CORRIGIR CONFIGURACAO DO APACHE" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$httpdConf = "C:\xampp\apache\conf\httpd.conf"

# Backup
$backupFile = "$httpdConf.backup-listen"
Write-Host "Criando backup..." -ForegroundColor Yellow
Copy-Item $httpdConf $backupFile -Force
Write-Host "[OK] Backup: $backupFile`n" -ForegroundColor Green

# Ler conteudo
Write-Host "Atualizando httpd.conf..." -ForegroundColor Yellow
$content = Get-Content $httpdConf -Raw

# Substituir Listen 80 por Listen 0.0.0.0:80
$content = $content -replace '(?m)^Listen 80$', 'Listen 0.0.0.0:80'

# Salvar
$content | Set-Content $httpdConf -Encoding UTF8

Write-Host "[OK] Configuracao atualizada`n" -ForegroundColor Green

# Reiniciar Apache
Write-Host "Reiniciando Apache..." -ForegroundColor Yellow

# Parar Apache
Stop-Process -Name "httpd" -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Iniciar Apache
$apacheBin = "C:\xampp\apache\bin\httpd.exe"
if (Test-Path $apacheBin) {
    Start-Process $apacheBin -WindowStyle Hidden
    Start-Sleep -Seconds 3
    
    $apache = Get-Process -Name "httpd" -ErrorAction SilentlyContinue
    if ($apache) {
        Write-Host "[OK] Apache reiniciado`n" -ForegroundColor Green
    } else {
        Write-Host "[ERRO] Apache nao reiniciou! Inicie manualmente pelo XAMPP Control Panel`n" -ForegroundColor Red
    }
} else {
    Write-Host "[AVISO] Reinicie o Apache manualmente pelo XAMPP Control Panel`n" -ForegroundColor Yellow
}

# Testar
Write-Host "Testando acesso..." -ForegroundColor Yellow
$myIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*" } | Select-Object -First 1).IPAddress

Start-Sleep -Seconds 2

try {
    $response = Invoke-WebRequest -Uri "http://$myIP/ematech/" -UseBasicParsing -TimeoutSec 10
    Write-Host "[OK] Acesso via IP funcionando! Status: $($response.StatusCode)`n" -ForegroundColor Green
    
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "CORRECAO CONCLUIDA COM SUCESSO!" -ForegroundColor Green
    Write-Host "========================================`n" -ForegroundColor Green
    
    Write-Host "URL para compartilhar:" -ForegroundColor Cyan
    Write-Host "`n  http://$myIP/ematech/`n" -ForegroundColor White
    Write-Host "========================================`n" -ForegroundColor Cyan
    
    # Copiar para clipboard
    Set-Clipboard -Value "http://$myIP/ematech/"
    Write-Host "URL copiada! Cole com Ctrl+V`n" -ForegroundColor Green
    
} catch {
    Write-Host "[ERRO] Ainda nao conseguiu acessar via IP: $($_.Exception.Message)`n" -ForegroundColor Red
    Write-Host "Tente:" -ForegroundColor Yellow
    Write-Host "1. Reinicie o Apache pelo XAMPP Control Panel" -ForegroundColor Gray
    Write-Host "2. Execute o diagnostico-rede.ps1 novamente`n" -ForegroundColor Gray
}

pause
