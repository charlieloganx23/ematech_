// Estado do formulário
let currentSection = 0;
let formData = {
    consentimento: null,
    atendimentoEmater: null,
    codigoEncerramento: null,
    timestampInicio: new Date().toISOString(),
    timestampFim: null,
    protocolo: null,
    habilitarMóduloD: false, // Flag para Módulo D (Q10)
    habilitarMóduloB: false, // Flag para Módulo B (Q9 - públicos prioritários)
    geolocalizacao: null, // Armazena dados de GPS
    respostas: {}
};

// Inicialização
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Iniciando sistema EMATECH...');
    
    // Inicializar banco de dados
    try {
        await initDB();
        console.log('✅ Sistema pronto com IndexedDB');
    } catch (error) {
        console.error('âŒ Erro ao inicializar banco:', error);
        alert('Erro ao inicializar sistema de armazenamento. Algumas funcionalidades podem não funcionar.');
    }
    
    // Registrar Service Worker
    await registrarServiceWorker();
    
    // Inicializar sincronização
    initSync();
    
    // Inicializar formulário
    initializeForm();
    updateProgressBar();
    setupEventListeners();
    
    // Atualizar contador de sessão
    atualizarContadorSessao();
    
    // Capturar GPS assim que a página carregar
    console.log('🌍 Tentando capturar geolocalizacao...');
    setTimeout(() => {
        capturargeolocalizacao();
    }, 500); // Pequeno delay para garantir que o DOM esteja completamente carregado
});

// Atualizar contador de questionarios aplicados na sessao
function atualizarContadorSessao() {
    const contador = sessionStorage.getItem('ematech_contador_sessao') || '0';
    const elemento = document.getElementById('contador-questionarios');
    if (elemento) {
        elemento.textContent = contador;
    }
}

// Incrementar contador de sessao
function incrementarContadorSessao() {
    const contador = parseInt(sessionStorage.getItem('ematech_contador_sessao') || '0');
    sessionStorage.setItem('ematech_contador_sessao', (contador + 1).toString());
    atualizarContadorSessao();
}

// ========== geolocalizacao ==========

// GPS usa timeout de 10 segundos
const GPS_TIMEOUT_TOTAL = 10000;

// Capturar geolocalizacao GPS com refinamento progressivo
function capturargeolocalizacao() {
    const geoStatus = document.getElementById('geo-status');
    
    console.log('🌍 Iniciando captura de GPS com refinamento progressivo...');
    
    if (!navigator.geolocation) {
        console.error('âŒ geolocalizacao não suportada pelo navegador');
        if (geoStatus) {
            geoStatus.innerHTML = '<span style="color: #f57c00;">ðŸ“ GPS não disponivel neste navegador</span>';
        }
        formData.geolocalizacao = {
            erro: 'Navegador não suporta geolocalizacao',
            timestamp: new Date().toISOString()
        };
        return;
    }
    
    // Resetar VáriÃ¡veis
    melhorPosicao = null;
    tentativasGPS = 0;
    
    if (geoStatus) {
        geoStatus.innerHTML = `
            <span style="color: #1976d2;">ðŸ“ Refinando GPS...</span>
            <div style="font-size: 11px; margin-top: 3px;">ðŸ”„ Em segundo plano (opcional) - você pode continuar</div>
        `;
    }
    
    console.log('ðŸ“¡ Usando watchPosition para refinamento contínuo...');
    
    // Configuração otimizada para máxima precisao
    const options = {
        enableHighAccuracy: true, // SEMPRE usar alta precisao
        timeout: 5000, // Timeout de 5s por tentativa (mais rápido)
        maximumAge: 0 // NUNCA usar cache
    };
    
    // Timeout geral
    const timeoutGeral = setTimeout(() => {
        if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId);
            watchId = null;
            console.log('â±ï¸ Timeout geral atingido');
            finalizarCaptura();
        }
    }, 15000);
    
    // Usar watchPosition para monitoramento contínuo
    watchId = navigator.geolocation.watchPosition(
        (position) => {
            tentativasGPS++;
            const precisao = position.coords.accuracy;
            
            console.log(`ðŸ“ posicao ${tentativasGPS}: precisao ±${Math.round(precisao)}m`);
            
            // Atualizar status visual
            if (geoStatus) {
                const precisaoTexto = precisao >= 1000 ? `${(precisao/1000).toFixed(1)}km` : `${Math.round(precisao)}m`;
                geoStatus.innerHTML = `
                    <span style="color: #1976d2;">ðŸ“ Refinando GPS...</span>
                    <div style="font-size: 11px; margin-top: 3px;">
                        Tentativa ${tentativasGPS}/${MAX_TENTATIVAS} - Atual: ±${precisaoTexto}<br>
                        <span style="color: #666;">ðŸ”„ Captura em segundo plano - você pode continuar</span>
                    </div>
                `;
            }
            
            // Guardar se for a melhor posicao até agora
            if (!melhorPosicao || precisao < melhorPosicao.coords.accuracy) {
                melhorPosicao = position;
                console.log(`✅ Nova melhor posicao! precisao: ±${Math.round(precisao)}m`);
            }
            
            // Parar se atingiu precisao alvo ou mÃ¡ximo de tentativas
            if (precisao <= precisao_ALVO || tentativasGPS >= MAX_TENTATIVAS) {
                clearTimeout(timeoutGeral);
                navigator.geolocation.clearWatch(watchId);
                watchId = null;
                
                if (precisao <= precisao_ALVO) {
                    console.log(`🎯 precisao alvo atingida! ±${Math.round(precisao)}m`);
                } else {
                    console.log(`âš ï¸ MÃ¡ximo de tentativas atingido. Usando melhor posicao disponivel.`);
                }
                
                finalizarCaptura();
            }
        },
        (error) => {
            console.error('âŒ Erro ao capturar GPS:', error);
            
            clearTimeout(timeoutGeral);
            if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId);
                watchId = null;
            }
            
            let mensagemErro = 'não foi possÃ­vel obter localizacao';
            
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    mensagemErro = 'Permissao negada';
                    console.warn('âš ï¸ UsuÃ¡rio negou Permissao de localizacao');
                    break;
                case error.POSITION_UNAVAILABLE:
                    mensagemErro = 'Sinal GPS indisponivel';
                    console.warn('âš ï¸ posicao geogrÃ¡fica indisponivel');
                    break;
                case error.TIMEOUT:
                    mensagemErro = 'Tempo esgotado';
                    console.warn('âš ï¸ Timeout ao obter localizacao');
                    // Se temos alguma posicao, usar ela
                    if (melhorPosicao) {
                        console.log('â„¹ï¸ Usando melhor posicao disponivel antes do timeout');
                        finalizarCaptura();
                        return;
                    }
                    break;
            }
            
            formData.geolocalizacao = {
                erro: mensagemErro,
                detalheTecnico: error.message,
                codigoErro: error.code,
                timestamp: new Date().toISOString()
            };
            
            atualizarStatusGPS(false, mensagemErro);
        },
        options
    );
}

