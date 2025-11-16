const fs = require('fs');

const filePath = 'c:\\Users\\darkf\\OneDrive\\Documentos\\ematech\\script.js';

console.log('📖 Lendo arquivo...');
let content = fs.readFileSync(filePath, 'utf8');

console.log('🔧 Aplicando correções...');

// Correções de variáveis e propriedades CRÍTICAS
const criticalFixes = [
    [/input\.Válue/g, 'input.value'],
    [/\.Válue/g, '.value'],
    [/isVálid/g, 'isValid'],
    [/function VálidateSection/g, 'function validateSection'],
    [/VálidateSection\(/g, 'validateSection('],
    [/setInterVál/g, 'setInterval'],
];

criticalFixes.forEach(([pattern, replacement]) => {
    const before = (content.match(pattern) || []).length;
    content = content.replace(pattern, replacement);
    const after = (content.match(pattern) || []).length;
    if (before > 0) {
        console.log(`  ✅ ${pattern} : ${before} encontradas → ${before - after} corrigidas`);
    }
});

// Correções de texto
const textFixes = {
    'tentatiVá': 'tentativa',
    'TentatiVá': 'Tentativa',
    'aVánÃ§ar': 'avançar',
    'AVánÃ§ar': 'Avançar',
    'seÃ§Ã£o': 'seção',
    'Válidar': 'Validar',
    'Válidando': 'Validando',
    'VálidaÃ§Ã£o': 'Validação',
    'prÃ³xima': 'próxima',
    'prÃ³ximo': 'próximo',
    'estÃ¡': 'está',
    'estÃ£o': 'estão',
    'obrigatÃ³rios': 'obrigatórios',
};

Object.entries(textFixes).forEach(([wrong, correct]) => {
    const before = (content.match(new RegExp(wrong, 'g')) || []).length;
    content = content.replace(new RegExp(wrong, 'g'), correct);
    if (before > 0) {
        console.log(`  ✅ ${wrong} → ${correct} : ${before} correções`);
    }
});

console.log('💾 Salvando arquivo...');
fs.writeFileSync(filePath, content, 'utf8');

console.log('✅ Encoding totalmente corrigido!');
console.log('📊 Arquivo salvo com sucesso');
