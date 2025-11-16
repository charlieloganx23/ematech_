# INICIAR SERVIDOR PARA TABLETS - EMATECH

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "SERVIDOR HTTP PARA TABLETS" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Detectar IP
$myIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*" } | Select-Object -First 1).IPAddress

Write-Host "Configurando servidor...`n" -ForegroundColor Yellow
Write-Host "Seu IP: $myIP" -ForegroundColor White
Write-Host "Porta: 8080" -ForegroundColor White
Write-Host "`nURL para os tablets:" -ForegroundColor Cyan
Write-Host "`n  http://${myIP}:8080/`n" -ForegroundColor Green

# Copiar URL para clipboard
Set-Clipboard -Value "http://${myIP}:8080/"
Write-Host "[OK] URL copiada para clipboard!`n" -ForegroundColor Green

# Verificar se MySQL esta rodando
$mysql = Get-Process -Name "mysqld" -ErrorAction SilentlyContinue
if ($mysql) {
    Write-Host "[OK] MySQL rodando" -ForegroundColor Green
} else {
    Write-Host "[AVISO] MySQL nao esta rodando!" -ForegroundColor Yellow
    Write-Host "        Inicie o MySQL pelo XAMPP Control Panel`n" -ForegroundColor Yellow
}

# Configurar Firewall (porta 8080)
Write-Host "`nConfigurando Firewall..." -ForegroundColor Yellow
netsh advfirewall firewall delete rule name="Ematech Tablets" | Out-Null
netsh advfirewall firewall add rule name="Ematech Tablets" dir=in action=allow protocol=TCP localport=8080 enable=yes profile=any | Out-Null
Write-Host "[OK] Firewall configurado (porta 8080)`n" -ForegroundColor Green

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Iniciando servidor Python..." -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Pressione Ctrl+C para parar o servidor`n" -ForegroundColor Yellow

# Iniciar servidor Python
& "C:\Users\darkf\AppData\Local\Programs\Python\Python312\python.exe" "c:\Users\darkf\OneDrive\Documentos\ematech\servidor-tablets.py"
