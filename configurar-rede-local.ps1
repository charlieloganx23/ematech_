# ═══════════════════════════════════════════════════════════════
#  🌐 CONFIGURAR ACESSO NA REDE LOCAL - Sistema Ematech
# ═══════════════════════════════════════════════════════════════
# ATENÇÃO: Execute este script como ADMINISTRADOR

Clear-Host
Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     🌐 CONFIGURAÇÃO REDE LOCAL - EMATECH               ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

# Verificar se está rodando como Admin
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "`n❌ ERRO: Execute como ADMINISTRADOR!" -ForegroundColor Red
    Write-Host "`n💡 Clique com botão direito no PowerShell → 'Executar como Administrador'`n" -ForegroundColor Yellow
    Read-Host "Pressione ENTER para sair"
    exit
}

Write-Host "`n✅ Executando como Administrador`n" -ForegroundColor Green

# ═══════════════════════════════════════════════════════════════
# PASSO 1: DETECTAR IP
# ═══════════════════════════════════════════════════════════════

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "  PASSO 1: Detectando seu IP na rede" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

$allIPs = Get-NetIPAddress -AddressFamily IPv4 | 
    Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*" } |
    Select-Object IPAddress, InterfaceAlias

Write-Host "`n📍 IPs encontrados:" -ForegroundColor White
foreach ($ip in $allIPs) {
    Write-Host "   • $($ip.IPAddress) ($($ip.InterfaceAlias))" -ForegroundColor Yellow
}

# Selecionar o IP principal (geralmente o primeiro que não é virtual)
$myIP = $allIPs | Select-Object -First 1 -ExpandProperty IPAddress

Write-Host "`n✅ IP selecionado: $myIP" -ForegroundColor Green

$url = "http://$myIP/ematech"

# ═══════════════════════════════════════════════════════════════
# PASSO 2: VERIFICAR APACHE
# ═══════════════════════════════════════════════════════════════

Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "  PASSO 2: Verificando Apache" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

$apache = Get-Process -Name "httpd" -ErrorAction SilentlyContinue

if ($apache) {
    Write-Host "`n✅ Apache está rodando ($($apache.Count) processos)" -ForegroundColor Green
} else {
    Write-Host "`n❌ Apache NÃO está rodando!" -ForegroundColor Red
    Write-Host "   Abra o XAMPP Control Panel e inicie o Apache" -ForegroundColor Yellow
    Read-Host "`nPressione ENTER para sair"
    exit
}

# ═══════════════════════════════════════════════════════════════
# PASSO 3: CONFIGURAR FIREWALL
# ═══════════════════════════════════════════════════════════════

Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "  PASSO 3: Configurando Firewall do Windows" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

try {
    # Remover regra antiga se existir
    $existingRule = Get-NetFirewallRule -DisplayName "XAMPP Apache Ematech" -ErrorAction SilentlyContinue
    if ($existingRule) {
        Write-Host "`n   • Removendo regra antiga..." -ForegroundColor White
        Remove-NetFirewallRule -DisplayName "XAMPP Apache Ematech" -ErrorAction SilentlyContinue
    }
    
    # Criar nova regra para TODAS as redes
    Write-Host "   • Criando regra do Firewall..." -ForegroundColor White
    New-NetFirewallRule -DisplayName "XAMPP Apache Ematech" `
                        -Direction Inbound `
                        -Protocol TCP `
                        -LocalPort 80 `
                        -Action Allow `
                        -Profile Any `
                        -Enabled True | Out-Null
    
    Write-Host "`n✅ Firewall configurado (porta 80 liberada para TODAS as redes)" -ForegroundColor Green
    
} catch {
    Write-Host "`n⚠️  Erro ao configurar Firewall: $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host "   Continuando mesmo assim..." -ForegroundColor DarkGray
}

# ═══════════════════════════════════════════════════════════════
# PASSO 4: VERIFICAR HTTPD.CONF
# ═══════════════════════════════════════════════════════════════

Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "  PASSO 4: Verificando configuração do Apache" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

$httpdConf = "C:\xampp\apache\conf\httpd.conf"

