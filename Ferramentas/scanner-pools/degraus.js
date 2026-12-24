/* Degrau da pool na pirâmide de ativos do dono (22/12/2026). Não muda nota nem ordem; nos
   degraus 1 a 4 o corte de volume/TVL é 0,40 (24/12/2026, passaRazao em servidor.js).
   A pool fica no degrau do lado MAIS FRACO. O ativo é reconhecido pelo contrato ou pelo id da
   CoinGecko que o coletor confere, nunca pelo símbolo, que qualquer um copia. */
(function(g){
  "use strict";
  const D=g.ScannerDegrausDados, FORA=9;
  const CORES={0:"#4fa3e3",1:"#d9a332",2:"#aebccb",3:"#bd7a49",4:"#7d92ad",5:"#c0665d",9:"#66738a"};
  const LOGO={Solana:"solana",Base:"base","BNB Chain":"bsc",Arbitrum:"arbitrum",Ethereum:"ethereum",Polygon:"polygon",
    Optimism:"optimism",Avalanche:"avalanche",HyperEVM:"hyperevm",Robinhood:"robinhood",Sui:"sui"};
  const tem=(o,k)=>k!=null && Object.prototype.hasOwnProperty.call(o,k);
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  function doToken(rede,t,categoria){
    const k=t.endereco && rede+":"+(rede==="Solana"||rede==="Sui"?t.endereco:String(t.endereco).toLowerCase());
    if(tem(D.contrato,k)) return D.contrato[k];
    if(tem(D.cg,t.cg)) return D.cg[t.cg];
    return categoria==="meme" ? 5 : FORA;   // memecoin que o coletor confirmou pelo id
  }
  function imagem(rede,t){
    if(tem(D.img,t.cg)) return D.imagens[D.img[t.cg]];
    return t.endereco && LOGO[rede] ? "https://dd.dexscreener.com/ds-data/tokens/"+LOGO[rede]+"/"+encodeURIComponent(t.endereco)+".png?size=lg" : null;
  }
  /* {n, lados:[{simbolo,img,n}]}; null quando a pool não traz os contratos (registrada à mão). */
  function daPool(p){
    const ts=(p && p.tokens)||[];
    if(ts.length!==2 || !ts.every(t=>t && (t.endereco||t.cg))) return null;
    const cats=g.ScannerServidor ? g.ScannerServidor.categoriasDaPool(p) : [];
    const lados=ts.map((t,i)=>({simbolo:t.simbolo,img:imagem(p.network,t),n:doToken(p.network,t,cats[i])}));
    return {n:Math.max(...lados.map(l=>l.n)),lados};
  }
  const curto=n=>n===0?"Dólar":n===FORA?"Sem degrau":"Degrau "+n;
  const nome=n=>D.nomes[n];
  function selo(p){
    const d=daPool(p);
    return d ? `<button type="button" class="degrau-selo" style="--dg:${CORES[d.n]}" onclick="event.stopPropagation();ScannerDegraus.abrir(${Number(p.id)})" title="${esc(nome(d.n))}. Clique para entender" aria-label="${esc(curto(d.n)+", "+nome(d.n)+". Entender o degrau de "+p.pool)}">${curto(d.n)}</button>` : "";
  }
  /* versão sem clique, para os cards do Radar Intraday */
  function chip(p){
    const d=daPool(p);
    return d ? `<span class="degrau-chip" style="--dg:${CORES[d.n]}">${curto(d.n)}${d.n>0 && d.n<FORA ? ": "+esc(nome(d.n)) : ""}</span>` : "";
  }
  let buscar=()=>null, janela;
  function abrir(id){
    const p=buscar(id), d=p && daPool(p);
    if(!d) return;
    if(!janela){
      janela=document.createElement("dialog"); janela.className="degrau-janela"; document.body.append(janela);
      janela.addEventListener("click",e=>{ if(e.target===janela || e.target.closest("[data-fechar]")) janela.close(); });
    }
    const porque=d.n===FORA ? "Um dos lados ainda não foi colocado na pirâmide. Isso não quer dizer que seja ruim: falta classificar."
      : d.lados[0].n===d.lados[1].n ? "Os dois lados estão no mesmo degrau." : "Vale o lado mais fraco do par, porque é com ele que você pode ficar se o preço cair.";
    janela.innerHTML=`<div><h3>${esc(p.pool)}</h3><p class="degrau-qual" style="--dg:${CORES[d.n]}"><b>${curto(d.n)}</b>${d.n===FORA ? "" : " "+esc(nome(d.n))}</p>
      <ul>${d.lados.map(l=>`<li><span class="degrau-ico" aria-hidden="true">${esc(String(l.simbolo).slice(0,3))}${l.img ? `<img alt="" referrerpolicy="no-referrer" onerror="this.remove()" src="${esc(l.img)}">` : ""}</span><b>${esc(l.simbolo)}</b><span style="--dg:${CORES[l.n]}" class="degrau-chip">${curto(l.n)}</span></li>`).join("")}</ul>
      <p>${porque}</p><p>O degrau não muda a nota nem a ordem da lista. Do 1 ao 4, a pool entra no Scanner com volume/TVL a partir de 0,40; as outras precisam passar de 0,50.</p><button type="button" data-fechar>Fechar</button></div>`;
    janela.showModal();
  }
  function filtrar(lista,valor){
    return valor==="" ? lista : lista.filter(p=>{ const d=daPool(p); return d && d.n===Number(valor); });
  }
  /* opções do filtro, com quantas pools há em cada degrau */
  function opcoes(sel,lista){
    const atual=sel.value, c={};
    lista.forEach(p=>{ const d=daPool(p); if(d) c[d.n]=(c[d.n]||0)+1; });
    sel.replaceChildren(new Option("Todo degrau",""),...[1,2,3,4,5,0,FORA].map(n=>new Option((n>0 && n<FORA ? n+". " : "")+nome(n)+" ("+(c[n]||0)+")",n)));
    sel.value=atual;
  }
  g.ScannerDegraus={doToken,daPool,selo,chip,abrir,filtrar,opcoes,curto,nome,ligar:f=>{ buscar=f; }};
})(typeof self!=="undefined"?self:globalThis);
