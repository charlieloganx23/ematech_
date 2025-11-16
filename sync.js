// ========== MÓDULO DE SINCRONIZAÇÃO ==========
// Gerencia sincronização de dados com API PHP/MySQL

let statusOnline = navigator.onLine;
let tentativasSyncAuto = 0;
const MAX_TENTATIVAS = 3;

// URL da API (ajustar conforme necessário)
const API_BASE_URL = window.location.origin + '/ematech/api';

// Inicializar sincronização
function initSync() {
    // Monitorar mudanças de conectividade
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Atualizar status inicial
    atualizarIndicadorStatus();
    
    // Verificar fila pendente na inicialização
    verificarFilaPendente();
    
    console.log('Módulo de sincronização inicializado');
    console.log('API Base URL:', API_BASE_URL);
}

// Quando voltar online
function handleOnline() {
    console.log('Conexão restabelecida');
    statusOnline = true;
    atualizarIndicadorStatus();
    
    // Tentar sincronizar automaticamente
    setTimeout(() => {
        sincronizarAutomatico();
    }, 2000); // Aguardar 2s para estabilizar conexão
}

// Quando ficar offline
function handleOffline() {
    console.log('Conexão perdida - Modo offline ativado');
    statusOnline = false;
    atualizarIndicadorStatus();
    
    // Mostrar notificação
    mostrarNotificacao('Você está offline. Os dados serão salvos localmente e sincronizados quando a conexão retornar.', 'info');
}

// Atualizar indicador visual de status
function atualizarIndicadorStatus() {
    const indicador = document.getElementById('status-indicator');
    const badgeSync = document.getElementById('badge-sync');
    
    if (indicador) {
        if (statusOnline) {
            indicador.innerHTML = '<span style="color: #2e7d32;">●</span> Online';
            indicador.className = 'status-badge online';
        } else {
            indicador.innerHTML = '<span style="color: #f57c00;">●</span> Offline';
            indicador.className = 'status-badge offline';
        }
    }
    
    // Atualizar badge de sincronização pendente
    verificarFilaPendente();
}

// Verificar e exibir itens pendentes
async function verificarFilaPendente() {
    if (!db) return;
    
    const fila = await listarFilaSync();
    const badgeSync = document.getElementById('badge-sync');
    
    if (badgeSync) {
        if (fila.length > 0) {
            badgeSync.textContent = fila.length;
            badgeSync.style.display = 'inline-block';
        } else {
            badgeSync.style.display = 'none';
        }
    }
}

// Sincronizar automaticamente
async function sincronizarAutomatico() {
    if (!statusOnline) {
        console.log('Sincronização cancelada: sem conexão');
        return;
    }
    
    if (!db) {
        console.log('Sincronização cancelada: banco não inicializado');
        return;
    }
    
    tentativasSyncAuto++;
    
    try {
        console.log(`Tentativa de sincronização automática ${tentativasSyncAuto}/${MAX_TENTATIVAS}`);
        await sincronizarDados();
        tentativasSyncAuto = 0; // Resetar contador em caso de sucesso
    } catch (error) {
        console.error('Erro na sincronização automática:', error);
        
        if (tentativasSyncAuto < MAX_TENTATIVAS) {
            // Tentar novamente com backoff exponencial
            const delay = Math.pow(2, tentativasSyncAuto) * 5000; // 5s, 10s, 20s
            console.log(`Nova tentativa em ${delay/1000}s`);
            setTimeout(sincronizarAutomatico, delay);
        } else {
            console.log('Limite de tentativas atingido. Sincronização manual necessária.');
            tentativasSyncAuto = 0;
        }
    }
}

// Sincronizar dados manualmente
async function sincronizarManual() {
    const btnSync = document.getElementById('btn-sync-manual');
    
    if (!statusOnline) {
        mostrarNotificacao('Você está offline. Conecte-se à internet para sincronizar.', 'warning');
        return;
    }
    
    if (!db) {
        mostrarNotificacao('Banco de dados não inicializado.', 'error');
        return;
    }
    
    // Desabilitar botão durante sincronização
    if (btnSync) {
        btnSync.disabled = true;
        btnSync.textContent = '🔄 Sincronizando...';
    }
    
    try {
        await sincronizarDados();
        mostrarNotificacao('Sincronização concluída com sucesso!', 'success');
        
        if (btnSync) {
            btnSync.textContent = '✓ Sincronizado';
            setTimeout(() => {
                btnSync.textContent = '🔄 Sincronizar';
                btnSync.disabled = false;
            }, 2000);
        }
    } catch (error) {
        console.error('Erro na sincronização manual:', error);
        mostrarNotificacao('Erro ao sincronizar dados. Tente novamente.', 'error');
        
        if (btnSync) {
            btnSync.textContent = '🔄 Sincronizar';
            btnSync.disabled = false;
        }
    }
}

