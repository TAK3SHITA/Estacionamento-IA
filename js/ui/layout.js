import { logout } from '../core/auth.js';
import { caminhoPara } from '../core/config.js';
import { heroicon, renderHeroicons } from './icons.js';

const menuProprietario = [
  { texto: 'Dashboard', href: 'pages/dashboard.html', icone: 'chart-bar' },
  { texto: 'Movimentações', href: 'pages/movimentacoes.html', icone: 'truck-front' },
  { texto: 'Pátio', href: 'pages/patio.html', icone: 'building-storefront' },
  { texto: 'Histórico', href: 'pages/historico.html', icone: 'document-text' },
];

const menuCliente = [
  { texto: 'Meu painel', href: 'cliente/dashboard-cliente.html', icone: 'home' },
  { texto: 'Meu histórico', href: 'cliente/historico-cliente.html', icone: 'document-text' },
];

export function aplicarTemaSalvo() {
  const tema = localStorage.getItem('tema') || 'light';
  document.documentElement.classList.toggle('dark', tema === 'dark');
}

export function alternarTema() {
  const escuro = !document.documentElement.classList.contains('dark');
  document.documentElement.classList.toggle('dark', escuro);
  localStorage.setItem('tema', escuro ? 'dark' : 'light');
}

export function montarLayout({ perfil, titulo, subtitulo, tipo = 'proprietario' }) {
  aplicarTemaSalvo();

  const app = document.querySelector('#app');
  const conteudo = document.querySelector('#page-content')?.innerHTML || '';
  const menu = tipo === 'cliente' ? menuCliente : menuProprietario;

  app.innerHTML = `
    <div class="min-h-screen lg:flex">
      <aside id="sidebar" class="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:block">
        <div class="flex h-16 items-center gap-3 border-b border-slate-200 px-5 dark:border-slate-800">
          <img src="${caminhoPara('assets/logo.png')}" alt="Logo do sistema" class="h-9 w-9 rounded-lg object-contain" />
          <div>
            <p class="text-sm font-bold text-slate-900 dark:text-white">Estacionamento</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">Controle didático</p>
          </div>
        </div>
        <nav class="space-y-1 px-3 py-4">
          ${menu
            .map(
              (item) => `
                <a class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800" href="${caminhoPara(item.href)}">
                  ${heroicon(item.icone, 'h-5 w-5 text-primary')}
                  <span>${item.texto}</span>
                </a>
              `
            )
            .join('')}
        </nav>
      </aside>

      <div class="min-w-0 flex-1 lg:pl-64">
        <header class="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
          <div class="flex items-center gap-3">
            <button id="menu-mobile" class="btn-secondary px-3 lg:hidden" type="button" aria-label="Abrir menu">
              ${heroicon('bars-3')}
            </button>
            <div>
              <h1 class="text-lg font-bold text-slate-900 dark:text-white">${titulo}</h1>
              <p class="text-sm text-slate-500 dark:text-slate-400">${subtitulo}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button id="alternar-tema" class="btn-secondary px-3" type="button" aria-label="Alternar tema">
              ${heroicon('moon')}
            </button>
            <div class="hidden text-right sm:block">
              <p class="text-sm font-semibold text-slate-900 dark:text-white">${perfil?.nome || 'Usuário'}</p>
              <p class="text-xs capitalize text-slate-500 dark:text-slate-400">${perfil?.tipo_usuario || 'perfil'}</p>
            </div>
            <button id="sair" class="btn-danger px-3" type="button">
              ${heroicon('arrow-left-on-rectangle')}
              <span class="hidden sm:inline">Sair</span>
            </button>
          </div>
        </header>

        <main class="p-4 sm:p-6">
          ${conteudo}
        </main>
      </div>
    </div>
  `;

  document.querySelector('#sair')?.addEventListener('click', logout);
  document.querySelector('#alternar-tema')?.addEventListener('click', alternarTema);
  document.querySelector('#menu-mobile')?.addEventListener('click', () => {
    document.querySelector('#sidebar')?.classList.toggle('hidden');
  });
  renderHeroicons();
}
