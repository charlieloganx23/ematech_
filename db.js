// ========== MÓDULO DE BANCO DE DADOS (IndexedDB) ==========
// Sistema de armazenamento local robusto e escalável

const DB_NAME = 'EmatechDB';
const DB_VERSION = 1;
let db = null;

// Inicializar banco de dados
function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        
        request.onerror = () => {
            console.error('Erro ao abrir IndexedDB:', request.error);
            reject(request.error);
        };
        
        request.onsuccess = () => {
            db = request.result;
            console.log('IndexedDB inicializado com sucesso');
            resolve(db);
        };
        
        request.onupgradeneeded = (event) => {
            db = event.target.result;
            console.log('Criando/atualizando estrutura do banco...');
            
            // Store 1: Formulários completos
            if (!db.objectStoreNames.contains('formularios')) {
                const formStore = db.createObjectStore('formularios', { 
                    keyPath: 'protocolo',
                    autoIncrement: false 
                });
                formStore.createIndex('timestamp', 'timestampFim', { unique: false });
                formStore.createIndex('municipio', 'respostas.municipio', { unique: false });
                formStore.createIndex('sincronizado', 'sincronizado', { unique: false });
                console.log('ObjectStore "formularios" criado');
            }
            
            // Store 2: Encerramentos (códigos 900 e 901)
            if (!db.objectStoreNames.contains('encerramentos')) {
                const encStore = db.createObjectStore('encerramentos', { 
                    keyPath: 'id',
                    autoIncrement: true 
                });
                encStore.createIndex('codigo', 'codigo', { unique: false });
                encStore.createIndex('timestamp', 'timestamp', { unique: false });
                encStore.createIndex('sincronizado', 'sincronizado', { unique: false });
                console.log('ObjectStore "encerramentos" criado');
            }
            
            // Store 3: Configurações e metadados
            if (!db.objectStoreNames.contains('configuracoes')) {
                const configStore = db.createObjectStore('configuracoes', { 
                    keyPath: 'chave' 
                });
                console.log('ObjectStore "configuracoes" criado');
            }
            
            // Store 4: Fila de sincronização
            if (!db.objectStoreNames.contains('fila_sync')) {
                const syncStore = db.createObjectStore('fila_sync', { 
                    keyPath: 'id',
                    autoIncrement: true 
                });
                syncStore.createIndex('tipo', 'tipo', { unique: false });
                syncStore.createIndex('timestamp', 'timestamp', { unique: false });
                console.log('ObjectStore "fila_sync" criado');
            }
        };
    });
}

// ========== OPERAÇÕES DE FORMULÁRIOS ==========

// Salvar formulário completo
async function salvarFormulario(formulario) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['formularios'], 'readwrite');
        const store = transaction.objectStore('formularios');
        
        // Adicionar flag de sincronização
        formulario.sincronizado = false;
        formulario.dataSalvamento = new Date().toISOString();
        
        const request = store.put(formulario);
        
        request.onsuccess = () => {
            console.log('Formulário salvo:', formulario.protocolo);
            
            // Adicionar à fila de sincronização
            adicionarFilaSync('formulario', formulario.protocolo);
            
            resolve(formulario.protocolo);
        };
        
        request.onerror = () => {
            console.error('Erro ao salvar formulário:', request.error);
            reject(request.error);
        };
    });
}

// Buscar formulário por protocolo
async function buscarFormulario(protocolo) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['formularios'], 'readonly');
        const store = transaction.objectStore('formularios');
        const request = store.get(protocolo);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Listar todos os formulários
async function listarFormularios(filtros = {}) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['formularios'], 'readonly');
        const store = transaction.objectStore('formularios');
        const request = store.getAll();
        
        request.onsuccess = () => {
            let formularios = request.result;
            
            // Aplicar filtros se fornecidos
            if (filtros.sincronizado !== undefined) {
                formularios = formularios.filter(f => f.sincronizado === filtros.sincronizado);
            }
            
            if (filtros.dataInicio) {
                formularios = formularios.filter(f => f.timestampFim >= filtros.dataInicio);
            }
            
            if (filtros.dataFim) {
                formularios = formularios.filter(f => f.timestampFim <= filtros.dataFim);
            }
            
            resolve(formularios);
        };
        
        request.onerror = () => reject(request.error);
    });
}

// Contar formulários
async function contarFormularios() {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['formularios'], 'readonly');
        const store = transaction.objectStore('formularios');
        const request = store.count();
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// ========== OPERAÇÕES DE ENCERRAMENTOS ==========

// Salvar encerramento
async function salvarEncerramento(encerramento) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['encerramentos'], 'readwrite');
        const store = transaction.objectStore('encerramentos');
        
        encerramento.sincronizado = false;
        encerramento.dataSalvamento = new Date().toISOString();
        
        const request = store.add(encerramento);
        
        request.onsuccess = () => {
            console.log('Encerramento salvo:', encerramento.codigo);
            adicionarFilaSync('encerramento', request.result);
            resolve(request.result);
        };
        
        request.onerror = () => reject(request.error);
    });
}