// Executar sincronização com API PHP/MySQL
async function sincronizarDados() {
    console.log('Iniciando sincronização de dados com MySQL...');
    
    const fila = await listarFilaSync();
    
    if (fila.length === 0) {
        console.log('Nenhum dado pendente para sincronizar');
        return;
    }
    
    console.log(`${fila.length} itens na fila de sincronização`);
    
    let sucessos = 0;
    let erros = 0;
    
    // Processar cada item da fila
    for (const item of fila) {
        try {
            if (item.tipo === 'formulario') {
                await sincronizarFormulario(item.referencia);
                sucessos++;
            } else if (item.tipo === 'encerramento') {
                await sincronizarEncerramento(item.referencia);
                sucessos++;
            }
            
            // Remover da fila após sucesso
            await removerFilaSync(item.id);
            console.log(`✓ Item ${item.id} sincronizado e removido da fila`);
            
        } catch (error) {
            console.error(`✗ Erro ao sincronizar item ${item.id}:`, error);
            console.error('Detalhes do erro:', error.message);
            console.error('Stack:', error.stack);
            erros++;
            // Não remove da fila em caso de erro (tentará novamente)
        }
    }
    
    // Atualizar badge
    await verificarFilaPendente();
    
    console.log(`Sincronização concluída: ${sucessos} sucessos, ${erros} erros`);
    
    if (erros > 0) {
        throw new Error(`${erros} item(ns) não puderam ser sincronizados`);
    }
}

