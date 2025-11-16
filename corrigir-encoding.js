const fs = require('fs');
const path = 'c:\\Users\\darkf\\OneDrive\\Documentos\\ematech\\script.js';

console.log('📖 Lendo arquivo...');
let content = fs.readFileSync(path, 'utf8');

console.log('🔍 Procurando problemas...');
const problemas = {
    'Válue': (content.match(/Válue/g) || []).length,
    'VálidateSection': (content.match(/VálidateSection/g) || []).length,
    'isVálid': (content.match(/isVálid/g) || []).length,
};

console.log('Problemas encontrados:');
Object.entries(problemas).forEach(([k,v]) => console.log(`  ${k}: ${v}`));

console.log('\n🔧 Corrigindo...');
content = content
    .split('Válue').join('value')
    .split('VálidateSection').join('validateSection')
    .split('isVálid').join('isValid');

console.log('💾 Salvando...');
fs.writeFileSync(path, content, 'utf8');

console.log('✅ CONCLUÍDO!');
console.log('\n🔍 Verificando correções...');
const newContent = fs.readFileSync(path, 'utf8');
console.log('Válue restantes:', (newContent.match(/Válue/g) || []).length);
console.log('value corretos:', (newContent.match(/\.value/g) || []).length);
