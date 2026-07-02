import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// ⚠️ COLOQUE SUAS CREDENCIAIS DO SUPABASE AQUI ⚠️
const supabaseUrl = 'https://uksdnrvamzcounovcgjj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVrc2RucnZhbXpjb3Vub3ZjZ2pqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5MzIzNjgsImV4cCI6MjA5ODUwODM2OH0.iqQtMSVqTTBEgcb2KK6boslkMdG1xoWvUbMvBsNJ3wQ';

const supabase = createClient(supabaseUrl, supabaseKey);

function mostrarMensagem(id, texto) {
    const el = document.getElementById(id);
    el.textContent = texto;
    el.style.display = 'block';
    setTimeout(() => el.style.display = 'none', 5000);
}

// 🟢 FUNÇÃO DE LOGIN E VERIFICAÇÃO DE PRIMEIRO ACESSO
window.fazerLogin = async function() {
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;

    if(!email || !senha) return mostrarMensagem('msg-erro', 'Preencha e-mail e senha!');

    // Tenta fazer o login com a senha atual (temporária ou não)
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: senha,
    });

    if (error) {
        mostrarMensagem('msg-erro', 'Erro: E-mail ou senha incorretos.');
        console.error(error);
        return;
    } 

    // ✅ LOGIN BEM SUCEDIDO: Verifica se é o primeiro acesso
    const usuario = data.user;
    const metadados = usuario.user_metadata || {};

    if (!metadados.senha_alterada) {
        // Se a senha nunca foi alterada, força a tela de troca de senha
        document.getElementById('form-login').style.display = 'none';
        document.getElementById('form-trocar-senha').style.display = 'block';
    } else {
        // Usuário antigo, já alterou a senha. Pode entrar direto!
        window.location.href = 'dashboard.html';
    }
}

// 🔵 FUNÇÃO PARA ATUALIZAR A SENHA NO PRIMEIRO ACESSO
window.salvarNovaSenha = async function() {
    const novaSenha = document.getElementById('nova-senha').value;
    const confirmaSenha = document.getElementById('confirma-senha').value;

    if (novaSenha.length < 6) {
        return mostrarMensagem('msg-erro', 'A senha deve ter pelo menos 6 caracteres.');
    }

    if (novaSenha !== confirmaSenha) {
        return mostrarMensagem('msg-erro', 'As senhas não coincidem. Digite novamente.');
    }

    // Pede ao Supabase para atualizar a senha do usuário logado E salvar no metadado que ele já fez a alteração
    const { data, error } = await supabase.auth.updateUser({
        password: novaSenha,
        data: { senha_alterada: true } // Grava a flag de segurança
    });

    if (error) {
        mostrarMensagem('msg-erro', 'Erro ao atualizar senha: ' + error.message);
    } else {
        // Senha alterada com sucesso, libera o acesso para a ficha!
        mostrarMensagem('msg-sucesso', 'Senha atualizada com sucesso! Redirecionando...');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    }
}