// Sincronizar formulário específico com API PHP
async function sincronizarFormulario(protocolo) {
    console.log(`Sincronizando formulário ${protocolo}...`);
    
    const formulario = await buscarFormulario(protocolo);
    
    if (!formulario) {
        throw new Error(`Formulário ${protocolo} não encontrado no IndexedDB`);
    }
    
    // Preparar dados para envio
    const r = formulario.respostas || {}; // Alias para facilitar
    
    const payload = {
        // Dados principais
        protocolo: formulario.protocolo,
        timestamp_inicio: formulario.timestampInicio,
        timestamp_fim: formulario.timestampFim,
        duracao_minutos: formulario.duracaoMinutos,
        
        // Módulo I: Identificação
        identificador_iniciais: r.identificador_iniciais,
        id_propriedade_sigater: r.id_propriedade_sigater,
        municipio: r.municipio,
        comunidade_localidade: r.comunidade_localidade,
        atendimento_emater: r.atendimento_emater,
        consentimento: r.consentimento,
        
        // Módulo II: Perfil & Exposição
        sistema_produtivo: r.sistema_produtivo,
        sistema_produtivo_outro: r.sistema_produtivo_outro_especificar,
        area_produtiva: r.area_produtiva,
        tempo_atendimento: r.tempo_atendimento,
        organizacao_coletiva: r.organizacao_coletiva,
        publicos_prioritarios: JSON.stringify(r.publicos_prioritarios || []),
        canais_comercializacao: JSON.stringify(r.canais_comercializacao || []),
        canais_comercializacao_outros: r.canais_comercializacao_outros_especificar,
        documentacao: JSON.stringify(r.documentacao || []),
        mudanca_producao: r.mudanca_producao,
        mudanca_qualidade: r.mudanca_qualidade,
        mudanca_vendas: r.mudanca_vendas,
        
        // Módulo III-A: Práticas Sustentáveis
        a1_pratica_sustentavel: r.a1_pratica_sustentavel,
        a2_praticas: JSON.stringify(r.a2_praticas || []),
        a3_ano_inicio: r.a3_ano_inicio,
        a4_contribuicao_emater: r.a4_contribuicao_emater,
        a5_motivo_nao_adocao: JSON.stringify(r.a5_motivo_nao_adocao || []),
        a6_produtividade_antes: r.a6_produtividade_antes,
        a6_produtividade_antes_ns: r.a6_produtividade_antes_ns?.[0],
        a6_produtividade_atual: r.a6_produtividade_atual,
        a6_produtividade_atual_ns: r.a6_produtividade_atual_ns?.[0],
        a7_renda_antes: r.a7_renda_antes,
        a7_renda_atual: r.a7_renda_atual,
        a8_condicoes_trabalho: r.a8_condicoes_trabalho,
        a9_atribui_emater: r.a9_atribui_emater,
        a10_reducao_perdas: r.a10_reducao_perdas,
        a10_estimativa_reducao: r.a10_estimativa_reducao,
        a11_agregacao_valor: r.a11_agregacao_valor,
        a11_tipos_agregacao: JSON.stringify(r.a11_tipos_agregacao || []),
        a12_efeito_preco: r.a12_efeito_preco,
        a13_insercao_mercados: JSON.stringify(r.a13_insercao_mercados || []),
        a14_dificuldades: JSON.stringify(r.a14_dificuldades || []),
        a15_satisfacao_geral: r.a15_satisfacao_geral,
        
        // Módulo III-B: Públicos Prioritários
        b1_mudou_percepcao: r.b1_mudou_percepcao,
        b2_acesso_politicas: JSON.stringify(r.b2_acesso_politicas || []),
        b3_apoio_politicas: r.b3_apoio_politicas,
        b3_como_apoio: JSON.stringify(r.b3_como_apoio || []),
        
        // Módulo IV: Ponte Intermediação
        c1_servicos_buscados: JSON.stringify(r.c1_servicos_buscados || []),
        c2_encaminhamento_formal: r.c2_encaminhamento_formal,
        c3_intermediacao: r.c3_intermediacao,
        c4_acompanhamento: r.c4_acompanhamento,
        c5_sem_emater: r.c5_sem_emater,
        c6_mecanismos: JSON.stringify(r.c6_mecanismos || []),
        c7_tempo_atendimento: r.c7_tempo_atendimento,
        c8_apoio_pendencias: JSON.stringify(r.c8_apoio_pendencias || []),
        c9_clareza_papeis: r.c9_clareza_papeis,
        c10_mensagens_divergentes: r.c10_mensagens_divergentes,
        c11_material_roteiro: r.c11_material_roteiro,
        c12_resultados: JSON.stringify(r.c12_resultados || []),
        c13_satisfacao_ponte: r.c13_satisfacao_ponte,
        
        // Módulo III-D: Acesso a Mercados
        d1_orientacao_demanda: r.d1_orientacao_demanda,
        d2_tipo_informacao: JSON.stringify(r.d2_tipo_informacao || []),
        d3_influencia_producao: r.d3_influencia_producao,
        d4_alerta_riscos: r.d4_alerta_riscos,
        d5_coordenacao: r.d5_coordenacao,
        d6_compreensao: r.d6_compreensao,
        d7_apl: r.d7_apl,
        d7_alinhamento_apl: r.d7_alinhamento_apl,
        d8_acoes_coletivas: r.d8_acoes_coletivas,
        d9_orientacao_canais: r.d9_orientacao_canais,
        d10_apoio_documentacao: JSON.stringify(r.d10_apoio_documentacao || []),
        d11_venda_assistida: JSON.stringify(r.d11_venda_assistida || []),
        d12_dificuldades: JSON.stringify(r.d12_dificuldades || []),
        d13_satisfacao_mercados: r.d13_satisfacao_mercados,
        
        // Módulo V: Encerramento
        e1_autoriza_contato: r.e1_autoriza_contato,
        e1_telefone_whatsapp: r.e1_telefone_whatsapp,
        e2_email_contato: r.e2_email_contato,
        e3_nome_aplicador: r.e3_nome_aplicador,
        
        // GPS
        latitude: formulario.geolocalizacao?.latitude,
        longitude: formulario.geolocalizacao?.longitude,
        gps_precisao: formulario.geolocalizacao?.precisao,
        gps_altitude: formulario.geolocalizacao?.altitude,
        gps_timestamp: formulario.geolocalizacao?.timestamp,
        
        // JSON completo das respostas
        respostas: formulario.respostas,
        
        // Status e encerramento
        status: formulario.status || 'completo',
        codigo_encerramento: formulario.codigoEncerramento,
        motivo_encerramento: formulario.motivoEncerramento,
        
        // Fotos
        fotos: formulario.fotos || []
    };
    
    console.log('Enviando dados para API...', {
        protocolo: payload.protocolo,
        timestamp_inicio: payload.timestamp_inicio,
        timestamp_fim: payload.timestamp_fim,
        duracao_minutos: payload.duracao_minutos,
        total_fotos: payload.fotos.length,
        tamanho_json: JSON.stringify(payload).length
    });
    
    console.log('Dados do formulário original:', {
        timestampInicio: formulario.timestampInicio,
        timestampFim: formulario.timestampFim,
        duracaoMinutos: formulario.duracaoMinutos
    });
    
    // Enviar para API PHP
    try {
        const response = await fetch(`${API_BASE_URL}/sync.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP ${response.status}: ${errorText}`);
        }
        
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error || 'Erro desconhecido na API');
        }
        
        // Marcar como sincronizado no IndexedDB
        await marcarSincronizado(protocolo);
        
        console.log(`✓ Formulário ${protocolo} sincronizado:`, result);
        
        return result;
        
    } catch (error) {
        console.error(`Erro ao enviar para API:`, error);
        throw new Error(`Falha na sincronização: ${error.message}`);
    }
}

