import '../../css/styles.css';
import { exigirPerfil } from '../core/auth.js';
import { supabase } from '../core/supabase.js';
import { fimDoDia, formatarDataHora, inicioDoDia } from '../core/formatters.js';
import { supabaseConfigurado } from '../core/config.js';
import { erro, aviso } from '../ui/alerts.js';
import { heroicon, renderHeroicons } from '../ui/icons.js';
import { montarLayout } from '../ui/layout.js';

async function contar(tabela, montarConsulta) {
  let query = supabase.from(tabela).select('id', { count: 'exact', head: true });
  query = montarConsulta ? montarConsulta(query) : query;
  const { count, error } = await query;
  if (error) throw error;
  return count || 0;
}

function card({ titulo, valor, icone, cor }) {
  return `
    <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-sm font-medium text-slate-500 dark:text-slate-400">${titulo}</p>
          <p class="mt-2 text-3xl font-bold text-slate-900 dark:text-white">${valor}</p>
        </div>
        <div class="rounded-lg ${cor} p-3 text-white">
          ${heroicon(icone, 'h-6 w-6')}
        </div>
      </div>
    </article>
  `;
}

async function carregarResumo() {
  const hojeInicio = inicioDoDia();
  const hojeFim = fimDoDia();
  const [patio, mensalistas, entradasHoje, saidasHoje] = await Promise.all([
    contar('movimentacoes', (query) => query.eq('status', 'aberta')),
    contar('clientes', (query) => query.eq('ativo', true)),
    contar('movimentacoes', (query) => query.gte('data_hora_entrada', hojeInicio).lte('data_hora_entrada', hojeFim)),
    contar('movimentacoes', (query) => query.gte('data_hora_saida', hojeInicio).lte('data_hora_saida', hojeFim)),
  ]);

  document.querySelector('#cards-dashboard').innerHTML = [
    card({ titulo: 'Veículos no pátio', valor: patio, icone: 'building-storefront', cor: 'bg-primary' }),
    card({ titulo: 'Mensalistas ativos', valor: mensalistas, icone: 'users', cor: 'bg-emerald-600' }),
    card({ titulo: 'Entradas hoje', valor: entradasHoje, icone: 'plus', cor: 'bg-amber-500' }),
    card({ titulo: 'Saídas hoje', valor: saidasHoje, icone: 'arrow-left-on-rectangle', cor: 'bg-red-600' }),
  ].join('');
}

async function carregarRecentes() {
  const { data, error } = await supabase
    .from('movimentacoes')
    .select('id, data_hora_entrada, status, veiculos(placa, clientes(nome), marcas(nome), modelos(nome))')
    .order('data_hora_entrada', { ascending: false })
    .limit(5);

  if (error) throw error;

  const tbody = document.querySelector('#movimentacoes-recentes');
  if (!data?.length) {
    tbody.innerHTML = '<tr><td class="table-cell text-center text-slate-500" colspan="5">Não há movimentações recentes.</td></tr>';
    return;
  }

  tbody.innerHTML = data
    .map((item) => {
      const veiculo = item.veiculos;
      return `
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
          <td class="table-cell font-semibold">${veiculo?.placa || '-'}</td>
          <td class="table-cell">${veiculo?.marcas?.nome || '-'} ${veiculo?.modelos?.nome || ''}</td>
          <td class="table-cell">${veiculo?.clientes?.nome || 'Avulso'}</td>
          <td class="table-cell">${formatarDataHora(item.data_hora_entrada)}</td>
          <td class="table-cell"><span class="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">${item.status}</span></td>
        </tr>
      `;
    })
    .join('');
}

async function iniciar() {
  if (!supabaseConfigurado()) {
    await aviso('Supabase não configurado', 'Configure as variáveis de ambiente para carregar o dashboard.');
    return;
  }

  try {
    const perfil = await exigirPerfil(['proprietario']);
    if (!perfil) return;

    montarLayout({
      perfil,
      titulo: 'Dashboard',
      subtitulo: 'Resumo operacional do estacionamento',
    });

    await Promise.all([carregarResumo(), carregarRecentes()]);
    renderHeroicons();
  } catch (error) {
    await erro('Erro ao carregar dashboard', error.message);
  }
}

iniciar();
