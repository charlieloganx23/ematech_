// ========== MÓDULO DE RELATÓRIOS E ANÁLISES ==========

let todosFormularios = [];
let formulariosFiltrados = [];
let charts = {};

// Inicializar página de relatórios
document.addEventListener('DOMContentLoaded', async function() {
    await initDB();
    await carregarDados();
    popularFiltros();
    calcularEstatisticas();
    criarGraficos();
});

// Carregar dados do IndexedDB
async function carregarDados() {
    try {
        todosFormularios = await listarFormularios();
        formulariosFiltrados = [...todosFormularios];
        console.log(`${todosFormularios.length} formulários carregados`);
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        alert('Erro ao carregar dados. Verifique o console.');
    }
}

// Popular filtros com dados únicos
function popularFiltros() {
    const municipios = new Set();
    const sistemas = new Set();
    
    todosFormularios.forEach(form => {
        if (form.respostas.municipio) {
            municipios.add(form.respostas.municipio);
        }
        if (form.respostas.sistema_produtivo) {
            sistemas.add(form.respostas.sistema_produtivo);
        }
    });
    
    // Popular select de municípios
    const selectMunicipio = document.getElementById('filtro-municipio');
    Array.from(municipios).sort().forEach(m => {
        const option = document.createElement('option');
        option.value = m;
        option.textContent = m;
        selectMunicipio.appendChild(option);
    });
    
    // Popular select de sistemas
    const selectSistema = document.getElementById('filtro-sistema');
    const sistemasMap = {
        'graos': 'Grãos',
        'leite': 'Leite',
        'bovino_corte': 'Bovino de Corte',
        'piscicultura': 'Piscicultura',
        'horticultura': 'Horticultura',
        'fruticultura': 'Fruticultura',
        'cafe': 'Café',
        'cacau': 'Cacau',
        'agrofloresta': 'Agrofloresta / Extrativismo',
        'outro': 'Outro'
    };
    
    Array.from(sistemas).sort().forEach(s => {
        const option = document.createElement('option');
        option.value = s;
        option.textContent = sistemasMap[s] || s;
        selectSistema.appendChild(option);
    });
}

// Aplicar filtros
function aplicarFiltros() {
    const dataInicio = document.getElementById('filtro-data-inicio').value;
    const dataFim = document.getElementById('filtro-data-fim').value;
    const municipio = document.getElementById('filtro-municipio').value;
    const sistema = document.getElementById('filtro-sistema').value;
    
    formulariosFiltrados = todosFormularios.filter(form => {
        // Filtro de data
        if (dataInicio && form.timestampFim < new Date(dataInicio).toISOString()) {
            return false;
        }
        if (dataFim) {
            const fimDia = new Date(dataFim);
            fimDia.setHours(23, 59, 59, 999);
            if (form.timestampFim > fimDia.toISOString()) {
                return false;
            }
        }
        
        // Filtro de município
        if (municipio && form.respostas.municipio !== municipio) {
            return false;
        }
        
        // Filtro de sistema produtivo
        if (sistema && form.respostas.sistema_produtivo !== sistema) {
            return false;
        }
        
        return true;
    });
    
    console.log(`Filtros aplicados: ${formulariosFiltrados.length} formulários`);
    
    // Atualizar estatísticas e gráficos
    calcularEstatisticas();
    atualizarGraficos();
}

// Limpar filtros
function limparFiltros() {
    document.getElementById('filtro-data-inicio').value = '';
    document.getElementById('filtro-data-fim').value = '';
    document.getElementById('filtro-municipio').value = '';
    document.getElementById('filtro-sistema').value = '';
    
    formulariosFiltrados = [...todosFormularios];
    calcularEstatisticas();
    atualizarGraficos();
}

