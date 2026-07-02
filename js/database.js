import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

const supabaseUrl = 'https://uksdnrvamzcounovcgjj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVrc2RucnZhbXpjb3Vub3ZjZ2pqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5MzIzNjgsImV4cCI6MjA5ODUwODM2OH0.iqQtMSVqTTBEgcb2KK6boslkMdG1xoWvUbMvBsNJ3wQ';

const supabase = createClient(supabaseUrl, supabaseKey);

async function verificarSessao() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) window.location.href = 'login.html';
    return session;
}

window.buscarFichas = async function () {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
        .from('fichas')
        .select('id, nome, data_avaliacao')
        .eq('user_id', user.id)
        .order('data_registro_sistema', { ascending: false });

    if (error) { console.error(error); return []; }
    return data;
};

window.buscarFichaPorId = async function (id) {
    await verificarSessao();
    const { data, error } = await supabase
        .from('fichas')
        .select('*')
        .eq('id', id)
        .single();

    if (error) { console.error(error); return null; }
    return data;
};

window.salvarFicha = async function (idFicha = null) {
    // 1. Pegar o usuário AQUI dentro
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert("Erro: Usuário não logado!");

    const getVal = (id) => document.getElementById(id).value.trim() || 'Não informado';

    const dadosPaciente = {
        nome: getVal('nome'),
        idade: parseInt(getVal('idade')) || null,
        data_avaliacao: getVal('data'),
        queixa: getVal('queixa'),
        historia: getVal('historia'),
        medicamentos: getVal('medicamentos'),
        dor_eva: document.getElementById('valorDor').innerText || '0,0',
        sinais_vitais: {
            pa: getVal('pa'),
            fc: getVal('fc'),
            fr: getVal('fr'),
            saturacao: getVal('saturacao'),
            temperatura: getVal('temperatura')
        },
        estado_geral: getVal('estadoGeral'),
        objetivos: getVal('objetivos'),
        plano_tratamento: getVal('plano'),
        observacoes: getVal('observacoes'),
        data_registro_sistema: new Date().toISOString()
    };

    try {
        if (idFicha) {
            // ATUALIZAR (Não enviamos o user_id no update para evitar erro de permissão)
            const { error } = await supabase.from('fichas').update(dadosPaciente).eq('id', idFicha);
            if (error) throw error;
            alert("✅ Ficha atualizada!");
        } else {
            // NOVO (Adicionamos o user_id apenas no insert)
            dadosPaciente.user_id = user.id;
            const { error } = await supabase.from('fichas').insert([dadosPaciente]);
            if (error) throw error;
            alert("✅ Nova ficha cadastrada!");
        }
        window.location.href = 'dashboard.html';
    } catch (error) {
        console.error(error);
        alert("❌ Erro ao salvar: " + error.message);
    }
};

window.fazerLogout = async function () {
    await supabase.auth.signOut();
    window.location.href = 'login.html';
};