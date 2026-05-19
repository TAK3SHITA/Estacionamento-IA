import '../../css/styles.css';
import { supabase } from '../core/supabase.js';
import { caminhoPara, supabaseConfigurado } from '../core/config.js';
import { redirecionarPorPerfil } from '../core/auth.js';

async function iniciar() {
  if (!supabaseConfigurado()) {
    window.location.href = caminhoPara('login.html');
    return;
  }

  const { data } = await supabase.auth.getSession();
  if (data.session) {
    await redirecionarPorPerfil();
    return;
  }

  window.location.href = caminhoPara('login.html');
}

iniciar();
