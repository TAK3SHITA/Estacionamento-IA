export function formatarDataHora(valor) {
  if (!valor) return '-';
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(valor));
}

export function formatarMoeda(valor) {
  if (valor === null || valor === undefined || valor === '') return '-';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(valor));
}

export function inicioDoDia(data = new Date()) {
  const valor = new Date(data);
  valor.setHours(0, 0, 0, 0);
  return valor.toISOString();
}

export function fimDoDia(data = new Date()) {
  const valor = new Date(data);
  valor.setHours(23, 59, 59, 999);
  return valor.toISOString();
}

export function textoVeiculo(veiculo) {
  if (!veiculo) return 'Veículo não encontrado';
  const marca = veiculo.marcas?.nome || 'Marca não informada';
  const modelo = veiculo.modelos?.nome || 'Modelo não informado';
  return `${veiculo.placa} - ${marca} ${modelo}`;
}
