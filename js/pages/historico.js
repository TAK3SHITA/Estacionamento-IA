import '../../css/styles.css';
import { exigirPerfil } from '../core/auth.js';
import { supabase } from '../core/supabase.js';
import { formatarDataHora, formatarMoeda } from '../core/formatters.js';
import { supabaseConfigurado } from '../core/config.js';
import { erro, aviso } from '../ui/alerts.js';
import { montarLayout } from '../ui/layout.js';

const estado = {
  pagina: 1,
  tamanhoPagina: 10,
  total: 0,
  filtros: {
    placa: '',
    inicio: '',
    fim: '',
    status: '',
  },
};

function normalizarPlaca(valor) {
  return valor.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function totalPaginas() {
  return Math.max(Math.ceil(estado.total / estado.tamanhoPagina), 1);
}

function atualizarPaginacao() {
  document.querySelector('#info-historico').textContent = `Página ${estado.pagina} de ${totalPaginas()} - ${estado.total} registro(s)`;
  document.querySelector('#historico-anterior').disabled = estado.pagina <= 1;
  document.querySelector('#historico-proxima').disabled = estado.pagina >= totalPaginas();
}

function montarConsulta() {
  const select = estado.filtros.placa
    ? 'id, data_hora_entrada, data_hora_saida, valor_cobrado, status, veiculos!inner(placa, clientes(nome), marcas(nome), modelos(nome))'
    : 'id, data_hora_entrada, data_hora_saida, valor_cobrado, status, veiculos(placa, clientes(nome), marcas(nome), modelos(nome))';

  let query = supabase.from('movimentacoes').select(select, { count: 'exact' });

  if (estado.filtros.placa) {
    query = query.ilike('veiculos.placa', `%${estado.filtros.placa}%`);
  }

  if (estado.filtros.inicio) {
    query = query.gte('data_hora_entrada', `${estado.filtros.inicio}T00:00:00`);
  }

  if (estado.filtros.fim) {
    query = query.lte('data_hora_entrada', `${estado.filtros.fim}T23:59:59`);
  }

  if (estado.filtros.status) {
    query = query.eq('status', estado.filtros.status);
  }

  return query.order('data_hora_entrada', { ascending: false });
}

async function carregarHistorico() {
  const inicio = (estado.pagina - 1) * estado.tamanhoPagina;
  const fim = inicio + estado.tamanhoPagina - 1;
  const { data, count, error } = await montarConsulta().range(inicio, fim);

  if (error) throw error;

  estado.total = count || 0;
  const tbody = document.querySelector('#tabela-historico');

  if (!data?.length) {
    tbody.innerHTML = '<tr><td class="table-cell text-center text-slate-500" colspan="7">Não há movimentações para os filtros atuais.</td></tr>';
    atualizarPaginacao();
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
          <td class="table-cell">${formatarDataHora(item.data_hora_saida)}</td>
          <td class="table-cell">${formatarMoeda(item.valor_cobrado)}</td>
          <td class="table-cell"><span class="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">${item.status}</span></td>
        </tr>
      `;
    })
    .join('');

  atualizarPaginacao();
}

async function recarregar() {
  try {
    await carregarHistorico();
  } catch (error) {
    await erro('Erro ao carregar histórico', error.message);
  }
}

function lerFiltros() {
  estado.filtros = {
    placa: normalizarPlaca(document.querySelector('#filtro-placa').value),
    inicio: document.querySelector('#filtro-inicio').value,
    fim: document.querySelector('#filtro-fim').value,
    status: document.querySelector('#filtro-status').value,
  };
  estado.pagina = 1;
}

async function iniciar() {
  if (!supabaseConfigurado()) {
    await aviso('Supabase não configurado', 'Configure as variáveis de ambiente antes de consultar o histórico.');
    return;
  }

  try {
    const perfil = await exigirPerfil(['proprietario']);
    if (!perfil) return;

    montarLayout({
      perfil,
      titulo: 'Histórico',
      subtitulo: 'Consulta de movimentações abertas e encerradas',
    });

    document.querySelector('#filtros-historico')?.addEventListener('submit', (event) => {
      event.preventDefault();
      lerFiltros();
      recarregar();
    });
    document.querySelector('#limpar-filtros')?.addEventListener('click', () => {
      document.querySelector('#filtros-historico').reset();
      lerFiltros();
      recarregar();
    });
    document.querySelector('#historico-anterior')?.addEventListener('click', () => {
      estado.pagina -= 1;
      recarregar();
    });
    document.querySelector('#historico-proxima')?.addEventListener('click', () => {
      estado.pagina += 1;
      recarregar();
    });

    await carregarHistorico();
  } catch (error) {
    await erro('Erro ao iniciar histórico', error.message);
  }
}

iniciar();
