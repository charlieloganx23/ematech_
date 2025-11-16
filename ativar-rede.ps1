# CONFIGURACAO REDE LOCAL - EMATECH
# Execute como ADMINISTRADOR

Clear-Host

# Verificar Admin
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERRO: Execute como ADMINISTRADOR!" -ForegroundColor Red
    Read-Host "Pressione ENTER para sair"
    exit
}

Write-Host "`nCONFIGURACAO DE REDE LOCAL - EMATECH`n" -ForegroundColor Cyan

# Pegar IP
$myIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*" } | Select-Object -First 1).IPAddress

Write-Host "Seu IP: $myIP" -ForegroundColor Yellow

# Verificar Apache
$apache = Get-Process -Name "httpd" -ErrorAction SilentlyContinue
if (-not $apache) {
    Write-Host "`nERRO: Apache nao esta rodando!" -ForegroundColor Red
    Write-Host "Abra o XAMPP e inicie o Apache`n" -ForegroundColor Yellow
    Read-Host "Pressione ENTER para sair"
    exit
}
Write-Host "Apache: OK" -ForegroundColor Green

# FIREWALL - Criar regra SIMPLES
Write-Host "`nConfigurando Firewall..." -ForegroundColor Cyan

# Remover regra antiga
netsh advfirewall firewall delete rule name="Apache Ematech" 2>$null | Out-Null

# Criar nova regra
netsh advfirewall firewall add rule name="Apache Ematech" dir=in action=allow protocol=TCP localport=80 | Out-Null

Write-Host "Firewall: OK (porta 80 liberada)" -ForegroundColor Green

# APACHE CONFIG
Write-Host "`nConfigurando Apache..." -ForegroundColor Cyan

$httpdConf = "C:\xampp\apache\conf\httpd.conf"

if (Test-Path $httpdConf) {
    $content = Get-Content $httpdConf -Raw
    
    if ($content -notmatch 'Require all granted') {
        # Backup
        Copy-Item $httpdConf "$httpdConf.backup" -Force
        
        # Mudar de "Require local" para "Require all granted"
        $content = $content -replace 'Require local', 'Require all granted'
        $content | Set-Content $httpdConf -Encoding UTF8
        
        Write-Host "Apache configurado!" -ForegroundColor Green
        Write-Host "`nREINICIE O APACHE NO XAMPP:" -ForegroundColor Yellow
        Write-Host "1. Abra XAMPP Control Panel" -ForegroundColor White
        Write-Host "2. Clique em STOP no Apache" -ForegroundColor White
        Write-Host "3. Clique em START no Apache" -ForegroundColor White
        
        Read-Host "`nPressione ENTER apos reiniciar o Apache"
    } else {
        Write-Host "Apache: OK (ja aceita conexoes externas)" -ForegroundColor Green
    }
}

# URL Final
$url = "http://$myIP/ematech"

Write-Host "`n================================================================" -ForegroundColor Green
Write-Host "CONFIGURACAO CONCLUIDA!" -ForegroundColor Green
Write-Host "================================================================" -ForegroundColor Green
Write-Host "`nURL PARA COMPARTILHAR:" -ForegroundColor Cyan
Write-Host "`n  $url" -ForegroundColor Yellow
Write-Host "`n================================================================" -ForegroundColor Green

# Copiar URL
Set-Clipboard -Value $url
Write-Host "`nURL copiada! Cole com Ctrl+V`n" -ForegroundColor Green

Write-Host "INSTRUCOES PARA A EQUIPE:" -ForegroundColor Cyan
Write-Host "1. Conectar na mesma rede WiFi" -ForegroundColor White
Write-Host "2. Abrir navegador" -ForegroundColor White
Write-Host "3. Digitar: $url" -ForegroundColor Yellow
Write-Host "4. Usar o sistema normalmente`n" -ForegroundColor White

Read-Host "Pressione ENTER para sair"
