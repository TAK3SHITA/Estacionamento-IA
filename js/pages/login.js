import '../../css/styles.css';
import { login, redirecionarPorPerfil } from '../core/auth.js';
import { supabaseConfigurado } from '../core/config.js';
import { erro, aviso } from '../ui/alerts.js';
import { aplicarTemaSalvo } from '../ui/layout.js';
import { renderHeroicons } from '../ui/icons.js';

aplicarTemaSalvo();
renderHeroicons();

if (!supabaseConfigurado()) {
  aviso('Supabase não configurado', 'Crie o arquivo .env com VITE_SUPABASE_URL e VITE_SUPABASE_KEY antes de autenticar.');
}

document.querySelector('#form-login')?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const form = event.currentTarget;
  const email = form.email.value.trim();
  const senha = form.senha.value;

  if (!email || !senha) {
    await aviso('Campos obrigatórios', 'Informe o e-mail e a senha para entrar.');
    return;
  }

  try {
    const botao = form.querySelector('button[type="submit"]');
    botao.disabled = true;

    const { error } = await login(email, senha);
    if (error) throw error;

    await redirecionarPorPerfil();
  } catch (error) {
    await erro('Falha no login', error.message);
  } finally {
    form.querySelector('button[type="submit"]').disabled = false;
  }
});
