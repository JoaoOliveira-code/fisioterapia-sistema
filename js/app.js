// Importa o arquivo de banco para garantir que as funções globais existam
import './database.js';

// VARIÁVEL GLOBAL PARA GUARDAR O ID
let idEdicao = null;

// Inicializa a data no campo
document.getElementById('data').valueAsDate = new Date();

const regua = document.getElementById('regua');
const ponto = document.getElementById('ponto');
const valorDor = document.getElementById('valorDor');
let valorEVA = "0.0";
let contador = 0;

// --- LÓGICA DA RÉGUA EVA ---
function atualizarEVA(clientX) {
    const rect = regua.getBoundingClientRect();
    let posX = clientX - rect.left;
    posX = Math.max(0, Math.min(posX, rect.width));
    valorEVA = ((posX / rect.width) * 10).toFixed(1);
    ponto.style.left = posX + 'px';
    ponto.style.display = 'block';
    valorDor.textContent = valorEVA.replace('.', ',');
}

regua.addEventListener('mousedown', (e) => {
    atualizarEVA(e.clientX);
    document.onmousemove = (e) => atualizarEVA(e.clientX);
    document.onmouseup = () => document.onmousemove = null;
});

regua.addEventListener('touchstart', (e) => atualizarEVA(e.touches[0].clientX), { passive: true });
regua.addEventListener('touchmove', (e) => atualizarEVA(e.touches[0].clientX), { passive: true });

// --- LÓGICA DE FORÇA MUSCULAR ---
function adicionarRegiao() {
    contador++;
    const container = document.getElementById('lista-forca');
    const item = document.createElement('div');
    item.className = 'forca-item';
    item.id = `item-${contador}`;
    item.innerHTML = `
        <div><label>Região:</label><select class="regiao"><option value="">Selecione...</option><option>Ombro</option><option>Cotovelo</option><option>Punho/Mão</option><option>Quadril</option><option>Joelho</option><option>Tornozelo/Pé</option><option>Cervical</option><option>Torácica</option><option>Lombar</option><option>Tronco</option><option>Cintura Escapular</option><option>Cintura Pélvica</option></select></div>
        <div><label>Movimento:</label><select class="movimento"><option value="">Selecione...</option><option>Flexão</option><option>Extensão</option><option>Adução</option><option>Abdução</option><option>Rot. Interna</option><option>Rot. Externa</option><option>Pronação</option><option>Supinação</option><option>Inversão</option><option>Eversão</option><option>Elevação</option><option>Depressão</option><option>Inclinação Lateral</option></select></div>
        <div><label>Força (0-5):</label><select class="forca"><option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5" selected>5</option></select></div>
        <button type="button" class="btn-remover" onclick="removerRegiao(${contador})" title="Remover">×</button>
    `;
    container.appendChild(item);
}

window.removerRegiao = function (id) {
    document.getElementById(`item-${id}`).remove();
};

// --- LÓGICA DE CARREGAMENTO E EDIÇÃO ---
async function carregarDadosDaURL() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (id) {
        idEdicao = id;
        // Importante: usamos window.buscarFichaPorId para garantir acesso
        const ficha = await window.buscarFichaPorId(id);

        if (ficha) {
            document.getElementById('nome').value = ficha.nome || '';
            document.getElementById('idade').value = ficha.idade || '';
            document.getElementById('data').value = ficha.data_avaliacao || '';
            document.getElementById('queixa').value = ficha.queixa || '';
            document.getElementById('historia').value = ficha.historia || '';
            document.getElementById('medicamentos').value = ficha.medicamentos || '';

            if (ficha.sinais_vitais) {
                document.getElementById('pa').value = ficha.sinais_vitais.pa || '';
                document.getElementById('fc').value = ficha.sinais_vitais.fc || '';
                document.getElementById('fr').value = ficha.sinais_vitais.fr || '';
                document.getElementById('saturacao').value = ficha.sinais_vitais.saturacao || '';
                document.getElementById('temperatura').value = ficha.sinais_vitais.temperatura || '';
            }

            document.getElementById('estadoGeral').value = ficha.estado_geral || '';
            document.getElementById('objetivos').value = ficha.objetivos || '';
            document.getElementById('plano').value = ficha.plano_tratamento || '';
            document.getElementById('observacoes').value = ficha.observacoes || '';
            document.getElementById('valorDor').textContent = ficha.dor_eva || '0,0';
            valorEVA = ficha.dor_eva || '0,0';
        }
    }
}

// Aguarda o botão ser carregado na página
document.getElementById('btnSalvar').addEventListener('click', function () {
    // Como estamos dentro do app.js, aqui ele conhece o idEdicao
    window.salvarFicha(idEdicao);
});

// Inicia a checagem
carregarDadosDaURL();

// Expõe funções para o HTML se necessário
window.adicionarRegiao = adicionarRegiao;