// Calcular estatísticas gerais
function calcularEstatisticas() {
    const total = formulariosFiltrados.length;
    
    if (total === 0) {
        document.getElementById('total-produtores').textContent = '0';
        document.getElementById('total-municipios').textContent = '0';
        document.getElementById('taxa-adocao').textContent = '0%';
        document.getElementById('media-satisfacao').textContent = '-';
        document.getElementById('tempo-medio').textContent = '-';
        document.getElementById('melhoria-renda').textContent = '0%';
        return;
    }
    
    // Total de produtores
    document.getElementById('total-produtores').textContent = total;
    
    // Municípios únicos
    const municipios = new Set(formulariosFiltrados.map(f => f.respostas.municipio).filter(Boolean));
    document.getElementById('total-municipios').textContent = municipios.size;
    
    // Taxa de adoção de práticas sustentáveis
    const adotaram = formulariosFiltrados.filter(f => f.respostas.a1_adocao_pratica === 'sim').length;
    const taxaAdocao = ((adotaram / total) * 100).toFixed(1);
    document.getElementById('taxa-adocao').textContent = `${taxaAdocao}%`;
    
    // Média de satisfação (A13 - Satisfação geral)
    const satisfacoes = formulariosFiltrados
        .map(f => parseInt(f.respostas.a13_satisfacao_geral))
        .filter(s => !isNaN(s));
    
    if (satisfacoes.length > 0) {
        const mediaSatisfacao = (satisfacoes.reduce((a, b) => a + b, 0) / satisfacoes.length).toFixed(1);
        document.getElementById('media-satisfacao').textContent = mediaSatisfacao;
    } else {
        document.getElementById('media-satisfacao').textContent = '-';
    }
    
    // Tempo médio de atendimento
    const temposMap = {
        'menor_1': 0.5,
        '1_2': 1.5,
        '3_5': 4,
        'maior_5': 6
    };
    
    const tempos = formulariosFiltrados
        .map(f => temposMap[f.respostas.tempo_atendimento])
        .filter(t => t !== undefined);
    
    if (tempos.length > 0) {
        const tempoMedio = (tempos.reduce((a, b) => a + b, 0) / tempos.length).toFixed(1);
        document.getElementById('tempo-medio').textContent = `${tempoMedio} anos`;
    } else {
        document.getElementById('tempo-medio').textContent = '-';
    }
    
    // Melhoria de renda (A7 - comparação antes/atual)
    const melhoraram = formulariosFiltrados.filter(f => {
        const antes = f.respostas.a7_renda_antes;
        const atual = f.respostas.a7_renda_atual;
        // Lógica simples: se valor atual > antes, houve melhoria
        const ordem = ['ate_1000', '1000_3000', '3000_5000', '5000_10000', 'maior_10000'];
        const idxAntes = ordem.indexOf(antes);
        const idxAtual = ordem.indexOf(atual);
        return idxAtual > idxAntes;
    }).length;
    
    const taxaMelhoria = ((melhoraram / total) * 100).toFixed(1);
    document.getElementById('melhoria-renda').textContent = `${taxaMelhoria}%`;
}

// Criar todos os gráficos
function criarGraficos() {
    criarMapa();
    criarGraficoSistemas();
    criarGraficoArea();
    criarGraficoPraticas();
    criarGraficoTempo();
    criarGraficoOrganizacao();
    criarGraficoSatisfacao();
    criarGraficoMudancas();
    criarGraficoCanais();
}

// Atualizar todos os gráficos
function atualizarGraficos() {
    // Destruir gráficos existentes
    Object.keys(charts).forEach(chartId => {
        if (charts[chartId]) {
            charts[chartId].destroy();
        }
    });
    
    // Recriar mapa e gráficos
    criarGraficos();
}

// ========== MAPA DE GEOLOCALIZAÇÃO ==========

let mapaLeaflet = null;

