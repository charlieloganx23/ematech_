# ═══════════════════════════════════════════════════════════════
#  🚀 TRANSFORMAR ESTE PC EM HOTSPOT - Sistema Ematech
# ═══════════════════════════════════════════════════════════════
# ATENÇÃO: Execute este script como ADMINISTRADOR

Clear-Host
Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     📡 CRIAR HOTSPOT NO WINDOWS - EMATECH              ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

# Verificar se está rodando como Admin
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "`n❌ ERRO: Este script precisa ser executado como ADMINISTRADOR!" -ForegroundColor Red
    Write-Host "`n💡 Como executar como Admin:" -ForegroundColor Yellow
    Write-Host "   1. Clique com botão direito no PowerShell" -ForegroundColor White
    Write-Host "   2. Escolha 'Executar como Administrador'" -ForegroundColor White
    Write-Host "   3. Execute este script novamente`n" -ForegroundColor White
    Read-Host "Pressione ENTER para sair"
    exit
}

Write-Host "`n✅ Rodando como Administrador`n" -ForegroundColor Green

# Configurações do Hotspot
$HotspotName = "EMATECH-HOTSPOT"
$HotspotPassword = "ematech2025"

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "  CONFIGURAÇÕES DO HOTSPOT:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "  📶 Nome da rede: " -ForegroundColor White -NoNewline
Write-Host $HotspotName -ForegroundColor Yellow
Write-Host "  🔐 Senha:        " -ForegroundColor White -NoNewline
Write-Host $HotspotPassword -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray

Write-Host "`n🔧 Configurando hotspot..." -ForegroundColor Cyan