// Finalizar captura com a melhor posicao obtida
function finalizarCaptura() {
    if (!melhorPosicao) {
        console.error('âŒ Nenhuma posicao Vá¡lida foi obtida');
        atualizarStatusGPS(false, 'Nenhum sinal GPS obtido');
        return;
    }
    
    const position = melhorPosicao;
    const precisao = Math.round(position.coords.accuracy);
    
    formData.geolocalizacao = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        precisao: position.coords.accuracy,
        altitude: position.coords.altitude,
        altitudePrecisao: position.coords.altitudeAccuracy,
        heading: position.coords.heading,
        velocidade: position.coords.speed,
        timestamp: new Date(position.timestamp).toISOString(),
        tentativas: tentativasGPS
    };
    
    console.log('✅ GPS finalizado!', formData.geolocalizacao);
    console.log(`ðŸ“Š precisao final: ±${precisao}m após ${tentativasGPS} tentativas`);
    
    atualizarStatusGPS(true);
}

// Atualizar indicador de status do GPS
function atualizarStatusGPS(sucesso, mensagemErro = null) {
    const geoStatus = document.getElementById('geo-status');
    if (!geoStatus) {
        console.warn('âš ï¸ Elemento geo-status não encontrado no DOM');
        return;
    }
    
    if (sucesso && formData.geolocalizacao) {
        const lat = formData.geolocalizacao.latitude.toFixed(6);
        const lng = formData.geolocalizacao.longitude.toFixed(6);
        const precisao = Math.round(formData.geolocalizacao.precisao);
        
        // Determinar qualidade do sinal baseado na precisao
        let qualidade = '';
        let corPrecisao = '#666';
        let dica = '';
        
        if (precisao < 20) {
            qualidade = 'Excelente';
            corPrecisao = '#2e7d32';
            dica = '';
        } else if (precisao < 50) {
            qualidade = 'Boa';
            corPrecisao = '#388e3c';
            dica = '';
        } else if (precisao < 100) {
            qualidade = 'Moderada';
            corPrecisao = '#f57c00';
            dica = '<div style="font-size: 10px; color: #f57c00; margin-top: 2px;">ðŸ’¡ MoVá-se para área aberta</div>';
        } else if (precisao < 1000) {
            qualidade = 'Baixa';
            corPrecisao = '#e64a19';
            dica = '<div style="font-size: 10px; color: #e64a19; margin-top: 2px;">ðŸ’¡ Vá¡ para perto de janela/área externa</div>';
        } else {
            qualidade = 'Muito Baixa';
            corPrecisao = '#d32f2f';
            dica = '<div style="font-size: 10px; color: #d32f2f; margin-top: 2px;">âš ï¸ GPS usando apenas Wi-Fi/IP<br>Ative GPS e Vá¡ para área aberta</div>';
        }
        
        // Formatar precisao de forma legÃ­vel
        let precisaoTexto = '';
        if (precisao >= 1000) {
            precisaoTexto = `${(precisao / 1000).toFixed(1)}km`;
        } else {
            precisaoTexto = `${precisao}m`;
        }
        
        geoStatus.innerHTML = `
            <span style="color: #2e7d32; font-weight: 600;">
                ✅ GPS Capturado
            </span>
            <div style="font-size: 11px; color: ${corPrecisao}; margin-top: 3px; font-weight: 500;">
                ðŸ“ ±${precisaoTexto} (${qualidade})
            </div>
            ${dica}
            ${precisao > 200 ? '<button onclick="recapturarGPS()" style="background: #1976d2; color: white; border: none; padding: 3px 6px; border-radius: 3px; cursor: pointer; font-size: 10px; margin-top: 3px;">ðŸ”„ Refinar</button>' : ''}
        `;
        
        console.log(`✅ Status GPS atualizado: SUCESSO - precisao: ${precisaoTexto} (${qualidade})`);
        console.log(`   Coordenadas: ${lat}, ${lng}`);
        
        // Alerta se precisao muito baixa
        if (precisao > 500) {
            console.warn(`âš ï¸ precisao baixa (${precisaoTexto}). Considere: 1) Ir para área aberta 2) Ativar GPS no dispositivo 3) Aguardar alguns segundos`);
        }
    } else {
        geoStatus.innerHTML = `
            <span style="color: #d32f2f;">
                âš ï¸ ${mensagemErro || 'GPS não capturado'}
            </span>
            <div style="font-size: 11px; margin-top: 3px;">
                <button onclick="recapturarGPS()" style="background: #1976d2; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 11px;">
                    ðŸ”„ Tentar Novamente
                </button>
            </div>
        `;
        
        console.log('âš ï¸ Status GPS atualizado: ERRO -', mensagemErro);
    }
}

// Tentar recapturar GPS
function recapturarGPS() {
    console.log('ðŸ”„ Tentando recapturar GPS manualmente...');
    
    // Parar watch anterior se existir
    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }
    
    // Resetar e tentar Novamente
    melhorPosicao = null;
    tentativasGPS = 0;
    capturargeolocalizacao();
}

// ========== FIM GEOLOCALIZAÃ‡ÃƒO ==========

// Configurar event listeners
function setupEventListeners() {
    // SalVár dados do formulário em tempo real
    document.getElementById('surveyForm').addEventListener('change', function(e) {
        const input = e.target;
        const name = input.name;
        
        // SalVár no formData.respostas
        if (input.type === 'radio') {
            formData.respostas[name] = input.value;
            
            // Casos especiais para compatibilidade
            if (name === 'consentimento') {
                formData.consentimento = input.value;
            }
            if (name === 'atendimento_emater') {
                formData.atendimentoEmater = input.value;
            }
        } else if (input.type === 'checkbox') {
            if (!formData.respostas[name]) {
                formData.respostas[name] = [];
            }
            if (input.checked) {
                if (!formData.respostas[name].includes(input.value)) {
                    formData.respostas[name].push(input.value);
                }
            } else {
                formData.respostas[name] = formData.respostas[name].filter(v => v !== input.value);
            }
            
            // Roteamento Módulo D (Q10 - canais de comercializaÃ§Ã£o)
            if (name === 'canais_comercializacao') {
                const canaisSelecionados = formData.respostas[name] || [];
                const apenasAutoconsumo = canaisSelecionados.length === 1 && canaisSelecionados[0] === 'autoconsumo';
                const nenhumCanal = canaisSelecionados.length === 0;
                formData.habilitarMóduloD = !apenasAutoconsumo && !nenhumCanal;
            }
            
            // Roteamento Módulo B (Q9 - públicos prioritários)
            if (name === 'publicos_prioritarios') {
                const publicosSelecionados = formData.respostas[name] || [];
                const apenasNenhumOuNS = publicosSelecionados.every(p => p === 'nenhum' || p === 'ns');
                const temPublicoPrioritario = publicosSelecionados.length > 0 && !apenasNenhumOuNS;
                formData.habilitarMóduloB = temPublicoPrioritario;
                console.log('✅ Módulo B ativado:', temPublicoPrioritario, '| Públicos:', publicosSelecionados);
            }
        } else {
            formData.respostas[name] = input.value;
        }
        
        // SalVár no localStorage
        localStorage.setItem('emater_form_data', JSON.stringify(formData));
        
        console.log('ðŸ’¾ Dado salvo:', name, '=', input.type === 'checkbox' ? formData.respostas[name] : input.value);
    });
    
    // Configurar campos condicionais "Outros"
    setupConditionalFields();
}

