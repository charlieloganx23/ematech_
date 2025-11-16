# -*- coding: utf-8 -*-
import codecs

file_path = r"c:\Users\darkf\OneDrive\Documentos\ematech\script.js"

# Ler arquivo
with codecs.open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Mapeamento de emojis corrompidos para corretos
emoji_fixes = {
    'ðŸš€': '🚀',
    'ðŸŒ': '🌍',
    'ðŸ"': '📍',
    'ðŸ"„': '🔄',
    'ðŸ"¡': '📡',
    'ðŸŽ¯': '🎯',
    'ðŸ"Š': '📊',
    'ðŸ'¡': '💡',
    'âœ…': '✅',
    'âŒ': '❌',
}

# Aplicar correções de emojis
for wrong, correct in emoji_fixes.items():
    content = content.replace(wrong, correct)

# Mapeamento de caracteres acentuados corrompidos
char_fixes = {
    'formulÃ¡rio': 'formulário',
    'MÃ³dulo': 'Módulo',
    'pÃºblicos': 'públicos',
    'prioritÃ¡rios': 'prioritários',
    'InicializaÃ§Ã£o': 'Inicialização',
    'nÃ£o': 'não',
    'sincronizaÃ§Ã£o': 'sincronização',
    'sessÃ£o': 'sessão',
    'pÃ¡gina': 'página',
    'geolocalizaÃ§Ã£o': 'geolocalização',
    'questionÃ¡rios': 'questionários',
    'vocÃª': 'você',
    'disponÃ­vel': 'disponível',
    'PosiÃ§Ã£o': 'Posição',
    'PrecisÃ£o': 'Precisão',
    'Â±': '±',
    'contÃ­nuo': 'contínuo',
    'apÃ³s': 'após',
    'Ã¡rea': 'área',
    'VÃ¡': 'Vá',
    'tentatiVás': 'tentativas',
    'TentatiVá': 'Tentativa',
    'MAX_TENTATIVáS': 'MAX_TENTATIVAS',
    'mÃ¡xima': 'máxima',
    'rÃ¡pido': 'rápido',
    'atÃ©': 'até',
    'ConfiguraÃ§Ã£o': 'Configuração',
    'â±ï¸': '⏱️',
}

# Aplicar correções de caracteres
for wrong, correct in char_fixes.items():
    content = content.replace(wrong, correct)

# Salvar arquivo corrigido
with codecs.open(file_path, 'w', encoding='utf-8-sig') as f:
    f.write(content)

print("✅ Encoding corrigido com sucesso!")
print(f"📝 Arquivo: {file_path}")
print(f"📊 Total de emojis corrigidos: {len(emoji_fixes)}")
print(f"📊 Total de caracteres acentuados corrigidos: {len(char_fixes)}")
