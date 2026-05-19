import{b as m,e as u,s as d}from"./auth-DYPubi1v.js";import{i as b,f,a as p}from"./formatters-ByqbfgLz.js";import{b as h,m as g,r as v,e as x,h as w}from"./layout-C1dVBDqN.js";async function i(e,r){let t=d.from(e).select("id",{count:"exact",head:!0});t=r?r(t):t;const{count:s,error:a}=await t;if(a)throw a;return s||0}function l({titulo:e,valor:r,icone:t,cor:s}){return`
    <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-sm font-medium text-slate-500 dark:text-slate-400">${e}</p>
          <p class="mt-2 text-3xl font-bold text-slate-900 dark:text-white">${r}</p>
        </div>
        <div class="rounded-lg ${s} p-3 text-white">
          ${w(t,"h-6 w-6")}
        </div>
      </div>
    </article>
  `}async function _(){const e=b(),r=f(),[t,s,a,n]=await Promise.all([i("movimentacoes",o=>o.eq("status","aberta")),i("clientes",o=>o.eq("ativo",!0)),i("movimentacoes",o=>o.gte("data_hora_entrada",e).lte("data_hora_entrada",r)),i("movimentacoes",o=>o.gte("data_hora_saida",e).lte("data_hora_saida",r))]);document.querySelector("#cards-dashboard").innerHTML=[l({titulo:"Veículos no pátio",valor:t,icone:"building-storefront",cor:"bg-primary"}),l({titulo:"Mensalistas ativos",valor:s,icone:"users",cor:"bg-emerald-600"}),l({titulo:"Entradas hoje",valor:a,icone:"plus",cor:"bg-amber-500"}),l({titulo:"Saídas hoje",valor:n,icone:"arrow-left-on-rectangle",cor:"bg-red-600"})].join("")}async function y(){const{data:e,error:r}=await d.from("movimentacoes").select("id, data_hora_entrada, status, veiculos(placa, clientes(nome), marcas(nome), modelos(nome))").order("data_hora_entrada",{ascending:!1}).limit(5);if(r)throw r;const t=document.querySelector("#movimentacoes-recentes");if(!(e!=null&&e.length)){t.innerHTML='<tr><td class="table-cell text-center text-slate-500" colspan="5">Não há movimentações recentes.</td></tr>';return}t.innerHTML=e.map(s=>{var n,o,c;const a=s.veiculos;return`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/60">
          <td class="table-cell font-semibold">${(a==null?void 0:a.placa)||"-"}</td>
          <td class="table-cell">${((n=a==null?void 0:a.marcas)==null?void 0:n.nome)||"-"} ${((o=a==null?void 0:a.modelos)==null?void 0:o.nome)||""}</td>
          <td class="table-cell">${((c=a==null?void 0:a.clientes)==null?void 0:c.nome)||"Avulso"}</td>
          <td class="table-cell">${p(s.data_hora_entrada)}</td>
          <td class="table-cell"><span class="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">${s.status}</span></td>
        </tr>
      `}).join("")}async function $(){if(!m()){await h("Supabase não configurado","Configure as variáveis de ambiente para carregar o dashboard.");return}try{const e=await u(["proprietario"]);if(!e)return;g({perfil:e,titulo:"Dashboard",subtitulo:"Resumo operacional do estacionamento"}),await Promise.all([_(),y()]),v()}catch(e){await x("Erro ao carregar dashboard",e.message)}}$();
