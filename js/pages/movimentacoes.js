import '../../css/styles.css';
import { exigirPerfil } from '../core/auth.js';
import { supabase } from '../core/supabase.js';
import { supabaseConfigurado } from '../core/config.js';
import { confirmar, erro, sucesso, aviso } from '../ui/alerts.js';
import { montarLayout } from '../ui/layout.js';

function normalizarPlaca(valor) {
  return valor.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

async function buscarVeiculoAtivo(placa) {
  const { data, error } = await supabase
    .from('veiculos')
    .select('id, placa, ativo')
    .eq('placa', placa)
    .eq('ativo', true)
    .single();

  if (error) throw error;
  return data;
}

async function buscarMovimentacaoAberta(veiculoId) {
  const { data, error } = await supabase
    .from('movimentacoes')
    .select('id, veiculo_id, data_hora_entrada')
    .eq('veiculo_id', veiculoId)
    .eq('status', 'aberta')
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function registrarEntrada(event) {
  event.preventDefault();
  const placa = normalizarPlaca(document.querySelector('#placa-entrada').value);

  if (!placa) {
    await aviso('Placa obrigatória', 'Informe a placa do veículo para registrar a entrada.');
    return;
  }

  try {
    const veiculo = await buscarVeiculoAtivo(placa);
    const aberta = await buscarMovimentacaoAberta(veiculo.id);

    if (aberta) {
      await aviso('Entrada já aberta', 'Este veículo já possui uma movimentação aberta.');
      return;
    }

    const confirmado = await confirmar('Confirmar entrada', `Registrar entrada para a placa ${placa}?`, 'Registrar');
    if (!confirmado) return;

    const { error } = await supabase.from('movimentacoes').insert({
      veiculo_id: veiculo.id,
      data_hora_entrada: new Date().toISOString(),
      status: 'aberta',
    });

    if (error) throw error;

    document.querySelector('#form-entrada').reset();
    await sucesso('Entrada registrada', 'A movimentação foi aberta com sucesso.');
  } catch (error) {
    await erro('Erro ao registrar entrada', error.message);
  }
}

async function registrarSaida(event) {
  event.preventDefault();
  const placa = normalizarPlaca(document.querySelector('#placa-saida').value);
  const valor = Number(document.querySelector('#valor-saida').value);

  if (!placa) {
    await aviso('Placa obrigatória', 'Informe a placa do veículo para registrar a saída.');
    return;
  }

  if (Number.isNaN(valor) || valor < 0) {
    await aviso('Valor inválido', 'Informe um valor cobrado válido.');
    return;
  }

  try {
    const veiculo = await buscarVeiculoAtivo(placa);
    const aberta = await buscarMovimentacaoAberta(veiculo.id);

    if (!aberta) {
      await aviso('Sem entrada aberta', 'Este veículo não possui movimentação aberta para saída.');
      return;
    }

    const confirmado = await confirmar('Confirmar saída', `Encerrar a movimentação da placa ${placa}?`, 'Encerrar');
    if (!confirmado) return;

    const { error } = await supabase
      .from('movimentacoes')
      .update({
        data_hora_saida: new Date().toISOString(),
        valor_cobrado: valor,
        status: 'encerrada',
      })
      .eq('id', aberta.id);

    if (error) throw error;

    document.querySelector('#form-saida').reset();
    await sucesso('Saída registrada', 'A movimentação foi encerrada com sucesso.');
  } catch (error) {
    await erro('Erro ao registrar saída', error.message);
  }
}

async function iniciar() {
  if (!supabaseConfigurado()) {
    await aviso('Supabase não configurado', 'Configure as variáveis de ambiente antes de registrar movimentações.');
    return;
  }

  try {
    const perfil = await exigirPerfil(['proprietario']);
    if (!perfil) return;

    montarLayout({
      perfil,
      titulo: 'Movimentações',
      subtitulo: 'Entrada e saída de veículos',
    });

    document.querySelector('#form-entrada')?.addEventListener('submit', registrarEntrada);
    document.querySelector('#form-saida')?.addEventListener('submit', registrarSaida);
  } catch (error) {
    await erro('Erro ao carregar movimentações', error.message);
  }
}

iniciar();
