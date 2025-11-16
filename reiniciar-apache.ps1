# REINICIAR APACHE MANUALMENTE

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "REINICIAR APACHE" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Parar todos os processos Apache
Write-Host "Parando Apache..." -ForegroundColor Yellow
Stop-Process -Name "httpd" -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 3

$apache = Get-Process -Name "httpd" -ErrorAction SilentlyContinue
if ($apache) {
    Write-Host "[AVISO] Ainda existem processos Apache rodando`n" -ForegroundColor Yellow
} else {
    Write-Host "[OK] Apache parado`n" -ForegroundColor Green
}

Write-Host "========================================" -ForegroundColor Yellow
Write-Host "ACAO NECESSARIA:" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Yellow

Write-Host "1. Abra o XAMPP Control Panel" -ForegroundColor White
Write-Host "2. Clique em STOP no Apache (se estiver rodando)" -ForegroundColor White
Write-Host "3. Aguarde alguns segundos" -ForegroundColor White
Write-Host "4. Clique em START no Apache" -ForegroundColor White
Write-Host "5. Aguarde ate aparecer 'Running' em verde`n" -ForegroundColor White

Write-Host "Depois volte aqui e pressione qualquer tecla...`n" -ForegroundColor Cyan

# Abrir XAMPP Control Panel
$xamppControl = "C:\xampp\xampp-control.exe"
if (Test-Path $xamppControl) {
    Write-Host "Abrindo XAMPP Control Panel...`n" -ForegroundColor Yellow
    Start-Process $xamppControl
}

pause

# Testar apos reiniciar
Write-Host "`nTestando acesso..." -ForegroundColor Yellow

$myIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*" } | Select-Object -First 1).IPAddress

try {
    $response = Invoke-WebRequest -Uri "http://$myIP/ematech/" -UseBasicParsing -TimeoutSec 10
    
    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host "SUCESSO!" -ForegroundColor Green
    Write-Host "========================================`n" -ForegroundColor Green
    
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "`nURL para compartilhar:" -ForegroundColor Cyan
    Write-Host "`n  http://$myIP/ematech/`n" -ForegroundColor White
    Write-Host "========================================`n" -ForegroundColor Cyan
    
    Set-Clipboard -Value "http://$myIP/ematech/"
    Write-Host "URL copiada! Cole com Ctrl+V`n" -ForegroundColor Green
    
} catch {
    Write-Host "`n========================================" -ForegroundColor Red
    Write-Host "AINDA COM PROBLEMA" -ForegroundColor Red
    Write-Host "========================================`n" -ForegroundColor Red
    
    Write-Host "Erro: $($_.Exception.Message)`n" -ForegroundColor Yellow
    
    Write-Host "Verificando configuracao..." -ForegroundColor Yellow
    
    # Verificar Listen
    $listen = Get-Content "C:\xampp\apache\conf\httpd.conf" | Select-String -Pattern "^Listen" | Where-Object { $_ -notmatch "^#" } | Select-Object -First 1
    Write-Host "Listen configurado: $listen`n" -ForegroundColor Gray
    
    # Verificar porta
    $port80 = netstat -ano | findstr ":80 " | findstr "LISTENING"
    if ($port80) {
        Write-Host "Porta 80 em uso:" -ForegroundColor Gray
        $port80 | ForEach-Object { Write-Host "  $_" -ForegroundColor Gray }
    } else {
        Write-Host "[ERRO] Porta 80 NAO esta em uso!`n" -ForegroundColor Red
    }
    
    Write-Host "`nPossivel causa: Outra aplicacao usando porta 80" -ForegroundColor Yellow
    Write-Host "Verifique se Skype ou IIS estao rodando`n" -ForegroundColor Gray
}

pause
