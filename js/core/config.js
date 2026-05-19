export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
export const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;

export function supabaseConfigurado() {
  return Boolean(
    supabaseUrl &&
      supabaseKey &&
      !supabaseUrl.includes('seu-projeto') &&
      !supabaseKey.includes('sua-chave')
  );
}

export function caminhoRaiz() {
  const pathname = window.location.pathname;
  if (pathname.includes('/pages/') || pathname.includes('/cliente/')) {
    return '../';
  }

  return './';
}

export function caminhoPara(destino) {
  return `${caminhoRaiz()}${destino}`;
}