// Criar mapa interativo com Leaflet
function criarMapa() {
    // Filtrar formulários com GPS válido
    const formsComGPS = formulariosFiltrados.filter(form => 
        form.geolocalizacao && 
        form.geolocalizacao.latitude && 
        form.geolocalizacao.longitude
    );
    
    // Atualizar contador
    const gpsCounter = document.getElementById('gps-counter');
    if (gpsCounter) {
        gpsCounter.textContent = `${formsComGPS.length} de ${formulariosFiltrados.length} com GPS`;
    }
    
    // Se não houver dados GPS, exibir mensagem
    if (formsComGPS.length === 0) {
        const mapContainer = document.getElementById('map');
        mapContainer.innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #f5f5f5; color: #666;"><p>📍 Nenhum formulário com coordenadas GPS disponíveis</p></div>';
        return;
    }
    
    // Destruir mapa anterior se existir
    if (mapaLeaflet) {
        mapaLeaflet.remove();
    }
    
    // Calcular centro do mapa (média das coordenadas)
    const latMedia = formsComGPS.reduce((sum, f) => sum + f.geolocalizacao.latitude, 0) / formsComGPS.length;
    const lngMedia = formsComGPS.reduce((sum, f) => sum + f.geolocalizacao.longitude, 0) / formsComGPS.length;
    
    // Criar mapa centrado nas coordenadas médias
    mapaLeaflet = L.map('map').setView([latMedia, lngMedia], 8);
    
    // Adicionar camada de tiles (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
    }).addTo(mapaLeaflet);
    
    // Adicionar marcadores para cada formulário
    formsComGPS.forEach(form => {
        const lat = form.geolocalizacao.latitude;
        const lng = form.geolocalizacao.longitude;
        const precisao = Math.round(form.geolocalizacao.precisao);
        
        // Formatar precisão de forma legível
        let precisaoTexto = '';
        let qualidadeTexto = '';
        let corMarcador = '#2e7d32';
        
        if (precisao >= 1000) {
            precisaoTexto = `${(precisao / 1000).toFixed(1)}km`;
        } else {
            precisaoTexto = `${precisao}m`;
        }
        
        // Definir qualidade e cor do marcador
        if (precisao < 20) {
            qualidadeTexto = 'Excelente';
            corMarcador = '#1b5e20';
        } else if (precisao < 50) {
            qualidadeTexto = 'Boa';
            corMarcador = '#2e7d32';
        } else if (precisao < 100) {
            qualidadeTexto = 'Moderada';
            corMarcador = '#f57c00';
        } else if (precisao < 1000) {
            qualidadeTexto = 'Baixa';
            corMarcador = '#e64a19';
        } else {
            qualidadeTexto = 'Muito Baixa';
            corMarcador = '#d32f2f';
        }
        
        // Criar ícone personalizado com cor baseada na precisão
        const icon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="background: ${corMarcador}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });
        
        // Criar popup com informações
        const popupContent = `
            <div style="min-width: 220px;">
                <strong>Protocolo:</strong> ${form.protocolo}<br>
                <strong>Município:</strong> ${form.respostas.municipio || 'N/A'}<br>
                <strong>Data:</strong> ${new Date(form.timestampFim).toLocaleDateString('pt-BR')}<br>
                <strong>Coordenadas:</strong> ${lat.toFixed(6)}, ${lng.toFixed(6)}<br>
                <strong>Precisão:</strong> ±${precisaoTexto} <span style="color: ${corMarcador}; font-weight: 600;">(${qualidadeTexto})</span><br>
                <a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" style="color: #1976d2; margin-top: 5px; display: inline-block;">🗺️ Ver no Google Maps</a>
            </div>
        `;
        
        // Adicionar marcador ao mapa
        const marker = L.marker([lat, lng], { icon: icon })
            .bindPopup(popupContent)
            .addTo(mapaLeaflet);
        
        // Adicionar círculo de precisão (apenas se for menor que 5km)
        if (precisao < 5000) {
            L.circle([lat, lng], {
                radius: precisao,
                color: corMarcador,
                fillColor: corMarcador,
                fillOpacity: 0.1,
                weight: 1
            }).addTo(mapaLeaflet);
        }
    });
    
    // Ajustar zoom para mostrar todos os marcadores
    if (formsComGPS.length > 1) {
        const bounds = L.latLngBounds(formsComGPS.map(f => [f.geolocalizacao.latitude, f.geolocalizacao.longitude]));
        mapaLeaflet.fitBounds(bounds, { padding: [50, 50] });
    }
}

// ========== FIM MAPA ==========

