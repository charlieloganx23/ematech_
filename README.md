# Formulário de Pesquisa - EMATER

## 📋 Descrição

Sistema de formulário online para coleta de informações de pequenos produtores rurais assistidos pela EMATER (Empresa de Assistência Técnica e Extensão Rural).

## 🚀 Funcionalidades Implementadas

### ✅ Estrutura Base
- Interface moderna e responsiva
- Design adaptado para dispositivos móveis e desktop
- Barra de progresso visual
- Sistema de navegação entre seções

### ✅ Roteamentos Implementados
- **Código 900**: Inelegível para pesquisa (quando não é produtor assistido pela EMATER)
- **Código 901**: Recusa em participar do questionário

### ✅ Recursos Técnicos
- Salvamento automático em localStorage
- Recuperação de formulário não concluído
- Validação de campos obrigatórios
- Geração de protocolo único
- Download de comprovante de participação
- Timestamps de início e fim
- Registro de encerramentos

## 📁 Estrutura de Arquivos

```
ematech/
├── index.html          # Estrutura HTML do formulário
├── styles.css          # Estilos e design responsivo
├── script.js           # Lógica e funcionalidades JavaScript
└── README.md           # Documentação (este arquivo)
```

## 🎯 Como Usar

1. Abra o arquivo `index.html` em um navegador moderno
2. O formulário iniciará na tela de consentimento
3. Responda as perguntas e navegue pelas seções
4. Os dados são salvos automaticamente
5. Ao concluir, receba seu protocolo e baixe o comprovante

## 📊 Próximos Passos (Sprints)

### Sprint Atual
- ✅ Estrutura base criada
- ✅ Roteamentos 900 e 901 implementados
- ⏳ Aguardando blocos de perguntas para adicionar seções

### Próximas Funcionalidades
- [ ] Adicionar blocos de perguntas conforme enviados
- [ ] Implementar validações específicas por tipo de pergunta
- [ ] Backend para armazenamento permanente
- [ ] Sistema de autenticação para técnicos
- [ ] Dashboard administrativo
- [ ] Relatórios e exportação de dados
- [ ] Integração com banco de dados
- [ ] API REST para submissão de formulários

## 🔧 Tecnologias Utilizadas

- **HTML5**: Estrutura semântica
- **CSS3**: Design responsivo com variáveis CSS
- **JavaScript**: Lógica do formulário (Vanilla JS)
- **localStorage**: Persistência temporária de dados

## 📝 Formato de Dados

### Estrutura do FormData
```javascript
{
  consentimento: "sim/nao",
  elegibilidade: "sim/nao",
  codigoEncerramento: 900 | 901 | null,
  timestampInicio: "ISO 8601",
  timestampFim: "ISO 8601",
  protocolo: "EMATER-{timestamp}-{random}",
  respostas: {
    // Campos dinâmicos conforme perguntas adicionadas
  }
}
```

## 🎨 Paleta de Cores

- **Verde Principal**: #2e7d32
- **Verde Secundário**: #558b2f
- **Verde Accent**: #7cb342
- **Fundo Claro**: #f1f8e9
- **Erro**: #d32f2f
- **Aviso**: #f57c00
- **Sucesso**: #388e3c

## 📱 Responsividade

O formulário é totalmente responsivo e adapta-se a:
- Desktop (> 768px)
- Tablet (768px)
- Mobile (< 768px)

## 🔐 Códigos de Encerramento

- **900**: Inelegível para pesquisa
- **901**: Recusa em participar

## 💾 Armazenamento Local

O sistema utiliza três chaves no localStorage:
- `emater_form_data`: Dados do formulário em andamento
- `emater_formularios_completos`: Formulários finalizados
- `emater_encerramentos`: Registros de encerramentos (códigos 900 e 901)

## 👨‍💻 Desenvolvimento

Para adicionar novas seções/perguntas:

1. Adicione uma nova `<section>` no HTML com o ID sequencial
2. Ajuste a lógica de navegação em `script.js` se necessário
3. Adicione validações específicas conforme o tipo de pergunta

---

**Status**: 🟢 Pronto para receber os blocos de perguntas
**Versão**: 1.0.0
**Data**: Novembro 2025