// Configurar campos condicionais (mostrar/ocultar "Outros")
function setupConditionalFields() {
    // Q5: Sistema produtivo - Outro
    const sistemaProdutivo = document.querySelectorAll('input[name="sistema_produtivo"]');
    sistemaProdutivo.forEach(radio => {
        radio.addEventListener('change', function() {
            const outroField = document.getElementById('sistema_produtivo_outro_field');
            if (this.value === 'outro') {
                outroField.style.display = 'block';
                outroField.querySelector('input').required = true;
            } else {
                outroField.style.display = 'none';
                outroField.querySelector('input').required = false;
                outroField.querySelector('input').value = '';
            }
        });
    });
    
    // Q10: Canais de comercializaÃ§Ã£o - Outros
    const canaisOutros = document.querySelector('input[name="canais_comercializacao"][value="outros"]');
    if (canaisOutros) {
        canaisOutros.addEventListener('change', function() {
            const outroField = document.getElementById('canais_comercializacao_outros_field');
            if (this.checked) {
                outroField.style.display = 'block';
                outroField.querySelector('input').required = true;
            } else {
                outroField.style.display = 'none';
                outroField.querySelector('input').required = false;
                outroField.querySelector('input').value = '';
            }
        });
    }
}

// Inicializar formulário
function initializeForm() {
    // Tentar recuperar dados salvos
    const savedData = localStorage.getItem('emater_form_data');
    if (savedData) {
        const shouldRestore = confirm('Encontramos um formulário não concluÃ­do. Deseja continuar de onde parou?');
        if (shouldRestore) {
            formData = JSON.parse(savedData);
            restoreFormData();
        } else {
            localStorage.removeItem('emater_form_data');
        }
    }
    
    // Atualizar metadados na tela de fechamento quando entrar no Módulo E
    if (currentSection === 6) {
        updateMetadataDisplay();
    }
}

// Atualizar exibiÃ§Ã£o de metadados no Módulo E
function updateMetadataDisplay() {
    // Preencher data e hora atual
    const dataHoraField = document.getElementById('e3_data_hora_field');
    if (dataHoraField) {
        const now = new Date();
        dataHoraField.value = formatDateTime(now.toISOString());
        
        // Atualizar a cada segundo
        setInterVál(() => {
            const current = new Date();
            dataHoraField.value = formatDateTime(current.toISOString());
        }, 1000);
    }
    
    // Calcular e exibir duraÃ§Ã£o
    const duracaoField = document.getElementById('e3_duracao_field');
    if (duracaoField && formData.timestampInicio) {
        const updateDuracao = () => {
            const inicio = new Date(formData.timestampInicio);
            const agora = new Date();
            const diffMs = agora - inicio;
            const minutos = Math.floor(diffMs / 60000);
            const segundos = Math.floor((diffMs % 60000) / 1000);
            duracaoField.value = `${minutos} minutos e ${segundos} segundos`;
        };
        
        updateDuracao();
        // Atualizar a cada segundo
        setInterVál(updateDuracao, 1000);
    }
}

// Restaurar dados do formulário
function restoreFormData() {
    Object.keys(formData.respostas).forEach(name => {
        const value = formData.respostas[name];
        const inputs = document.querySelectorAll(`[name="${name}"]`);
        
        inputs.forEach(input => {
            if (input.type === 'radio') {
                input.checked = input.value === value;
            } else if (input.type === 'checkbox') {
                input.checked = Array.isArray(value) && value.includes(input.value);
            } else {
                input.value = value;
            }
        });
    });
}

// Navegar para prÃ³xima secao
function nextSection() {
    const currentSectionElement = document.getElementById(`section-${currentSection}`);
    
    console.log('ðŸ” Tentando avancar da secao:', currentSection);
    console.log('ðŸ“‹ FormData atual:', formData);
    
    // validar secao atual
    if (!validateSection(currentSectionElement)) {
        console.log('âŒ validaÃ§Ã£o falhou');
        alert('Por favor, preencha todos os campos obrigatorios antes de continuar.');
        return;
    }
    
    console.log('✅ validaÃ§Ã£o passou');
    
    // Verificar roteamentos especiais no Módulo I (Consentimento & IdentificaÃ§Ã£o)
    if (currentSection === 0) {
        // QuestÃ£o 3: Verificar se NÃƒO recebeu atendimento Emater (cÃ³digo 900 - inelegÃ­vel)
        const atendimentoEmater = formData.respostas.atendimento_emater || formData.atendimentoEmater;
        console.log('ðŸ” Atendimento Emater:', atendimentoEmater);
        
        if (atendimentoEmater === 'nao') {
            showEncerramento('inelegivel', 900, 'não recebeu atendimento da Emater-RO no perÃ­odo 2023-2025');
            return;
        }
        
        // QuestÃ£o 4: Verificar recusa em participar (cÃ³digo 901)
        const consentimento = formData.respostas.consentimento || formData.consentimento;
        console.log('ðŸ” Consentimento:', consentimento);
        
        if (consentimento === 'nao') {
            showEncerramento('recusa', 901, 'não concordou em participar do questionÃ¡rio');
            return;
        }
    }
    
    // Verificar se deve pular Módulo B (secao 3) baseado em Q9
    if (currentSection === 2 && !formData.habilitarMóduloB) {
        console.log('Pulando Módulo B - não Ã© pÃºblico prioritÃ¡rio');
        currentSection++; // Pular para secao 4 (Módulo C)
    }
    
    // Verificar se deve pular Módulo D (secao 5) baseado em Q10
    if (currentSection === 4 && !formData.habilitarMóduloD) {
        console.log('Pulando Módulo D - não hÃ¡ vendas alÃ©m do autoconsumo');
        currentSection++; // Pular para secao 6 (Módulo VI - Fechamento)
    }
    
    // Ocultar secao atual
    currentSectionElement.classList.remove('active');
    
    // avancar para prÃ³xima secao
    currentSection++;
    
    // Mostrar prÃ³xima secao
    const nextSectionElement = document.getElementById(`section-${currentSection}`);
    if (nextSectionElement) {
        nextSectionElement.classList.add('active');
        updateProgressBar();
        scrollToTop();
    } else {
        // Chegou ao final do formulário
        finalizarformulário();
    }
}

// Navegar para secao anterior
function previousSection() {
    if (currentSection <= 0) return;
    
    // Ocultar secao atual
    document.getElementById(`section-${currentSection}`).classList.remove('active');
    
    // Voltar para secao anterior
    currentSection--;
    
    // Verificar se deve pular Módulo B ao voltar
    if (currentSection === 3 && !formData.habilitarMóduloB) {
        console.log('Pulando Módulo B ao voltar - não Ã© pÃºblico prioritÃ¡rio');
        currentSection = 2; // Voltar para Módulo A
    }
    
    // Verificar se deve pular Módulo D ao voltar
    if (currentSection === 5 && !formData.habilitarMóduloD) {
        console.log('Pulando Módulo D ao voltar - não hÃ¡ vendas alÃ©m do autoconsumo');
        currentSection = 4; // Voltar para Módulo C
    }
    
    // Mostrar secao anterior
    document.getElementById(`section-${currentSection}`).classList.add('active');
    updateProgressBar();
    scrollToTop();
}

