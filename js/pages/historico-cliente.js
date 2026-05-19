import '../../css/styles.css';
import { exigirPerfil } from '../core/auth.js';
import { supabaseConfigurado } from '../core/config.js';
import { erro, aviso } from '../ui/alerts.js';
import { montarLayout } from '../ui/layout.js';

async function iniciar() {
  if (!supabaseConfigurado()) {
    await aviso('Supabase não configurado', 'Configure as variáveis de ambiente para acessar o histórico do cliente.');
    return;
  }

  try {
    const perfil = await exigirPerfil(['cliente']);
    if (!perfil) return;

    montarLayout({
      perfil,
      titulo: 'Meu histórico',
      subtitulo: 'Movimentações vinculadas aos seus veículos',
      tipo: 'cliente',
    });
  } catch (error) {
    await erro('Erro ao carregar histórico do cliente', error.message);
  }
}

iniciar();
