# -*- coding: utf-8 -*-
import re

file_path = r"c:\Users\darkf\OneDrive\Documentos\ematech\script.js"

print("📖 Lendo arquivo...")
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

print("🔧 Aplicando correções...")

# Lista COMPLETA de correções
replacements = [
    # Nomes de funções e variáveis CRÍTICAS
    ('VálidateSection', 'validateSection'),
    ('Válidar', 'validar'),
    ('Válidando', 'validando'),
    ('VálidaÃ§Ã£o', 'validação'),
    ('Válidação', 'validação'),
    
    # Palavras com encoding errado
    ('aVánÃ§ar', 'avançar'),
    ('AVánÃ§ar', 'Avançar'),
    ('seÃ§Ã£o', 'seção'),
    ('prÃ³xima', 'próxima'),
    ('prÃ³ximo', 'próximo'),
    ('obrigatÃ³rios', 'obrigatórios'),
    ('perÃ­odo', 'período'),
    ('cÃ³digo', 'código'),
    ('inelegÃ­vel', 'inelegível'),
    ('IdentificaÃ§Ã£o', 'Identificação'),
    ('QuestÃ£o', 'Questão'),
    ('NÃƒO', 'NÃO'),
    
    # Emojis corrompidos
    ('ðŸ"', '📝'),
    ('ðŸ"‹', '📋'),
    ('âŒ', '❌'),
]

for old, new in replacements:
    before_count = content.count(old)
    content = content.replace(old, new)
    after_count = content.count(old)
    if before_count > 0:
        print(f"  ✅ {old} → {new} : {before_count} correções")

print("💾 Salvando arquivo...")
with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("✅ Correções aplicadas com sucesso!")