// validar secao
function validateSection(sectionElement) {
    const requiredInputs = sectionElement.querySelectorAll('[required]');
    let isValid = true;
    
    console.log('ðŸ” validando secao. Total de campos required:', requiredInputs.length);
    
    requiredInputs.forEach(input => {
        // Ignorar campos que estÃ£o dentro de elementos ocultos (display: none)
        let parent = input.parentElement;
        let isHidden = false;
        
        while (parent && parent !== sectionElement) {
            const style = window.getComputedStyle(parent);
            if (style.display === 'none') {
                isHidden = true;
                break;
            }
            parent = parent.parentElement;
        }
        
        // Se o campo estÃ¡ oculto, pular validaÃ§Ã£o
        if (isHidden) {
            console.log('â­ï¸ Campo oculto ignorado:', input.name);
            return;
        }
        
        if (input.type === 'radio') {
            const radioGroup = sectionElement.querySelectorAll(`[name="${input.name}"]`);
            const isChecked = Array.from(radioGroup).some(radio => radio.checked);
            console.log('ðŸ”˜ Radio', input.name, '- Preenchido:', isChecked);
            if (!isChecked) {
                isValid = false;
                // Destacar campo não preenchido
                const questionGroup = input.closest('.question-group');
                if (questionGroup) {
                    questionGroup.style.border = '2px solid #d32f2f';
                    questionGroup.style.borderRadius = '8px';
                    questionGroup.style.padding = '15px';
                    setTimeout(() => {
                        questionGroup.style.border = '';
                        questionGroup.style.padding = '';
                    }, 3000);
                }
            }
        } else if (input.type === 'checkbox') {
            // Para checkboxes, verificar se pelo menos um foi marcado no grupo
            const checkboxGroup = sectionElement.querySelectorAll(`[name="${input.name}"]`);
            const isChecked = Array.from(checkboxGroup).some(checkbox => checkbox.checked);
            console.log('â˜‘ï¸ Checkbox', input.name, '- Preenchido:', isChecked);
            if (!isChecked && input.hasAttribute('required')) {
                isValid = false;
                const questionGroup = input.closest('.question-group');
                if (questionGroup) {
                    questionGroup.style.border = '2px solid #d32f2f';
                    questionGroup.style.borderRadius = '8px';
                    questionGroup.style.padding = '15px';
                    setTimeout(() => {
                        questionGroup.style.border = '';
                        questionGroup.style.padding = '';
                    }, 3000);
                }
            }
        } else if (!input.value.trim()) {
            console.log('ðŸ“ Input', input.name, '- Preenchido: false');
            isValid = false;
            input.classList.add('error');
            setTimeout(() => {
                input.classList.remove('error');
            }, 3000);
        } else {
            console.log('ðŸ“ Input', input.name, '- Preenchido: true');
        }
    });
    
    // validaÃ§Ã£o especial para grupos de checkboxes obrigatorios (Q9, Q10, Q11)
    const checkboxGroups = ['públicos_prioritários', 'canais_comercializacao', 'documentacao'];
    checkboxGroups.forEach(groupName => {
        const checkboxes = sectionElement.querySelectorAll(`input[name="${groupName}"]`);
        if (checkboxes.length > 0) {
            const anyChecked = Array.from(checkboxes).some(cb => cb.checked);
            if (!anyChecked) {
                isValid = false;
                const questionGroup = checkboxes[0].closest('.question-group');
                if (questionGroup) {
                    questionGroup.style.border = '2px solid #d32f2f';
                    questionGroup.style.borderRadius = '8px';
                    questionGroup.style.padding = '15px';
                    setTimeout(() => {
                        questionGroup.style.border = '';
                        questionGroup.style.padding = '';
                    }, 3000);
                }
            }
        }
    });
    
    return isValid;
}

// Mostrar tela de encerramento
function showEncerramento(tipo, codigo, motivo = '') {
    // Ocultar secao atual
    document.getElementById(`section-${currentSection}`).classList.remove('active');
    
    // Registrar encerramento
    formData.codigoEncerramento = codigo;
    formData.timestampFim = new Date().toISOString();
    formData.motivoEncerramento = motivo;
    
    // Mostrar tela apropriada
    const sectionElement = document.getElementById(`section-${tipo}`);
    sectionElement.classList.add('active');
    
    // Atualizar timestamp
    const timestampElement = document.getElementById(`timestamp${tipo === 'recusa' ? 'Recusa' : 'Inelegivel'}`);
    timestampElement.textContent = formatDateTime(formData.timestampFim);
    
    // SalVár dados
    saveEncerramentoData(tipo, codigo, motivo);
    
    // Atualizar barra de progresso para 100%
    document.getElementById('progressBar').style.width = '100%';
    
    scrollToTop();
}

// Finalizar formulário
async function finalizarFormulario() {
    // validar secao atual antes de finalizar
    const currentSectionElement = document.getElementById(`section-${currentSection}`);
    if (!validateSection(currentSectionElement)) {
        alert('Por favor, preencha todos os campos obrigatorios antes de finalizar.');
        return;
    }
    
    // Ocultar secao atual
    currentSectionElement.classList.remove('active');
    
    // Gerar protocolo
    formData.protocolo = gerarProtocolo();
    formData.timestampFim = new Date().toISOString();
    
    // Calcular tempo total
    const inicio = new Date(formData.timestampInicio);
    const fim = new Date(formData.timestampFim);
    const duracaoMinutos = Math.round((fim - inicio) / 60000);
    formData.duracaoMinutos = duracaoMinutos;
    
    // Mostrar tela de conclusÃ£o
    const conclusaoElement = document.getElementById('section-conclusao');
    conclusaoElement.classList.add('active');
    
    // Atualizar informaÃ§Ãµes
    document.getElementById('protocoloNumero').textContent = formData.protocolo;
    document.getElementById('timestampConclusao').textContent = formatDateTime(formData.timestampFim);
    
    // Adicionar duraÃ§Ã£o se houver elemento para isso
    const duracaoElement = document.getElementById('duracaoformulário');
    if (duracaoElement) {
        duracaoElement.textContent = `${duracaoMinutos} minutos`;
    }
    
    // Salvar dados finais no IndexedDB
    try {
        await salvarFormulario(formData);
        console.log('Formulario salvo no IndexedDB:', formData.protocolo);
        
        // Incrementar contador de sessao
        incrementarContadorSessao();
        
        // Atualizar badge de sincronizacao
        await verificarFilaPendente();
        
    } catch (error) {
        console.error('Erro ao salvar formulario:', error);
        alert('Erro ao salvar dados. Por favor, baixe o JSON manualmente.');
    }
    
    // Atualizar barra de progresso para 100%
    document.getElementById('progressBar').style.width = '100%';
    
    // Limpar dados temporÃ¡rios do localStorage
    localStorage.removeItem('ematech_formulário_temp');
    
    scrollToTop();
    
    // Log de conclusÃ£o
    console.log('FormulÃ¡rio finalizado com sucesso!');
    console.log('Protocolo:', formData.protocolo);
    console.log('DuraÃ§Ã£o:', duracaoMinutos, 'minutos');
}

// Reiniciar formulário
function restartForm() {
    if (confirm('Tem certeza que deseja reiniciar o formulário? Todos os dados serÃ£o perdidos.')) {
        // Limpar dados
        localStorage.removeItem('emater_form_data');
        
        // Recarregar página
        location.reload();
    }
}

// Atualizar barra de progresso
function updateProgressBar() {
    const totalSections = document.querySelectorAll('.form-section').length - 3; // Excluir telas de encerramento e conclusÃ£o
    const progress = (currentSection / totalSections) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;
}