// Gráfico 1: Sistemas Produtivos
function criarGraficoSistemas() {
    const dados = contarFrequencia('sistema_produtivo');
    
    const sistemasMap = {
        'graos': 'Grãos',
        'leite': 'Leite',
        'bovino_corte': 'Bovino de Corte',
        'piscicultura': 'Piscicultura',
        'horticultura': 'Horticultura',
        'fruticultura': 'Fruticultura',
        'cafe': 'Café',
        'cacau': 'Cacau',
        'agrofloresta': 'Agrofloresta',
        'outro': 'Outro'
    };
    
    const labels = Object.keys(dados).map(k => sistemasMap[k] || k);
    const values = Object.values(dados);
    
    const ctx = document.getElementById('chartSistemas').getContext('2d');
    charts['chartSistemas'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    '#2e7d32', '#558b2f', '#7cb342', '#9ccc65', '#c5e1a5',
                    '#aed581', '#81c784', '#66bb6a', '#4caf50', '#8bc34a'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percent = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${context.parsed} (${percent}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Gráfico 2: Área Produtiva
function criarGraficoArea() {
    const dados = contarFrequencia('area_produtiva');
    
    const areaMap = {
        'menor_2': 'Menor que 2',
        '2_5': '2 a 5',
        '5_10': '5,1 a 10',
        '10_20': '10,1 a 20',
        'maior_20': 'Maior que 20',
        'nao_sabe': 'Não sabe'
    };
    
    const ordem = ['menor_2', '2_5', '5_10', '10_20', 'maior_20', 'nao_sabe'];
    const labels = ordem.map(k => areaMap[k]);
    const values = ordem.map(k => dados[k] || 0);
    
    const ctx = document.getElementById('chartArea').getContext('2d');
    charts['chartArea'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Número de produtores',
                data: values,
                backgroundColor: '#2e7d32',
                borderColor: '#1b5e20',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Gráfico 3: Adoção de Práticas
function criarGraficoPraticas() {
    const adotaram = formulariosFiltrados.filter(f => f.respostas.a1_adocao_pratica === 'sim').length;
    const naoAdotaram = formulariosFiltrados.filter(f => f.respostas.a1_adocao_pratica === 'nao').length;
    
    // Contar práticas específicas (de quem adotou)
    const praticasContador = {};
    formulariosFiltrados.forEach(f => {
        const praticas = f.respostas.a2_praticas;
        if (Array.isArray(praticas)) {
            praticas.forEach(p => {
                praticasContador[p] = (praticasContador[p] || 0) + 1;
            });
        }
    });
    
    const praticasMap = {
        'correcao_solo': 'Correção de solo/MPB',
        'manejo_pastagem': 'Manejo de pastagem',
        'ilpf_saf': 'ILPF/SAF',
        'adubacao_organica': 'Adubação orgânica',
        'manejo_pragas': 'Manejo de pragas',
        'conservacao': 'Conservação solo/água',
        'bem_estar_animal': 'Bem-estar animal',
        'outra': 'Outra'
    };
    
    const labels = Object.keys(praticasContador).map(k => praticasMap[k] || k);
    const values = Object.values(praticasContador);
    
    const ctx = document.getElementById('chartPraticas').getContext('2d');
    charts['chartPraticas'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Número de adoções',
                data: values,
                backgroundColor: '#558b2f',
                borderColor: '#33691e',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: `${adotaram} adotaram | ${naoAdotaram} não adotaram`,
                    font: {
                        size: 14
                    }
                }
            }
        }
    });
}

// Gráfico 4: Tempo de Atendimento
function criarGraficoTempo() {
    const dados = contarFrequencia('tempo_atendimento');
    
    const tempoMap = {
        'menor_1': 'Menos de 1 ano',
        '1_2': '1 a 2 anos',
        '3_5': '3 a 5 anos',
        'maior_5': 'Mais de 5 anos',
        'nao_sabe': 'Não sabe'
    };
    
    const ordem = ['menor_1', '1_2', '3_5', 'maior_5', 'nao_sabe'];
    const labels = ordem.map(k => tempoMap[k]);
    const values = ordem.map(k => dados[k] || 0);
    
    const ctx = document.getElementById('chartTempo').getContext('2d');
    charts['chartTempo'] = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: ['#81c784', '#66bb6a', '#4caf50', '#388e3c', '#e0e0e0'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Gráfico 5: Organização Coletiva
function criarGraficoOrganizacao() {
    const dados = contarFrequencia('organizacao_coletiva');
    
    const orgMap = {
        'cooperativa': 'Cooperativa',
        'associacao': 'Associação',
        'grupo_informal': 'Grupo informal',
        'nao': 'Não participa',
        'nao_sabe': 'Não sabe'
    };
    
    const labels = Object.keys(dados).map(k => orgMap[k] || k);
    const values = Object.values(dados);
    
    const ctx = document.getElementById('chartOrganizacao').getContext('2d');
    charts['chartOrganizacao'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: ['#2e7d32', '#558b2f', '#7cb342', '#bdbdbd', '#e0e0e0'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Gráfico 6: Satisfação (Radar)
function criarGraficoSatisfacao() {
    // Calcular médias de satisfação em diferentes aspectos
    const aspectos = [
        { key: 'a13_satisfacao_geral', label: 'Satisfação Geral' },
        { key: 'a14_intencao_continuar', label: 'Intenção de Continuar' },
        { key: 'a15_recomendaria', label: 'Recomendaria' },
        { key: 'c4_acompanhamento', label: 'Acompanhamento' },
        { key: 'c5_sem_emater', label: 'Importância da Emater' }
    ];
    
    const medias = aspectos.map(asp => {
        const valores = formulariosFiltrados
            .map(f => parseInt(f.respostas[asp.key]))
            .filter(v => !isNaN(v));
        
        if (valores.length === 0) return 0;
        return (valores.reduce((a, b) => a + b, 0) / valores.length).toFixed(2);
    });
    
    const ctx = document.getElementById('chartSatisfacao').getContext('2d');
    charts['chartSatisfacao'] = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: aspectos.map(a => a.label),
            datasets: [{
                label: 'Média de Satisfação',
                data: medias,
                backgroundColor: 'rgba(46, 125, 50, 0.2)',
                borderColor: '#2e7d32',
                borderWidth: 2,
                pointBackgroundColor: '#2e7d32',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#2e7d32'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 5,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// Gráfico 7: Mudanças Percebidas
function criarGraficoMudancas() {
    const categorias = ['mudanca_producao', 'mudanca_qualidade', 'mudanca_vendas'];
    const labels = ['Produção', 'Qualidade', 'Vendas/Receita'];
    
    const aumentou = categorias.map(cat => 
        formulariosFiltrados.filter(f => f.respostas[cat] === 'aumentou').length
    );
    
    const manteve = categorias.map(cat => 
        formulariosFiltrados.filter(f => f.respostas[cat] === 'manteve').length
    );
    
    const diminuiu = categorias.map(cat => 
        formulariosFiltrados.filter(f => f.respostas[cat] === 'diminuiu').length
    );
    
    const ctx = document.getElementById('chartMudancas').getContext('2d');
    charts['chartMudancas'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Aumentou',
                    data: aumentou,
                    backgroundColor: '#4caf50'
                },
                {
                    label: 'Manteve',
                    data: manteve,
                    backgroundColor: '#ffc107'
                },
                {
                    label: 'Diminuiu',
                    data: diminuiu,
                    backgroundColor: '#f44336'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    stacked: false
                },
                y: {
                    stacked: false,
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// Gráfico 8: Canais de Comercialização
function criarGraficoCanais() {
    const canaisContador = {};
    
    formulariosFiltrados.forEach(f => {
        const canais = f.respostas.canais_comercializacao;
        if (Array.isArray(canais)) {
            canais.forEach(c => {
                canaisContador[c] = (canaisContador[c] || 0) + 1;
            });
        }
    });
    
    const canaisMap = {
        'autoconsumo': 'Autoconsumo',
        'feira': 'Feira local',
        'paa': 'PAA',
        'pnae': 'PNAE',
        'peaa': 'PEAA',
        'agroindustria': 'Agroindústria',
        'centrais': 'Centrais/Atacarejo',
        'atravessador': 'Atravessador',
        'venda_direta': 'Venda direta',
        'outros': 'Outros'
    };
    
    const labels = Object.keys(canaisContador).map(k => canaisMap[k] || k);
    const values = Object.values(canaisContador);
    
    const ctx = document.getElementById('chartCanais').getContext('2d');
    charts['chartCanais'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Frequência de uso',
                data: values,
                backgroundColor: '#7cb342',
                borderColor: '#558b2f',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Função auxiliar: contar frequência de um campo
function contarFrequencia(campo) {
    const contador = {};
    
    formulariosFiltrados.forEach(form => {
        const valor = form.respostas[campo];
        if (valor) {
            contador[valor] = (contador[valor] || 0) + 1;
        }
    });
    
    return contador;
}

// Exportar gráfico como imagem
function exportarGrafico(chartId) {
    const canvas = document.getElementById(chartId);
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chartId}_${Date.now()}.png`;
    a.click();
}

// Exportar relatório completo (simulação - necessita biblioteca PDF)
function exportarRelatorio() {
    alert('Função de exportação em PDF será implementada com biblioteca jsPDF.\n\nPor enquanto, use "Imprimir" do navegador ou exporte gráficos individualmente.');
    window.print();
}

// Voltar ao painel administrativo
function voltarAdmin() {
    window.location.href = 'admin.html';
}
