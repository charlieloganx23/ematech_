# ═══════════════════════════════════════════════════════════════
#  🚀 CONFIGURAÇÃO RÁPIDA DE HOTSPOT - Sistema Ematech
# ═══════════════════════════════════════════════════════════════

Clear-Host
Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  📱 CONFIGURAÇÃO AUTOMÁTICA DE HOTSPOT - EMATECH       ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

# Detectar IP do hotspot (192.168.x.x)
Write-Host "`n🔍 Buscando IP do hotspot..." -ForegroundColor Yellow

$hotspotIP = Get-NetIPAddress -AddressFamily IPv4 | 
    Where-Object { $_.IPAddress -like "192.168.*" } |
    Select-Object -First 1 -ExpandProperty IPAddress

if ($hotspotIP) {
    # ✅ HOTSPOT ENCONTRADO
    $url = "http://$hotspotIP/ematech"
    
    Write-Host "✅ HOTSPOT DETECTADO!" -ForegroundColor Green
    Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Green
    Write-Host "║                 📱 URL PARA COMPARTILHAR                  ║" -ForegroundColor Green
    Write-Host "╠═══════════════════════════════════════════════════════════╣" -ForegroundColor Green
    Write-Host "║                                                           ║" -ForegroundColor Green
    Write-Host "║  " -ForegroundColor Green -NoNewline
    Write-Host $url.PadRight(55) -ForegroundColor Yellow -BackgroundColor DarkBlue -NoNewline
    Write-Host "  ║" -ForegroundColor Green
    Write-Host "║                                                           ║" -ForegroundColor Green
    Write-Host "╚═══════════════════════════════════════════════════════════╝" -ForegroundColor Green
    
    # Testar Apache
    Write-Host "`n🧪 Testando Apache..." -ForegroundColor Cyan
    try {
        $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
        Write-Host "✅ Apache está funcionando!" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Apache não responde - verifique se XAMPP está rodando" -ForegroundColor Yellow
    }
    
    # Copiar para clipboard
    Set-Clipboard -Value $url
    Write-Host "`n📋 URL copiada! Cole com Ctrl+V" -ForegroundColor Green
    
    # Instruções simples
    Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor White
    Write-Host "  INSTRUÇÕES PARA A EQUIPE:" -ForegroundColor Cyan
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor White
    Write-Host "  1️⃣  Conectar no mesmo WiFi (hotspot do celular)" -ForegroundColor White
    Write-Host "  2️⃣  Abrir navegador e digitar: " -ForegroundColor White -NoNewline
    Write-Host $url -ForegroundColor Yellow
    Write-Host "  3️⃣  Preencher formulário e sincronizar" -ForegroundColor White
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor White
    
} else {
    # ❌ HOTSPOT NÃO ENCONTRADO
    Write-Host "❌ HOTSPOT NÃO ENCONTRADO!" -ForegroundColor Red
    
    # Mostrar IPs atuais
    $ips = Get-NetIPAddress -AddressFamily IPv4 | 
        Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*" } |
        Select-Object -ExpandProperty IPAddress
    
    Write-Host "`n📍 Você está conectado em:" -ForegroundColor Yellow
    foreach ($ip in $ips) {
        if ($ip -like "10.*") {
            Write-Host "   • $ip (REDE CORPORATIVA)" -ForegroundColor Yellow
        } else {
            Write-Host "   • $ip" -ForegroundColor White
        }
    }
    
    Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║            💡 COMO ATIVAR O HOTSPOT                       ║" -ForegroundColor Cyan
    Write-Host "╠═══════════════════════════════════════════════════════════╣" -ForegroundColor Cyan
    Write-Host "║  1. Abra as configurações do seu CELULAR                 ║" -ForegroundColor White
    Write-Host "║  2. Vá em: Conexões → Ponto de acesso móvel             ║" -ForegroundColor White
    Write-Host "║  3. ATIVE o hotspot                                      ║" -ForegroundColor White
    Write-Host "║  4. No WINDOWS: Conecte no WiFi do celular               ║" -ForegroundColor White
    Write-Host "║  5. Execute este script novamente                        ║" -ForegroundColor White
    Write-Host "╚═══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
}

Write-Host "`n"
Read-Host "Pressione ENTER para sair"
