import { supabase } from './supabase.js';
import { caminhoPara } from './config.js';

export async function login(email, senha) {
  return supabase.auth.signInWithPassword({ email, password: senha });
}

export async function logout() {
  await supabase.auth.signOut();
  window.location.href = caminhoPara('login.html');
}

export async function getUsuarioAtual() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;

  return data.user;
}

export async function getPerfilAtual() {
  const usuario = await getUsuarioAtual();
  if (!usuario) return null;

  const { data, error } = await supabase
    .from('perfis')
    .select('id, user_id, nome, email, tipo_usuario')
    .eq('user_id', usuario.id)
    .single();

  if (error) throw error;
  return data;
}

export async function verificarAutenticacao() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;

  if (!data.session) {
    window.location.href = caminhoPara('login.html');
    return null;
  }

  return data.session;
}

export async function redirecionarPorPerfil() {
  const perfil = await getPerfilAtual();

  if (perfil?.tipo_usuario === 'cliente') {
    window.location.href = caminhoPara('cliente/dashboard-cliente.html');
    return;
  }

  window.location.href = caminhoPara('pages/dashboard.html');
}

export async function exigirPerfil(permitidos = []) {
  await verificarAutenticacao();
  const perfil = await getPerfilAtual();

  if (permitidos.length && !permitidos.includes(perfil?.tipo_usuario)) {
    await redirecionarPorPerfil();
    return null;
  }

  return perfil;
}
