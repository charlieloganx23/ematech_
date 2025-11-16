# Script para corrigir problemas de encoding no script.js
$ErrorActionPreference = "Stop"

$file = "c:\Users\darkf\OneDrive\Documentos\ematech\script.js"

Write-Host "Lendo arquivo..." -ForegroundColor Cyan
$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

Write-Host "Aplicando correcoes de caracteres especiais..." -ForegroundColor Cyan

# Correções de acentuação
$corrections = @{
    'formulÃ¡rio' = 'formulário'
    'MÃ³dulo' = 'Módulo'
    'pÃºblicos' = 'públicos'
    'prioritÃ¡rios' = 'prioritários'
    'InicializaÃ§Ã£o' = 'Inicialização'
    'nÃ£o' = 'não'
    'sincronizaÃ§Ã£o' = 'sincronização'
    'sessÃ£o' = 'sessão'
    'pÃ¡gina' = 'página'
    'geolocalizaÃ§Ã£o' = 'geolocalização'
    'questionÃ¡rios' = 'questionários'
    'vocÃª' = 'você'
    'disponÃ­vel' = 'disponível'
    'PosiÃ§Ã£o' = 'Posição'
    'PrecisÃ£o' = 'Precisão'
    'Â±' = '±'
    'contÃ­nuo' = 'contínuo'
    'apÃ³s' = 'após'
    'Ã¡rea' = 'área'
    'VÃ¡' = 'Vá'
    'cÃ³digo' = 'código'
    'nÃºmero' = 'número'
    'atÃ©' = 'até'
    'Ã ' = 'à'
    'tambÃ©m' = 'também'
    'validaÃ§Ã£o' = 'validação'
    'informaÃ§Ã£o' = 'informação'
    'informaÃ§Ãµes' = 'informações'
    'condiÃ§Ã£o' = 'condição'
    'seleÃ§Ã£o' = 'seleção'
    'opÃ§Ã£o' = 'opção'
    'opÃ§Ãµes' = 'opções'
    'obrigatÃ³rio' = 'obrigatório'
    'obrigatÃ³rios' = 'obrigatórios'
    'obrigatÃ³ria' = 'obrigatória'
    'nÃ­vel' = 'nível'
    'pÃ¡ginas' = 'páginas'
    'cÃ³digos' = 'códigos'
}

foreach ($wrong in $corrections.Keys) {
    $correct = $corrections[$wrong]
    $content = $content -replace [regex]::Escape($wrong), $correct
}

Write-Host "Aplicando correcoes de emojis..." -ForegroundColor Cyan

# Correções de emojis (usando códigos)
$emojiMap = @{
    'ðŸš€' = [char]0x1F680  # foguete
    'ðŸŒ' = [char]0x1F30D   # globo
    'ðŸ"' = [char]0x1F4CD   # pin
    'ðŸ"„' = [char]0x1F504  # reload
    'ðŸ"¡' = [char]0x1F4E1  # satélite
    'ðŸŽ¯' = [char]0x1F3AF  # alvo
    'ðŸ"Š' = [char]0x1F4CA  # gráfico
    'ðŸ'¡' = [char]0x1F4A1  # lâmpada
    'âœ…' = [char]0x2705   # check verde
    'âŒ' = [char]0x274C    # X vermelho
}

foreach ($wrong in $emojiMap.Keys) {
    $correct = $emojiMap[$wrong]
    $content = $content -replace [regex]::Escape($wrong), $correct
}

Write-Host "Salvando arquivo corrigido..." -ForegroundColor Cyan
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText($file, $content, $utf8NoBom)

Write-Host "SUCESSO: Encoding corrigido com sucesso!" -ForegroundColor Green
Write-Host ""
Write-Host "Resumo das correcoes aplicadas:" -ForegroundColor Yellow
Write-Host "   - Caracteres acentuados: $($corrections.Count) tipos"
Write-Host "   - Emojis: 10 tipos"
Write-Host ""