// Gerar protocolo
function gerarProtocolo() {
    const ano = new Date().getFullYear();
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `EMATER-${ano}-${random}`;
}

// Formatar data e hora
function formatDateTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// Scroll para o topo
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// SalVár dados de encerramento
async function saveEncerramentoData(tipo, codigo, motivo = '') {
    const data = {
        tipo: tipo,
        codigo: codigo,
        motivo: motivo,
        timestamp: formData.timestampFim || new Date().toISOString(),
        consentimento: formData.consentimento,
        atendimentoEmater: formData.atendimentoEmater,
        respostasColetadas: formData.respostas
    };
    
    console.log('Dados de encerramento:', data);
    
    // Salvar no IndexedDB
    try {
        await salvarEncerramento(data);
        console.log('Encerramento salvo no IndexedDB');
        
        // Atualizar badge de sincronizacao
        await verificarFilaPendente();
    } catch (error) {
        console.error('Erro ao salvar encerramento:', error);
    }
}

// Baixar comprovante
function downloadRespostas() {
    const blob = new Blob([JSON.stringify(formData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emater_comproVánte_${formData.protocolo}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('ComproVánte baixado com sucesso!');
}

// Imprimir comproVánte
function imprimirComproVánte() {
    const comproVánteHTML = `
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <title>ComproVánte de ParticipaÃ§Ã£o - Emater-RO</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
                .header { text-align: center; border-bottom: 3px solid #2e7d32; padding-bottom: 20px; margin-bottom: 30px; }
                .header h1 { color: #2e7d32; margin: 0; }
                .info { margin: 20px 0; }
                .info p { margin: 10px 0; line-height: 1.6; }
                .info strong { color: #2e7d32; }
                .footer { margin-top: 40px; text-align: center; font-size: 0.9em; color: #666; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>EMATER-RO</h1>
                <p>Empresa de AssistÃªncia TÃ©cnica e ExtensÃ£o Rural de RondÃ´nia</p>
                <h2>ComproVánte de ParticipaÃ§Ã£o</h2>
            </div>
            <div class="info">
                <p><strong>Protocolo:</strong> ${formData.protocolo}</p>
                <p><strong>Data/Hora de ConclusÃ£o:</strong> ${formatDateTime(formData.timestampFim)}</p>
                <p><strong>DuraÃ§Ã£o:</strong> ${formData.duracaoMinutos} minutos</p>
                <p><strong>MunicÃ­pio:</strong> ${formData.respostas.municipio || 'N/A'}</p>
                <p><strong>Comunidade:</strong> ${formData.respostas.comunidade_localidade || 'N/A'}</p>
            </div>
            <div class="info">
                <p>Declaramos que o produtor(a) rural participou voluntariamente da pesquisa de aVáliaÃ§Ã£o dos serviÃ§os prestados pela Emater-RO no perÃ­odo de 2023 a 2025.</p>
                <p>As informaÃ§Ãµes fornecidas serÃ£o utilizadas exclusiVámente para fins de melhoria dos serviÃ§os de assistÃªncia tÃ©cnica e extensÃ£o rural.</p>
            </div>
            <div class="footer">
                <p>Este Ã© um documento gerado eletronicamente e possui validade sem assinatura.</p>
                <p>Â© ${new Date().getFullYear()} Emater-RO - Todos os direitos reserVádos</p>
            </div>
        </body>
        </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(comproVánteHTML);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
        printWindow.print();
    }, 500);
}

// Exportar dados para anÃ¡lise (funÃ§Ã£o administratiVá)
function exportarDados() {
    const formulários = JSON.parse(localStorage.getItem('emater_formulários_completos') || '[]');
    const encerramentos = JSON.parse(localStorage.getItem('emater_encerramentos') || '[]');
    
    const dadosCompletos = {
        formulários_completos: formulários,
        encerramentos: encerramentos,
        total_completos: formulários.length,
        total_recusas: encerramentos.filter(e => e.codigo === 901).length,
        total_inelegiveis: encerramentos.filter(e => e.codigo === 900).length,
        exportado_em: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(dadosCompletos, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emater_dados_completos_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Iniciar novo questionÃ¡rio
function iniciarNovoQuestionario() {
    if (confirm('Tem certeza que deseja iniciar um novo questionÃ¡rio? Os dados temporÃ¡rios serÃ£o limpos.')) {
        // Limpar localStorage temporÃ¡rio
        localStorage.removeItem('ematech_formulário_temp');
        localStorage.removeItem('emater_form_data');
        
        // Resetar formulário
        document.getElementById('surveyForm').reset();
        
        // Resetar estado global
        formData = {
            timestampInicio: new Date().toISOString(),
            timestampFim: null,
            protocolo: null,
            consentimento: null,
            atendimentoEmater: null,
            codigoEncerramento: null,
            habilitarMóduloB: false,
            habilitarMóduloD: false,
            geolocalizacao: null,
            fotos: [],
            respostas: {}
        };
        
        // Voltar para primeira secao
        currentSection = 0;
        document.querySelectorAll('.form-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById('section-0').classList.add('active');
        
        // Atualizar barra de progresso
        updateProgressBar();
        
        // Rolar para o topo
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        console.log('Novo questionÃ¡rio iniciado');
    }
}

// Limpar cache completo (funÃ§Ã£o de teste/debug)
function limparCache() {
    if (confirm('âš ï¸ ATENÃ‡ÃƒO: Isto irÃ¡ limpar TODOS os dados salvos (formulário, localStorage, Service Worker).\n\nDeseja continuar?')) {
        // Limpar localStorage
        localStorage.clear();
        sessionStorage.clear();
        
        // Limpar IndexedDB
        if (window.indexedDB) {
            indexedDB.deleteDatabase('EmatechDB');
        }
        
        // Desregistrar Service Worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistrations().then(registrations => {
                registrations.forEach(registration => {
                    registration.unregister();
                });
            });
        }
        
        // Limpar cache
        if ('caches' in window) {
            caches.keys().then(names => {
                names.forEach(name => {
                    caches.delete(name);
                });
            });
        }
        
        alert('✅ Cache limpo com sucesso!\n\nA página serÃ¡ recarregada.');
        
        // Recarregar página
        setTimeout(() => {
            window.location.reload(true);
        }, 500);
    }
}

// ========== MÃ“DULO A - ROTEAMENTOS CONDICIONAIS ==========

// A1: AdoÃ§Ã£o de prÃ¡tica sustentÃ¡vel
function handleA1Change() {
    const a1value = document.querySelector('input[name="a1_pratica_sustentavel"]:checked')?.value;
    const simGroup = document.getElementById('a1_sim_group');
    const nãoGroup = document.getElementById('a1_não_group');
    
    // Limpar required dos campos que serÃ£o ocultados
    if (a1value === 'sim') {
        simGroup.style.display = 'block';
        nãoGroup.style.display = 'none';
        // Tornar campos do grupo Sim obrigatorios
        document.querySelectorAll('#a1_sim_group [name="a2_praticas"]').forEach(input => {
            input.closest('.question-group').querySelector('.question-label').classList.add('required');
        });
        // Remover obrigatoriedade do grupo não
        const a5Input = document.querySelector('input[name="a5_motivo_não_adocao"]');
        if (a5Input) a5Input.required = false;
    } else if (a1value === 'não') {
        simGroup.style.display = 'none';
        nãoGroup.style.display = 'block';
        // Tornar campo A5 obrigatÃ³rio
        const a5Input = document.querySelector('input[name="a5_motivo_não_adocao"]');
        if (a5Input) a5Input.required = true;
        // Remover obrigatoriedade do grupo Sim
        document.querySelectorAll('#a1_sim_group input[required]').forEach(input => {
            input.required = false;
        });
    } else {
        simGroup.style.display = 'none';
        nãoGroup.style.display = 'none';
        // Remover obrigatoriedade de ambos os grupos
        document.querySelectorAll('#a1_sim_group input[required], #a1_não_group input[required]').forEach(input => {
            input.required = false;
        });
    }
}

// A2: Outra prÃ¡tica
function handleA2OutraChange() {
    const checkbox = document.querySelector('input[name="a2_praticas"][value="outra"]');
    const field = document.getElementById('a2_praticas_outra_field');
    const input = field.querySelector('input');
    
    if (checkbox.checked) {
        field.style.display = 'block';
        input.required = true;
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// A5: Outro motivo
function handleA5OutroChange() {
    const radio = document.querySelector('input[name="a5_motivo_não_adocao"][value="outro"]');
    const field = document.getElementById('a5_motivo_outro_field');
    const input = field.querySelector('input');
    
    if (radio.checked) {
        field.style.display = 'block';
        input.required = true;
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// A6: Produtividade Antes - não Sabe
function handleA6AntesNS() {
    const checkbox = document.querySelector('input[name="a6_produtividade_antes_ns"]');
    const input = document.querySelector('input[name="a6_produtividade_antes"]');
    
    if (checkbox.checked) {
        input.disabled = true;
        input.value = '';
        input.required = false;
    } else {
        input.disabled = false;
        input.required = true;
    }
}

// A6: Produtividade Atual - não Sabe
function handleA6AtualNS() {
    const checkbox = document.querySelector('input[name="a6_produtividade_atual_ns"]');
    const input = document.querySelector('input[name="a6_produtividade_atual"]');
    
    if (checkbox.checked) {
        input.disabled = true;
        input.value = '';
        input.required = false;
    } else {
        input.disabled = false;
        input.required = true;
    }
}

// A10: ReduÃ§Ã£o de perdas
function handleA10Change() {
    const a10value = document.querySelector('input[name="a10_reducao_perdas"]:checked')?.value;
    const simGroup = document.getElementById('a10_sim_group');
    
    if (a10value === 'sim') {
        simGroup.style.display = 'block';
        const estimatiVáInput = document.querySelector('input[name="a10_estimatiVá_reducao"]');
        if (estimatiVáInput) estimatiVáInput.required = true;
    } else {
        simGroup.style.display = 'none';
        const estimatiVáInput = document.querySelector('input[name="a10_estimatiVá_reducao"]');
        if (estimatiVáInput) {
            estimatiVáInput.required = false;
            // Desmarcar todas as opÃ§Ãµes
            document.querySelectorAll('input[name="a10_estimatiVá_reducao"]').forEach(radio => {
                radio.checked = false;
            });
        }
    }
}

// A11: AgregaÃ§Ã£o de Válor
function handleA11Change() {
    const a11value = document.querySelector('input[name="a11_agregacao_Válor"]:checked')?.value;
    const simGroup = document.getElementById('a11_sim_group');
    
    if (a11value === 'sim') {
        simGroup.style.display = 'block';
        // Tornar campos obrigatorios
        document.querySelectorAll('#a11_sim_group input[name="a11_tipos_agregacao"]').forEach(input => {
            input.closest('.question-group').querySelector('.question-label').classList.add('required');
        });
    } else {
        simGroup.style.display = 'none';
        // Remover obrigatoriedade
        document.querySelectorAll('#a11_sim_group input[required]').forEach(input => {
            input.required = false;
        });
        // Desmarcar checkboxes
        document.querySelectorAll('#a11_sim_group input[type="checkbox"]').forEach(cb => {
            cb.checked = false;
        });
        // Limpar campos de texto
        document.querySelectorAll('#a11_sim_group input[type="text"]').forEach(txt => {
            txt.value = '';
        });
    }
}

// A11: Fomento
function handleA11FomentoChange() {
    const checkbox = document.querySelector('input[name="a11_tipos_agregacao"][value="fomento"]');
    const field = document.getElementById('a11_fomento_field');
    const input = field.querySelector('input');
    
    if (checkbox.checked) {
        field.style.display = 'block';
        input.required = true;
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// A11: Outra agregaÃ§Ã£o
function handleA11OutraChange() {
    const checkbox = document.querySelector('input[name="a11_tipos_agregacao"][value="outra"]');
    const field = document.getElementById('a11_outra_field');
    const input = field.querySelector('input');
    
    if (checkbox.checked) {
        field.style.display = 'block';
        input.required = true;
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// A14: Outra dificuldade
function handleA14OutraChange() {
    const checkbox = document.querySelector('input[name="a14_dificuldades"][value="outra"]');
    const field = document.getElementById('a14_outra_field');
    const input = field.querySelector('input');
    
    if (checkbox && checkbox.checked) {
        field.style.display = 'block';
        input.required = true;
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// Limitar checkboxes selecionados
function limitCheckboxes(name, max) {
    const checkboxes = document.querySelectorAll(`input[name="${name}"]`);
    const checked = Array.from(checkboxes).filter(cb => cb.checked);
    
    if (checked.length >= max) {
        checkboxes.forEach(cb => {
            if (!cb.checked) {
                cb.disabled = true;
            }
        });
    } else {
        checkboxes.forEach(cb => {
            cb.disabled = false;
        });
    }
}

// ========== MÃ“DULO B - ROTEAMENTOS CONDICIONAIS ==========

// B1: AÃ§Ãµes especÃ­ficas para pÃºblico prioritÃ¡rio
function handleB1Change() {
    const b1value = document.querySelector('input[name="b1_acoes_especificas"]:checked')?.value;
    const simGroup = document.getElementById('b1_sim_group');
    
    if (b1value === 'sim') {
        simGroup.style.display = 'block';
        // Tornar campos obrigatorios
        document.querySelectorAll('#b1_sim_group input[name="b1_temas"]').forEach(input => {
            input.closest('.question-group').querySelector('.question-label').classList.add('required');
        });
    } else {
        simGroup.style.display = 'none';
        // Remover obrigatoriedade
        document.querySelectorAll('#b1_sim_group input').forEach(input => {
            if (input.type === 'checkbox') {
                input.checked = false;
            } else if (input.type === 'text') {
                input.value = '';
                input.required = false;
            }
        });
    }
}

// B1: Outros temas
function handleB1OutrosChange() {
    const checkbox = document.querySelector('input[name="b1_temas"][value="outros"]');
    const field = document.getElementById('b1_temas_outros_field');
    const input = field.querySelector('input');
    
    if (checkbox && checkbox.checked) {
        field.style.display = 'block';
        input.required = true;
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// B9: Outra barreira
function handleB9OutraChange() {
    const checkbox = document.querySelector('input[name="b9_barreiras"][value="outra"]');
    const field = document.getElementById('b9_barreiras_outra_field');
    const input = field.querySelector('input');
    
    if (checkbox && checkbox.checked) {
        field.style.display = 'block';
        input.required = true;
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// ========== MÃ“DULO C - ROTEAMENTOS CONDICIONAIS ==========

// C1: ServiÃ§os buscados - controlar exibiÃ§Ã£o das demais questÃµes
function handleC1Change() {
    const servicosSelecionados = Array.from(
        document.querySelectorAll('input[name="c1_servicos_buscados"]:checked')
    ).map(input => input.value);
    
    const detalhesGroup = document.getElementById('c1_detalhes_group');
    const nenhumCheckbox = document.querySelector('input[name="c1_servicos_buscados"][value="nenhum"]');
    
    // Se marcar "Nenhum", desmarcar outros
    if (nenhumCheckbox && nenhumCheckbox.checked) {
        document.querySelectorAll('input[name="c1_servicos_buscados"]').forEach(cb => {
            if (cb.value !== 'nenhum') {
                cb.checked = false;
            }
        });
    }
    
    // Mostrar ou ocultar detalhes
    const apenasNenhum = servicosSelecionados.length === 1 && servicosSelecionados[0] === 'nenhum';
    const nenhumSelecionado = servicosSelecionados.length === 0;
    
    if (apenasNenhum || nenhumSelecionado) {
        detalhesGroup.style.display = 'none';
        // Remover required dos campos ocultos
        document.querySelectorAll('#c1_detalhes_group input[required]').forEach(input => {
            input.required = false;
        });
    } else {
        detalhesGroup.style.display = 'block';
        // Restaurar required dos campos visÃ­veis
        document.querySelectorAll('#c1_detalhes_group input[name*="c"][type="radio"]').forEach(input => {
            if (input.name.startsWith('c') && input.name !== 'c1_servicos_buscados') {
                input.required = true;
            }
        });
    }
    
    console.log('ServiÃ§os buscados:', servicosSelecionados);
}

// C1: Checkbox "Nenhum" - desmarcar outros
function handleC1NenhumChange() {
    const nenhumCheckbox = document.querySelector('input[name="c1_servicos_buscados"][value="nenhum"]');
    
    if (nenhumCheckbox && nenhumCheckbox.checked) {
        document.querySelectorAll('input[name="c1_servicos_buscados"]').forEach(cb => {
            if (cb.value !== 'nenhum') {
                cb.checked = false;
            }
        });
    }
    
    handleC1Change(); // Atualizar visibilidade
}

// C1: Outros serviÃ§os
function handleC1OutrosChange() {
    const checkbox = document.querySelector('input[name="c1_servicos_buscados"][value="outros"]');
    const field = document.getElementById('c1_outros_field');
    const input = field.querySelector('input');
    
    if (checkbox && checkbox.checked) {
        field.style.display = 'block';
        input.required = true;
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// C6: Outro mecanismo
function handleC6OutroChange() {
    const checkbox = document.querySelector('input[name="c6_mecanismos"][value="outro"]');
    const field = document.getElementById('c6_outro_field');
    const input = field.querySelector('input');
    
    if (checkbox && checkbox.checked) {
        field.style.display = 'block';
        input.required = true;
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// C8: Outro apoio
function handleC8OutroChange() {
    const checkbox = document.querySelector('input[name="c8_apoio_pendencias"][value="outro"]');
    const field = document.getElementById('c8_outro_field');
    const input = field.querySelector('input');
    
    if (checkbox && checkbox.checked) {
        field.style.display = 'block';
        input.required = true;
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// ========== MÃ“DULO D - ROTEAMENTOS CONDICIONAIS ==========

// D1: OrientaÃ§Ã£o baseada na demanda
function handleD1Change() {
    const d1value = document.querySelector('input[name="d1_orientacao_demanda"]:checked')?.value;
    const simGroup = document.getElementById('d1_sim_group');
    
    if (d1value === 'sim') {
        simGroup.style.display = 'block';
        // Tornar campos obrigatorios
        document.querySelectorAll('#d1_sim_group input[name="d2_tipo_informacao"]').forEach(input => {
            input.closest('.question-group').querySelector('.question-label').classList.add('required');
        });
    } else {
        simGroup.style.display = 'none';
        // Limpar seleÃ§Ãµes e remover obrigatoriedade
        document.querySelectorAll('#d1_sim_group input[type="checkbox"]').forEach(cb => {
            cb.checked = false;
        });
    }
}

// D7: APL/vocaÃ§Ã£o territorial
function handleD7Change() {
    const d7value = document.querySelector('input[name="d7_apl"]:checked')?.value;
    const simGroup = document.getElementById('d7_sim_group');
    
    if (d7value === 'sim') {
        simGroup.style.display = 'block';
        const alinhamentoInput = document.querySelector('input[name="d7_alinhamento_apl"]');
        if (alinhamentoInput) alinhamentoInput.required = true;
    } else {
        simGroup.style.display = 'none';
        // Limpar seleÃ§Ã£o e remover obrigatoriedade
        document.querySelectorAll('input[name="d7_alinhamento_apl"]').forEach(radio => {
            radio.checked = false;
            radio.required = false;
        });
    }
}

// D8: AÃ§Ãµes coletiVás do territÃ³rio
function handleD8Change() {
    const d8value = document.querySelector('input[name="d8_acoes_coletiVás"]:checked')?.value;
    const simGroup = document.getElementById('d8_sim_group');
    
    if (d8value === 'sim') {
        simGroup.style.display = 'block';
        const textarea = document.querySelector('textarea[name="d8_quais_acoes"]');
        if (textarea) textarea.required = true;
    } else {
        simGroup.style.display = 'none';
        // Limpar campo e remover obrigatoriedade
        const textarea = document.querySelector('textarea[name="d8_quais_acoes"]');
        if (textarea) {
            textarea.value = '';
            textarea.required = false;
        }
    }
}

// D12: Outra dificuldade
function handleD12OutraChange() {
    const checkbox = document.querySelector('input[name="d12_dificuldades"][value="outra"]');
    const field = document.getElementById('d12_outra_field');
    const input = field.querySelector('input');
    
    if (checkbox && checkbox.checked) {
        field.style.display = 'block';
        input.required = false; // Campos condicionais não sÃ£o obrigatorios
    } else {
        field.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// ========== MÃ“DULO E - FECHAMENTO ==========

// E1: Autoriza contato posterior
function handleE1Change() {
    const e1value = document.querySelector('input[name="e1_autoriza_contato"]:checked')?.value;
    const simGroup = document.getElementById('e1_sim_group');
    
    if (e1value === 'sim') {
        simGroup.style.display = 'block';
    } else {
        simGroup.style.display = 'none';
        // Limpar campo
        const telefoneInput = document.querySelector('input[name="e1_telefone_whatsapp"]');
        if (telefoneInput) {
            telefoneInput.value = '';
        }
    }
}

// ========== SISTEMA DE FOTOS ==========

// Array para armazenar as fotos
let fotosPropriedade = [];
const MAX_FOTOS = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB por foto

// Capturar foto pela camera
async function capturarFotoCamera() {
    console.log('Iniciando captura de foto pela camera...');
    
    // Verificar limite
    if (fotosPropriedade.length >= MAX_FOTOS) {
        alert(`Limite maximo de ${MAX_FOTOS} fotos atingido.`);
        return;
    }
    
    // Verificar suporte a camera
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Camera nao disponivel neste dispositivo/navegador.');
        return;
    }
    
    try {
        // Solicitar acesso a camera
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'environment', // Camera traseira em mobile
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            } 
        });
        
        // Criar modal com preview da camera
        mostrarModalCamera(stream);
        
    } catch (error) {
        console.error('Erro ao acessar camera:', error);
        
        if (error.name === 'NotAllowedError') {
            alert('Permissao de camera negada. Por favor, permita o acesso a camera nas configuracoes do navegador.');
        } else if (error.name === 'NotFoundError') {
            alert('Nenhuma camera encontrada no dispositivo.');
        } else {
            alert('Erro ao acessar camera: ' + error.message);
        }
    }
}

// Mostrar modal com preview da camera
function mostrarModalCamera(stream) {
    // Criar modal
    const modal = document.createElement('div');
    modal.id = 'camera-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.95);
        z-index: 10000;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
    `;
    
    // Video preview
    const video = document.createElement('video');
    video.autoplay = true;
    video.playsInline = true;
    video.style.cssText = `
        max-width: 90%;
        max-height: 70vh;
        border-radius: 8px;
    `;
    video.srcObject = stream;
    
    // Botoes
    const botoesDiv = document.createElement('div');
    botoesDiv.style.cssText = `
        margin-top: 20px;
        display: flex;
        gap: 15px;
    `;
    
    const btnCapturar = document.createElement('button');
    btnCapturar.textContent = '📸 Capturar';
    btnCapturar.style.cssText = `
        padding: 12px 30px;
        font-size: 18px;
        background: #4CAF50;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
    `;
    
    const btnCancelar = document.createElement('button');
    btnCancelar.textContent = '✖️ Cancelar';
    btnCancelar.style.cssText = `
        padding: 12px 30px;
        font-size: 18px;
        background: #f44336;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
    `;
    
    // Canvas oculto para captura
    const canvas = document.createElement('canvas');
    
    // Evento: Capturar foto
    btnCapturar.onclick = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);
        
        canvas.toBlob((blob) => {
            if (blob) {
                adicionarFoto(blob, `foto_${Date.now()}.jpg`);
            }
            fecharModalCamera();
        }, 'image/jpeg', 0.85);
    };
    
    // Evento: Cancelar
    btnCancelar.onclick = () => {
        fecharModalCamera();
    };
    
    function fecharModalCamera() {
        stream.getTracks().forEach(track => track.stop());
        document.body.removeChild(modal);
    }
    
    botoesDiv.appendChild(btnCapturar);
    botoesDiv.appendChild(btnCancelar);
    modal.appendChild(video);
    modal.appendChild(botoesDiv);
    document.body.appendChild(modal);
}

// Processar arquivo selecionado
function handleFileSelect(event) {
    const files = event.target.files;
    
    if (!files || files.length === 0) return;
    
    // Verificar limite
    const espacoDisponivel = MAX_FOTOS - fotosPropriedade.length;
    if (espacoDisponivel === 0) {
        alert(`Limite maximo de ${MAX_FOTOS} fotos atingido.`);
        event.target.value = '';
        return;
    }
    
    // Processar arquivos
    const arquivosParaProcessar = Array.from(files).slice(0, espacoDisponivel);
    
    arquivosParaProcessar.forEach(file => {
        // Validar tipo
        if (!file.type.startsWith('image/')) {
            alert(`Arquivo ${file.name} nao e uma imagem valida.`);
            return;
        }
        
        // Validar tamanho
        if (file.size > MAX_FILE_SIZE) {
            alert(`Arquivo ${file.name} muito grande. Tamanho maximo: 5MB.`);
            return;
        }
        
        adicionarFoto(file, file.name);
    });
    
    // Limpar input
    event.target.value = '';
}

// Adicionar foto ao array e exibir
function adicionarFoto(file, nome) {
    console.log('Adicionando foto:', nome);
    
    // Verificar limite novamente
    if (fotosPropriedade.length >= MAX_FOTOS) {
        alert(`Limite maximo de ${MAX_FOTOS} fotos atingido.`);
        return;
    }
    
    // Ler arquivo como base64
    const reader = new FileReader();
    
    reader.onload = (e) => {
        const fotoData = {
            id: Date.now() + Math.random(),
            nome: nome,
            data: e.target.result, // base64
            tamanho: file.size,
            timestamp: new Date().toISOString()
        };
        
        // Adicionar ao array
        fotosPropriedade.push(fotoData);
        
        // Atualizar formData
        formData.fotos = fotosPropriedade;
        
        // Atualizar interface
        atualizarGaleriaFotos();
        
        console.log(`Foto adicionada. Total: ${fotosPropriedade.length}/${MAX_FOTOS}`);
    };
    
    reader.onerror = (error) => {
        console.error('Erro ao ler arquivo:', error);
        alert('Erro ao processar imagem. Tente novamente.');
    };
    
    reader.readAsDataURL(file);
}

// Atualizar galeria de fotos
function atualizarGaleriaFotos() {
    const gallery = document.getElementById('fotos-gallery');
    const counter = document.getElementById('fotos-count');
    
    if (!gallery) return;
    
    // Atualizar contador
    if (counter) {
        counter.textContent = `${fotosPropriedade.length} foto(s) adicionada(s)`;
    }
    
    // Limpar galeria
    gallery.innerHTML = '';
    
    // Adicionar fotos
    fotosPropriedade.forEach((foto, index) => {
        const fotoDiv = document.createElement('div');
        fotoDiv.className = 'foto-item';
        fotoDiv.style.cssText = `
            position: relative;
            width: 150px;
            height: 150px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        `;
        
        const img = document.createElement('img');
        img.src = foto.data;
        img.alt = foto.nome;
        img.style.cssText = `
            width: 100%;
            height: 100%;
            object-fit: cover;
        `;
        
        const btnRemover = document.createElement('button');
        btnRemover.textContent = '🗑️';
        btnRemover.title = 'Remover foto';
        btnRemover.style.cssText = `
            position: absolute;
            top: 5px;
            right: 5px;
            background: rgba(244, 67, 54, 0.9);
            color: white;
            border: none;
            border-radius: 50%;
            width: 30px;
            height: 30px;
            cursor: pointer;
            font-size: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        btnRemover.onclick = () => removerFoto(foto.id);
        
        const infoDiv = document.createElement('div');
        infoDiv.style.cssText = `
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            background: rgba(0,0,0,0.7);
            color: white;
            padding: 5px;
            font-size: 11px;
            text-align: center;
        `;
        infoDiv.textContent = `${index + 1}/${MAX_FOTOS} • ${(foto.tamanho / 1024).toFixed(0)}KB`;
        
        fotoDiv.appendChild(img);
        fotoDiv.appendChild(btnRemover);
        fotoDiv.appendChild(infoDiv);
        gallery.appendChild(fotoDiv);
    });
}

// Remover foto
function removerFoto(id) {
    console.log('Removendo foto:', id);
    
    fotosPropriedade = fotosPropriedade.filter(foto => foto.id !== id);
    formData.fotos = fotosPropriedade;
    
    atualizarGaleriaFotos();
    
    console.log(`Foto removida. Total: ${fotosPropriedade.length}/${MAX_FOTOS}`);
}

// Inicializar sistema de fotos quando o documento carregar
document.addEventListener('DOMContentLoaded', () => {
    // Adicionar listener ao input de arquivo
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }
});

