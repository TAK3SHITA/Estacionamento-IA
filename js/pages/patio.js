import '../../css/styles.css';
import { exigirPerfil } from '../core/auth.js';
import { supabase } from '../core/supabase.js';
import { formatarDataHora } from '../core/formatters.js';
import { supabaseConfigurado } from '../core/config.js';
import { erro, aviso } from '../ui/alerts.js';
import { montarLayout } from '../ui/layout.js';

const estado = {
  pagina: 1,
  tamanhoPagina: 10,
  total: 0,
};

function totalPaginas() {
  return Math.max(Math.ceil(estado.total / estado.tamanhoPagina), 1);
}

function atualizarPaginacao() {
  document.querySelector('#info-patio').textContent = `Página ${estado.pagina} de ${totalPaginas()} - ${estado.total} registro(s)`;
  document.querySelector('#patio-anterior').disabled = estado.pagina <= 1;
  document.querySelector('#patio-proxima').disabled = estado.pagina >= totalPaginas();
}

async function carregarPatio() {
  const inicio = (estado.pagina - 1) * estado.tamanhoPagina;
  const fim = inicio + estado.tamanhoPagina - 1;

  const { data, count, error } = await supabase
    .from('movimentacoes')
    .select('id, data_hora_entrada, veiculos(placa, tipo_cliente, clientes(nome), marcas(nome), modelos(nome))', { count: 'exact' })
    .eq('status', 'aberta')
    .order('data_hora_entrada', { ascending: true })
    .range(inicio, fim);

  if (error) throw error;

  estado.total = count || 0;
  const tbody = document.querySelector('#tabela-patio');

  if (!data?.length) {
    tbody.innerHTML = '<tr><td class="table-cell text-center text-slate-500" colspan="6">Não há veículos no pátio para esta página.</td></tr>';
    atualizarPaginacao();
    return;
  }

  tbody.innerHTML = data
    .map((item) => {
      const veiculo = item.veiculos;
      return `
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
          <td class="table-cell font-semibold">${veiculo?.placa || '-'}</td>
          <td class="table-cell">${veiculo?.marcas?.nome || '-'}</td>
          <td class="table-cell">${veiculo?.modelos?.nome || '-'}</td>
          <td class="table-cell">${veiculo?.clientes?.nome || 'Avulso'}</td>
          <td class="table-cell capitalize">${veiculo?.tipo_cliente || '-'}</td>
          <td class="table-cell">${formatarDataHora(item.data_hora_entrada)}</td>
        </tr>
      `;
    })
    .join('');

  atualizarPaginacao();
}

async function recarregar() {
  try {
    await carregarPatio();
  } catch (error) {
    await erro('Erro ao carregar pátio', error.message);
  }
}

async function iniciar() {
  if (!supabaseConfigurado()) {
    await aviso('Supabase não configurado', 'Configure as variáveis de ambiente antes de consultar o pátio.');
    return;
  }

  try {
    const perfil = await exigirPerfil(['proprietario']);
    if (!perfil) return;

    montarLayout({
      perfil,
      titulo: 'Pátio',
      subtitulo: 'Veículos com movimentação aberta',
    });

    document.querySelector('#atualizar-patio')?.addEventListener('click', recarregar);
    document.querySelector('#patio-anterior')?.addEventListener('click', () => {
      estado.pagina -= 1;
      recarregar();
    });
    document.querySelector('#patio-proxima')?.addEventListener('click', () => {
      estado.pagina += 1;
      recarregar();
    });

    await carregarPatio();
  } catch (error) {
    await erro('Erro ao iniciar pátio', error.message);
  }
}

iniciar();