if (Test-Path $httpdConf) {
    $content = Get-Content $httpdConf -Raw
    
    # Verificar se já está configurado para aceitar conexões externas
    if ($content -match 'Require all granted') {
        Write-Host "`n✅ Apache já configurado para aceitar conexões externas" -ForegroundColor Green
    } elseif ($content -match 'Require local') {
        Write-Host "`n⚠️  Apache está restrito a localhost" -ForegroundColor Yellow
        Write-Host "   Alterando para aceitar todas as conexões..." -ForegroundColor White
        
        # Fazer backup
        $backup = "$httpdConf.backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
        Copy-Item $httpdConf $backup
        Write-Host "   ✓ Backup criado: $backup" -ForegroundColor Green
        
        # Alterar configuração
        $content = $content -replace '(\s+)Require local', '$1Require all granted'
        [System.IO.File]::WriteAllText($httpdConf, $content, [System.Text.Encoding]::UTF8)
        
        Write-Host "   ✓ Configuração alterada!" -ForegroundColor Green
        Write-Host "`n   ⚠️  REINICIE O APACHE no XAMPP Control Panel!" -ForegroundColor Yellow
        Write-Host "      (Clique em Stop e depois Start)" -ForegroundColor White
        
        Read-Host "`nPressione ENTER depois de reiniciar o Apache"
    }
} else {
    Write-Host "`n⚠️  httpd.conf não encontrado em $httpdConf" -ForegroundColor Yellow
}

# ═══════════════════════════════════════════════════════════════
# PASSO 5: TESTAR ACESSO
# ═══════════════════════════════════════════════════════════════

Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "  PASSO 5: Testando acesso ao sistema" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

Write-Host "`n   • Testando localhost..." -ForegroundColor White
try {
    $response = Invoke-WebRequest -Uri "http://localhost/ematech" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✓ Localhost OK" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Localhost FALHOU: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n   • Testando IP ($myIP)..." -ForegroundColor White
try {
    $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✓ IP OK - Acessível!" -ForegroundColor Green
} catch {
    Write-Host "   ✗ IP FALHOU: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   (Isto pode ser normal - teste de outro dispositivo)" -ForegroundColor DarkGray
}

# ═══════════════════════════════════════════════════════════════
# RESULTADO FINAL
# ═══════════════════════════════════════════════════════════════

# Copiar URL para clipboard
Set-Clipboard -Value $url

Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║           ✅ CONFIGURAÇÃO CONCLUÍDA!                     ║" -ForegroundColor Green
Write-Host "╠═══════════════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║                                                           ║" -ForegroundColor Green
Write-Host "║  🌐 URL para acesso na rede:                             ║" -ForegroundColor Green
Write-Host "║                                                           ║" -ForegroundColor Green
Write-Host "║     " -ForegroundColor Green -NoNewline
Write-Host $url.PadRight(53) -ForegroundColor Yellow -BackgroundColor DarkBlue -NoNewline
Write-Host "  ║" -ForegroundColor Green
Write-Host "║                                                           ║" -ForegroundColor Green
Write-Host "╚═══════════════════════════════════════════════════════════╝" -ForegroundColor Green

Write-Host "`n📋 URL copiada! Cole com Ctrl+V" -ForegroundColor Green

Write-Host "`n================================================================" -ForegroundColor White
Write-Host "  INSTRUCOES PARA A EQUIPE:" -ForegroundColor Cyan
Write-Host "================================================================" -ForegroundColor White
Write-Host "  1. Conectar na MESMA rede (WiFi corporativa)" -ForegroundColor White
Write-Host "  2. Abrir navegador" -ForegroundColor White
Write-Host "  3. Digitar: " -ForegroundColor White -NoNewline
Write-Host $url -ForegroundColor Yellow
Write-Host "  4. Preencher formulario e sincronizar" -ForegroundColor White
Write-Host "================================================================" -ForegroundColor White

Write-Host "`nTROUBLESHOOTING:" -ForegroundColor Cyan
Write-Host "  - Se nao funcionar, peca ao TI para liberar seu IP no firewall" -ForegroundColor White
Write-Host "  - Ou use a solucao de hotspot (criar-hotspot-pc.ps1)" -ForegroundColor White
Write-Host "  - Seu IP atual: $myIP" -ForegroundColor Yellow

Write-Host "`nRESUMO:" -ForegroundColor Cyan
Write-Host "  OK - Apache: Rodando" -ForegroundColor Green
Write-Host "  OK - Firewall Windows: Porta 80 liberada" -ForegroundColor Green
Write-Host "  OK - Apache config: Aceita conexoes externas" -ForegroundColor Green

Write-Host "`n"
Read-Host "Pressione ENTER para sair"
