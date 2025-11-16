const fs = require('fs');
const path = require('path');

const filePath = 'c:\\Users\\darkf\\OneDrive\\Documentos\\ematech\\script.js';

console.log('Lendo arquivo...');
let content = fs.readFileSync(filePath, 'utf8');

// Emojis corrompidos -> corretos
const emojiMap = [
    [/ðŸš€/g, '🚀'],
    [/ðŸŒ/g, '🌍'],
    [/ðŸ"/g, '📍'],
    [/ðŸ"„/g, '🔄'],
    [/ðŸ"¡/g, '📡'],
    [/ðŸŽ¯/g, '🎯'],
    [/ðŸ"Š/g, '📊'],
    [/ðŸ'¡/g, '💡'],
    [/âœ…/g, '✅'],
    [/âŒ/g, '❌'],
];

// Caracteres acentuados corrompidos -> corretos
const charMap = [
    [/formulÃ¡rio/g, 'formulário'],
    [/MÃ³dulo/g, 'Módulo'],
    [/pÃºblicos/g, 'públicos'],
    [/prioritÃ¡rios/g, 'prioritários'],
    [/InicializaÃ§Ã£o/g, 'Inicialização'],
    [/nÃ£o/g, 'não'],
    [/sincronizaÃ§Ã£o/g, 'sincronização'],
    [/sessÃ£o/g, 'sessão'],
    [/pÃ¡gina/g, 'página'],
    [/geolocalizaÃ§Ã£o/g, 'geolocalização'],
    [/questionÃ¡rios/g, 'questionários'],
    [/vocÃª/g, 'você'],
    [/disponÃ­vel/g, 'disponível'],
    [/PosiÃ§Ã£o/g, 'Posição'],
    [/PrecisÃ£o/g, 'Precisão'],
    [/Â±/g, '±'],
    [/contÃ­nuo/g, 'contínuo'],
    [/apÃ³s/g, 'após'],
    [/Ã¡rea/g, 'área'],
    [/VÃ¡/g, 'Vá'],
    [/tentatiVás/g, 'tentativas'],
    [/TentatiVá/g, 'Tentativa'],
    [/MAX_TENTATIVáS/g, 'MAX_TENTATIVAS'],
    [/mÃ¡xima/g, 'máxima'],
    [/rÃ¡pido/g, 'rápido'],
    [/atÃ©/g, 'até'],
    [/ConfiguraÃ§Ã£o/g, 'Configuração'],
    [/â±ï¸/g, '⏱️'],
];

console.log('Aplicando correções de emojis...');
emojiMap.forEach(([wrong, correct]) => {
    content = content.replace(wrong, correct);
});

console.log('Aplicando correções de caracteres acentuados...');
charMap.forEach(([wrong, correct]) => {
    content = content.replace(wrong, correct);
});

console.log('Salvando arquivo...');
fs.writeFileSync(filePath, content, 'utf8');

console.log('✅ Encoding corrigido com sucesso!');
console.log(`📝 Arquivo: ${filePath}`);
console.log(`📊 Emojis corrigidos: ${emojiMap.length} tipos`);
console.log(`📊 Caracteres corrigidos: ${charMap.length} tipos`);
