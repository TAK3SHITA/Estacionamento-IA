import Swal from 'sweetalert2';

export const toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2800,
  timerProgressBar: true,
});

export function erro(titulo, mensagem) {
  return Swal.fire({
    icon: 'error',
    title: titulo,
    text: mensagem || 'Não foi possível concluir a operação.',
    confirmButtonColor: '#a855f7',
  });
}

export function sucesso(titulo, mensagem) {
  return Swal.fire({
    icon: 'success',
    title: titulo,
    text: mensagem,
    confirmButtonColor: '#a855f7',
  });
}

export function aviso(titulo, mensagem) {
  return Swal.fire({
    icon: 'warning',
    title: titulo,
    text: mensagem,
    confirmButtonColor: '#a855f7',
  });
}

export async function confirmar(titulo, mensagem, textoConfirmacao = 'Confirmar') {
  const resultado = await Swal.fire({
    icon: 'question',
    title: titulo,
    text: mensagem,
    showCancelButton: true,
    confirmButtonText: textoConfirmacao,
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#a855f7',
    cancelButtonColor: '#64748B',
  });

  return resultado.isConfirmed;
}
