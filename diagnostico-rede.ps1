# DIAGNOSTICO DE REDE - EMATECH

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "DIAGNOSTICO DE ACESSO A REDE" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# 1. Verificar IP
Write-Host "1. SEU IP:" -ForegroundColor Yellow
$myIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*" } | Select-Object -First 1).IPAddress
Write-Host "   $myIP`n" -ForegroundColor Green

# 2. Verificar Apache
Write-Host "2. APACHE:" -ForegroundColor Yellow
$apache = Get-Process -Name "httpd" -ErrorAction SilentlyContinue
if ($apache) {
    Write-Host "   [OK] Apache rodando ($($apache.Count) processos)`n" -ForegroundColor Green
} else {
    Write-Host "   [ERRO] Apache NAO esta rodando!`n" -ForegroundColor Red
    Write-Host "   Inicie o Apache pelo XAMPP Control Panel`n" -ForegroundColor Yellow
    pause
    exit
}

# 3. Verificar porta 80
Write-Host "3. PORTA 80:" -ForegroundColor Yellow
$port80 = netstat -ano | findstr ":80 "
if ($port80) {
    Write-Host "   [OK] Porta 80 em uso" -ForegroundColor Green
    $port80 | ForEach-Object { Write-Host "   $_" -ForegroundColor Gray }
    Write-Host ""
} else {
    Write-Host "   [ERRO] Porta 80 NAO esta em uso!`n" -ForegroundColor Red
}

# 4. Verificar Listen no httpd.conf
Write-Host "4. CONFIGURACAO LISTEN:" -ForegroundColor Yellow
$listenLines = Get-Content "C:\xampp\apache\conf\httpd.conf" | Select-String -Pattern "^Listen " | Where-Object { $_ -notmatch "^#" }
foreach ($line in $listenLines) {
    Write-Host "   $line" -ForegroundColor Gray
}
Write-Host ""

# 5. Verificar Require no httpd.conf
Write-Host "5. CONFIGURACAO REQUIRE:" -ForegroundColor Yellow
$requireLines = Get-Content "C:\xampp\apache\conf\httpd.conf" | Select-String -Pattern "Require (local|all granted)" | Select-Object -First 3
foreach ($line in $requireLines) {
    if ($line -match "Require all granted") {
        Write-Host "   [OK] $line" -ForegroundColor Green
    } else {
        Write-Host "   [ATENCAO] $line" -ForegroundColor Yellow
    }
}
Write-Host ""

# 6. Testar acesso local
Write-Host "6. TESTE DE ACESSO LOCAL:" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost/ematech/" -UseBasicParsing -TimeoutSec 5
    Write-Host "   [OK] http://localhost/ematech/ - Status: $($response.StatusCode)`n" -ForegroundColor Green
} catch {
    Write-Host "   [ERRO] http://localhost/ematech/ - Erro: $($_.Exception.Message)`n" -ForegroundColor Red
}

# 7. Testar acesso via IP
Write-Host "7. TESTE DE ACESSO VIA IP:" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://$myIP/ematech/" -UseBasicParsing -TimeoutSec 5
    Write-Host "   [OK] http://$myIP/ematech/ - Status: $($response.StatusCode)`n" -ForegroundColor Green
} catch {
    Write-Host "   [ERRO] http://$myIP/ematech/ - Erro: $($_.Exception.Message)`n" -ForegroundColor Red
}

# 8. Verificar Firewall
Write-Host "8. REGRAS DE FIREWALL:" -ForegroundColor Yellow
$fwRule = netsh advfirewall firewall show rule name="Apache Ematech"
if ($fwRule -match "Apache Ematech") {
    Write-Host "   [OK] Regra 'Apache Ematech' existe" -ForegroundColor Green
    $fwRule | Select-String -Pattern "(Enabled|Direction|Action|LocalPort)" | ForEach-Object {
        Write-Host "   $_" -ForegroundColor Gray
    }
} else {
    Write-Host "   [ERRO] Regra 'Apache Ematech' NAO encontrada!`n" -ForegroundColor Red
}
Write-Host ""

# 9. Verificar arquivo index.html
Write-Host "9. ARQUIVOS:" -ForegroundColor Yellow
if (Test-Path "C:\xampp\htdocs\ematech\index.html") {
    Write-Host "   [OK] C:\xampp\htdocs\ematech\index.html existe`n" -ForegroundColor Green
} else {
    Write-Host "   [ERRO] C:\xampp\htdocs\ematech\index.html NAO encontrado!`n" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "RESULTADO DO DIAGNOSTICO" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Analisar e dar recomendacao
$problemas = @()

if (-not $apache) {
    $problemas += "- Apache nao esta rodando"
}

if (-not $port80) {
    $problemas += "- Porta 80 nao esta em uso"
}

$listenIP = $listenLines | Select-String -Pattern "Listen \d+\.\d+\.\d+\.\d+:"
if (-not $listenIP) {
    Write-Host "[PROBLEMA ENCONTRADO]" -ForegroundColor Red
    Write-Host "Apache esta configurado para 'Listen 80' (apenas localhost)" -ForegroundColor Yellow
    Write-Host "`nSOLUCAO: Precisa mudar para 'Listen 0.0.0.0:80' para aceitar conexoes externas`n" -ForegroundColor Green
    $problemas += "- Apache escutando apenas em localhost"
}

if ($problemas.Count -gt 0) {
    Write-Host "PROBLEMAS ENCONTRADOS:" -ForegroundColor Red
    foreach ($problema in $problemas) {
        Write-Host $problema -ForegroundColor Yellow
    }
    Write-Host ""
} else {
    Write-Host "[TUDO CERTO!]" -ForegroundColor Green
    Write-Host "Configuracao parece estar correta." -ForegroundColor Green
    Write-Host "`nSe ainda nao conseguem acessar, pode ser:" -ForegroundColor Yellow
    Write-Host "1. Firewall corporativo bloqueando" -ForegroundColor Gray
    Write-Host "2. Dispositivos em redes/VLANs diferentes" -ForegroundColor Gray
    Write-Host "3. Antivirus bloqueando conexoes" -ForegroundColor Gray
    Write-Host ""
}

Write-Host "URL para compartilhar: http://$myIP/ematech/`n" -ForegroundColor Cyan

pause