// Sincronizar encerramento
async function sincronizarEncerramento(id) {
    console.log(`Sincronizando encerramento ${id}...`);
    
    // Buscar dados do encerramento
    const encerramento = await buscarEncerramentoLocal(id);
    
    if (!encerramento) {
        throw new Error(`Encerramento ${id} não encontrado`);
    }
    
    // Enviar para API (se houver endpoint específico)
    // Por enquanto, os encerramentos estão incluídos nos formulários
    console.log(`✓ Encerramento ${id} processado`);
}

// Buscar encerramento no IndexedDB
async function buscarEncerramentoLocal(id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['encerramentos'], 'readonly');
        const store = transaction.objectStore('encerramentos');
        const request = store.get(id);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Testar conexão com API
async function testarConexaoAPI() {
    console.log('Testando conexão com API...');
    
    try {
        const response = await fetch(`${API_BASE_URL}/estatisticas.php`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const result = await response.json();
        
        console.log('✓ API conectada:', result);
        return true;
        
    } catch (error) {
        console.error('✗ Erro ao conectar com API:', error);
        return false;
    }
}

// Registrar Service Worker para background sync
async function registrarServiceWorker() {
    if ('serviceWorker' in navigator) {
        try {
            const registration = await navigator.serviceWorker.register('./service-worker.js');
            console.log('Service Worker registrado:', registration.scope);
            
            // Registrar sync se suportado
            if ('sync' in registration) {
                await registration.sync.register('sync-formularios');
                console.log('Background Sync registrado');
            }
            
            // Escutar mensagens do Service Worker
            navigator.serviceWorker.addEventListener('message', (event) => {
                if (event.data && event.data.type === 'SYNC_REQUEST') {
                    console.log('Service Worker solicitou sincronização');
                    sincronizarAutomatico();
                }
            });
            
        } catch (error) {
            console.error('Erro ao registrar Service Worker:', error);
        }
    } else {
        console.warn('Service Worker não suportado neste navegador');
    }
}

// Mostrar notificação temporária
function mostrarNotificacao(mensagem, tipo = 'info') {
    // Criar elemento de notificação se não existir
    let notification = document.getElementById('sync-notification');
    
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'sync-notification';
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            max-width: 400px;
            animation: slideIn 0.3s ease-out;
            font-size: 0.95em;
        `;
        document.body.appendChild(notification);
    }
    
    // Definir cores baseadas no tipo
    const cores = {
        info: { bg: '#e3f2fd', border: '#2196f3', text: '#1565c0' },
        success: { bg: '#e8f5e9', border: '#4caf50', text: '#2e7d32' },
        warning: { bg: '#fff3e0', border: '#ff9800', text: '#e65100' },
        error: { bg: '#ffebee', border: '#f44336', text: '#c62828' }
    };
    
    const cor = cores[tipo] || cores.info;
    
    notification.style.backgroundColor = cor.bg;
    notification.style.borderLeft = `4px solid ${cor.border}`;
    notification.style.color = cor.text;
    notification.textContent = mensagem;
    notification.style.display = 'block';
    
    // Auto-remover após 5 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            notification.style.display = 'none';
        }, 300);
    }, 5000);
}

// Adicionar animações CSS dinamicamente
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