try {
    # Parar hotspot existente (se houver)
    Stop-NetNatTransition -Name "EmatechNAT" -ErrorAction SilentlyContinue | Out-Null
    netsh wlan stop hostednetwork | Out-Null
    
    # Configurar o hotspot
    Write-Host "   • Criando rede wireless..." -ForegroundColor White
    $result = netsh wlan set hostednetwork mode=allow ssid=$HotspotName key=$HotspotPassword
    
    if ($result -like "*permitido*" -or $result -like "*allowed*") {
        Write-Host "   ✓ Rede configurada" -ForegroundColor Green
    } else {
        throw "Falha ao configurar rede"
    }
    
    # Iniciar o hotspot
    Write-Host "   • Iniciando hotspot..." -ForegroundColor White
    $startResult = netsh wlan start hostednetwork
    
    if ($startResult -like "*iniciada*" -or $startResult -like "*started*") {
        Write-Host "   ✓ Hotspot iniciado!" -ForegroundColor Green
    } else {
        throw "Falha ao iniciar hotspot"
    }
    
    # Aguardar um pouco
    Start-Sleep -Seconds 2
    
    # Descobrir o IP do hotspot
    Write-Host "`n🔍 Detectando IP do hotspot..." -ForegroundColor Cyan
    
    $hotspotAdapter = Get-NetAdapter | Where-Object { $_.InterfaceDescription -like "*Microsoft Wi-Fi Direct*" -or $_.InterfaceDescription -like "*Hosted Network*" }
    
    if ($hotspotAdapter) {
        $hotspotIP = Get-NetIPAddress -InterfaceIndex $hotspotAdapter.InterfaceIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty IPAddress
        
        if (-not $hotspotIP) {
            # Configurar IP manualmente se não foi atribuído
            Write-Host "   • Configurando IP do hotspot..." -ForegroundColor White
            New-NetIPAddress -InterfaceIndex $hotspotAdapter.InterfaceIndex -IPAddress "192.168.137.1" -PrefixLength 24 -ErrorAction SilentlyContinue | Out-Null
            $hotspotIP = "192.168.137.1"
        }
    } else {
        # IP padrão do Windows para hotspot
        $hotspotIP = "192.168.137.1"
    }
    
    Write-Host "   ✓ IP do hotspot: $hotspotIP" -ForegroundColor Green
    
    # Configurar compartilhamento de internet (ICS) - Opcional
    Write-Host "`n🌐 Compartilhamento de Internet:" -ForegroundColor Cyan
    Write-Host "   ⚠️  Configure manualmente se necessário:" -ForegroundColor Yellow
    Write-Host "   1. Painel de Controle → Rede e Internet → Conexões de Rede" -ForegroundColor White
    Write-Host "   2. Clique com botão direito na sua conexão principal (Ethernet/WiFi)" -ForegroundColor White
    Write-Host "   3. Propriedades → Compartilhamento" -ForegroundColor White
    Write-Host "   4. Marque 'Permitir que outros computadores se conectem'" -ForegroundColor White
    Write-Host "   5. Selecione a conexão do hotspot" -ForegroundColor White
    
    # Testar Apache
    $url = "http://$hotspotIP/ematech"
    Write-Host "`n🧪 Testando Apache..." -ForegroundColor Cyan
    try {
        $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
        Write-Host "   ✅ Apache está acessível!" -ForegroundColor Green
    } catch {
        Write-Host "   ⚠️  Apache não responde - verifique se XAMPP está rodando" -ForegroundColor Yellow
    }
    
    # Copiar URL para clipboard
    Set-Clipboard -Value $url
    
    # ═══════════════════════════════════════════════════════════════
    # RESULTADO FINAL
    # ═══════════════════════════════════════════════════════════════
    
    Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Green
    Write-Host "║              ✅ HOTSPOT CRIADO COM SUCESSO!             ║" -ForegroundColor Green
    Write-Host "╠═══════════════════════════════════════════════════════════╣" -ForegroundColor Green
    Write-Host "║                                                           ║" -ForegroundColor Green
    Write-Host "║  📶 Nome da rede WiFi:  " -ForegroundColor Green -NoNewline
    Write-Host $HotspotName.PadRight(30) -ForegroundColor Yellow -NoNewline
    Write-Host "  ║" -ForegroundColor Green
    Write-Host "║  🔐 Senha:              " -ForegroundColor Green -NoNewline
    Write-Host $HotspotPassword.PadRight(30) -ForegroundColor Yellow -NoNewline
    Write-Host "  ║" -ForegroundColor Green
    Write-Host "║                                                           ║" -ForegroundColor Green
    Write-Host "║  🌐 URL do sistema:                                      ║" -ForegroundColor Green
    Write-Host "║     " -ForegroundColor Green -NoNewline
    Write-Host $url.PadRight(53) -ForegroundColor Yellow -BackgroundColor DarkBlue -NoNewline
    Write-Host "  ║" -ForegroundColor Green
    Write-Host "║                                                           ║" -ForegroundColor Green
    Write-Host "╚═══════════════════════════════════════════════════════════╝" -ForegroundColor Green
    
    Write-Host "`n📋 URL copiada! Cole com Ctrl+V no WhatsApp" -ForegroundColor Green
    
    Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor White
    Write-Host "  📱 INSTRUÇÕES PARA A EQUIPE:" -ForegroundColor Cyan
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor White
    Write-Host "  1️⃣  Conectar no WiFi: " -ForegroundColor White -NoNewline
    Write-Host $HotspotName -ForegroundColor Yellow
    Write-Host "  2️⃣  Senha: " -ForegroundColor White -NoNewline
    Write-Host $HotspotPassword -ForegroundColor Yellow
    Write-Host "  3️⃣  Abrir navegador e acessar: " -ForegroundColor White -NoNewline
    Write-Host $url -ForegroundColor Yellow
    Write-Host "  4️⃣  Preencher formulário e sincronizar" -ForegroundColor White
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor White
    
    Write-Host "`n💡 DICAS:" -ForegroundColor Cyan
    Write-Host "   • O hotspot fica ativo até você reiniciar o PC" -ForegroundColor White
    Write-Host "   • Para PARAR: netsh wlan stop hostednetwork" -ForegroundColor White
    Write-Host "   • Para INICIAR novamente: netsh wlan start hostednetwork" -ForegroundColor White
    
} catch {
    Write-Host "`n❌ ERRO ao criar hotspot!" -ForegroundColor Red
    Write-Host "`n⚠️  Erro: $($_.Exception.Message)" -ForegroundColor Yellow
    
    Write-Host "`n💡 POSSÍVEIS CAUSAS:" -ForegroundColor Cyan
    Write-Host "   • Adaptador WiFi não suporta modo hospedado" -ForegroundColor White
    Write-Host "   • Driver WiFi desatualizado" -ForegroundColor White
    Write-Host "   • Serviço de compartilhamento desabilitado" -ForegroundColor White
    
    Write-Host "`n🔧 TESTE SE SEU PC SUPORTA HOTSPOT:" -ForegroundColor Yellow
    Write-Host "   Execute: netsh wlan show drivers" -ForegroundColor White
    Write-Host "   Procure por: 'Rede hospedada com suporte: Sim'" -ForegroundColor White
}

Write-Host "`n"
Read-Host "Pressione ENTER para sair"