// Listar encerramentos
async function listarEncerramentos() {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['encerramentos'], 'readonly');
        const store = transaction.objectStore('encerramentos');
        const request = store.getAll();
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// ========== FILA DE SINCRONIZAÇÃO ==========

// Adicionar item à fila de sincronização
async function adicionarFilaSync(tipo, referencia) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['fila_sync'], 'readwrite');
        const store = transaction.objectStore('fila_sync');
        
        const item = {
            tipo: tipo,
            referencia: referencia,
            timestamp: new Date().toISOString(),
            tentativas: 0
        };
        
        const request = store.add(item);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Listar itens pendentes de sincronização
async function listarFilaSync() {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['fila_sync'], 'readonly');
        const store = transaction.objectStore('fila_sync');
        const request = store.getAll();
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Remover item da fila após sincronização bem-sucedida
async function removerFilaSync(id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['fila_sync'], 'readwrite');
        const store = transaction.objectStore('fila_sync');
        const request = store.delete(id);
        
        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
}

// Marcar formulário como sincronizado
async function marcarSincronizado(protocolo) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['formularios'], 'readwrite');
        const store = transaction.objectStore('formularios');
        
        const getRequest = store.get(protocolo);
        
        getRequest.onsuccess = () => {
            const formulario = getRequest.result;
            if (formulario) {
                formulario.sincronizado = true;
                formulario.dataSincronizacao = new Date().toISOString();
                
                const putRequest = store.put(formulario);
                putRequest.onsuccess = () => resolve(true);
                putRequest.onerror = () => reject(putRequest.error);
            } else {
                reject(new Error('Formulário não encontrado'));
            }
        };
        
        getRequest.onerror = () => reject(getRequest.error);
    });
}

// ========== CONFIGURAÇÕES ==========

// Salvar configuração
async function salvarConfig(chave, valor) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['configuracoes'], 'readwrite');
        const store = transaction.objectStore('configuracoes');
        
        const request = store.put({ chave, valor, timestamp: new Date().toISOString() });
        
        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
}

// Buscar configuração
async function buscarConfig(chave) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['configuracoes'], 'readonly');
        const store = transaction.objectStore('configuracoes');
        const request = store.get(chave);
        
        request.onsuccess = () => resolve(request.result ? request.result.valor : null);
        request.onerror = () => reject(request.error);
    });
}

// ========== ESTATÍSTICAS ==========

// Obter estatísticas gerais
async function obterEstatisticas() {
    const [totalFormularios, totalEncerramentos, filaPendente] = await Promise.all([
        contarFormularios(),
        listarEncerramentos().then(e => e.length),
        listarFilaSync().then(f => f.length)
    ]);
    
    const formularios = await listarFormularios();
    const naoSincronizados = formularios.filter(f => !f.sincronizado).length;
    
    const encerramentos = await listarEncerramentos();
    const recusas = encerramentos.filter(e => e.codigo === 901).length;
    const inelegiveis = encerramentos.filter(e => e.codigo === 900).length;
    
    return {
        totalFormularios,
        totalEncerramentos,
        recusas,
        inelegiveis,
        filaPendente,
        naoSincronizados,
        sincronizados: totalFormularios - naoSincronizados
    };
}

// ========== EXPORTAÇÃO E BACKUP ==========

// Exportar todos os dados
async function exportarTodosDados() {
    const [formularios, encerramentos] = await Promise.all([
        listarFormularios(),
        listarEncerramentos()
    ]);
    
    const stats = await obterEstatisticas();
    
    return {
        versao: DB_VERSION,
        exportadoEm: new Date().toISOString(),
        estatisticas: stats,
        formularios,
        encerramentos
    };
}

// Limpar dados antigos (manutenção)
async function limparDadosAntigos(diasRetencao = 90) {
    const dataLimite = new Date();
    dataLimite.setDate(dataLimite.getDate() - diasRetencao);
    const timestampLimite = dataLimite.toISOString();
    
    const transaction = db.transaction(['formularios'], 'readwrite');
    const store = transaction.objectStore('formularios');
    const index = store.index('timestamp');
    const range = IDBKeyRange.upperBound(timestampLimite);
    
    return new Promise((resolve, reject) => {
        const request = index.openCursor(range);
        let deletados = 0;
        
        request.onsuccess = (event) => {
            const cursor = event.target.result;
            if (cursor) {
                // Só deletar se já estiver sincronizado
                if (cursor.value.sincronizado) {
                    cursor.delete();
                    deletados++;
                }
                cursor.continue();
            } else {
                console.log(`${deletados} registros antigos removidos`);
                resolve(deletados);
            }
        };
        
        request.onerror = () => reject(request.error);
    });
}
