// Observação pública. Preferências e cruzamento com o Hold ficam no navegador.
const ler=k=>{try{return JSON.parse(localStorage.getItem(k))||{};}catch{return {};}};
const conta=()=>{
  const u=globalThis.AtlasAuth?.current?.();
  return u?.uid||u?.email||'local';
};
const chave=()=> 'atlas.intraday.alertas.'+conta();
export const opcoes=()=>({ativo:true,tokens:'',enderecos:[],...ler(chave())});
export function salvarOpcoes(x){
  localStorage.setItem(chave(),JSON.stringify({...opcoes(),...x}));
  window.dispatchEvent(new Event('atlas:giro'));
}
export function interesses(){
  const h=ler('atlas.hold.state.v2'), ids=new Set((h.carteira||[]).filter(p=>p.quantidade>0).map(p=>p.ativo_id));
  return new Set([...opcoes().tokens.split(/[,\s]+/),...(h.ativos||[]).filter(a=>ids.has(a.id)).map(a=>a.ticker)]
    .filter(Boolean).map(s=>s.toUpperCase()));
}
export function visiveis(g,agora=Date.now(),favoritos=interesses()){
  if(!g?.t||g.atrasado||agora-g.t>35*60000||g.t>agora+60000)return [];
  const fixas=new Set(opcoes().enderecos);
  const b=ler('estudo_pools_liquidez_tokens'),dec=ler('estudo_pools_liquidez_decisoes_v1');
  return (g.lista||[]).filter(m=>{
    if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(m.addr)||!['Raydium','Orca'].includes(m.dex))return false;
    if(dec['Solana:'+m.addr]==='rejeitada'||dec['gecko:solana:'+m.addr]==='rejeitada')return false;
    if(m.par.split('/').some(s=>b.bloqueados?.includes(s)))return false;
    if(b.bloqueadosEnd?.some(x=>x.rede==='Solana'&&m.mints.split('/').includes(x.endereco)))return false;
    return m.tvl>=10000&&m.tvl<100000&&m.h24>=50000&&m.h24/m.tvl>=2&&m.idade>0&&m.t-m.idade>=7*86400000&&Math.abs(agora-m.t)<35*60000;
  }).map(m=>({...m,fixa:fixas.has(m.addr),preferida:fixas.has(m.addr)||m.par.split('/').some(s=>favoritos.has(s))}))
    .sort((a,b)=>b.fixa-a.fixa||b.preferida-a.preferida||b.nota-a.nota||b.h24-a.h24);
}
export function cuidado(m){
  const ponte=m.mints.split('/').includes('ondohH8Vssxiqcy5u6Efi4AYN17KZrzQtv2a91dnrgW');
  return [...m.riscos,ponte?'ONDO via ponte, lastro não verificado':'Contratos sem validação de segurança'].join(' · ');
}
const resumo=m=>m.par+' · '+m.dex+' · TVL US$ '+Math.round(m.tvl).toLocaleString('pt-BR')+' · '+(m.h24/m.tvl).toFixed(2).replace('.',',')+'× em 24 h';
export function alertas(g,agora=Date.now()){
  if(!opcoes().ativo)return [];
  return visiveis(g,agora).filter(m=>m.preferida||m.salto||m.fluxo < -10||(!m.riscos.length&&m.nota>=55))
    .slice(0,3).map(m=>{
      const evento=m.fluxo < -10?'Queda de TVL':m.salto?'Volume acelerou':'Alto giro';
      return {idGiro:[conta(),m.addr,evento,Math.floor(agora/86400000)].join(':'),
        module:'defi',level:'info',texto:'Oráculo · '+evento+' · '+resumo(m),
        detalhe:'Solana · Baixa liquidez · '+cuidado(m),quando:new Date(m.t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),
        href:'Ferramentas/scanner-pools/index.html?giro='+m.addr};
    });
}
let api,pendente;
export async function carregar(){
  if(pendente)return pendente;
  pendente=(async()=>{
    if(!window.AtlasHttp)await import('../../../core/http.js');
    if(!window.AtlasDados)await import('../../../core/atlas-dados.js');
    if(!window.ATLAS_SUPABASE)await import('../../../core/atlas-supabase-config.js');
    const cfg=window.ATLAS_SUPABASE;
    api??=AtlasDados.criar({http:{getJSON:(url,op)=>AtlasHttp.getJSON(url,{...op,ttl:30000,headers:{apikey:cfg.publishableKey}})}});
    const rows=await api.pedir('intraday',cfg.url+'/rest/v1/radar_intraday?select=giro:corpo->giro&chave=eq.painel',{ttl:30000});
    if(!rows[0]?.giro)throw Error('Aguardando coleta');
    return rows[0].giro;
  })();
  try{return await pendente;}finally{pendente=null;}
}
export function acompanhar(publicar){
  let ultima,quando=0;
  const atualizar=async()=>{
    if(document.hidden)return;
    if(!opcoes().ativo){publicar([]);return;}
    if(Date.now()-quando>=120000){
      quando=Date.now();
      try{ultima=await carregar();}catch{/* expira pelo horário da última leitura */}
    }
    publicar(alertas(ultima));
  };
  window.addEventListener('atlas:giro',atualizar);
  document.addEventListener('visibilitychange',atualizar);
  window.addEventListener('storage',e=>{if(e.key===chave())atualizar();});
  setInterval(atualizar,120000);
  atualizar();
}
export function consultar(q,g,c){
  const s=q.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
  const amplo=/\b(ALTO GIRO|BAIXA LIQUIDEZ|POOLS MENORES|TODA A BASE)\b/.test(s);
  const sol=/\b(SOLANA|RAYDIUM|ORCA)\b/.test(s);
  const pequenas=visiveis(g);
  const comuns=c.pools.filter(p=>c.trilho(p)!=='oculta'&&!p.arquivada&&!p.migrada)
    .map(p=>({par:p.pool,dex:p.platform,tvl:p.tvl,h24:p.vol24h,rede:p.network,pendente:c.trilho(p)==='caca'}));
  const palavras=new Set(s.match(/[A-Z0-9$_]+/g)||[]);
  const filtro=s.match(/\b(?:POOLS?|LIQUIDEZ|GIRO|BASE)\s+(?:D[EAO]\s+|PARA\s+)?([A-Z0-9$_]{2,18})(?:\/([A-Z0-9$_]{2,18}))?/);
  const generico=/^(NO|EM|COM|POR|DE|DA|NA[S]?|SOLANA|RAYDIUM|ORCA|ETHEREUM|MENORES|ALTO|BAIXA|HOJE|PARA|QUE|TODA|TODAS|AGORA|MAIS|DISPONIVEIS|LIQUIDEZ|MAIOR|GIRO|DO|INTRADAY)$/;
  const candidatos=[...pequenas,...comuns];
  const tokens=[...new Set(candidatos.flatMap(m=>m.par.toUpperCase().split('/')).filter(x=>palavras.has(x)&&!['A','DE','EM','NA','DO','AS','DA','E','NO','COM','PARA','O','OS','POOL','POOLS','ORCA'].includes(x)))];
  if(filtro&&!generico.test(filtro[1])){
    for(const x of filtro.slice(1))if(x&&!tokens.includes(x))tokens.push(x);
  }
  if(!amplo&&!sol&&!tokens.some(x=>pequenas.some(m=>m.par.split('/').includes(x))))return '';
  const selecionadas=candidatos.filter(m=>
    (!sol||(m.rede||'Solana')==='Solana')&&
    (!s.includes('RAYDIUM')||m.dex==='Raydium')&&(!s.includes('ORCA')||m.dex==='Orca')&&
    (!s.includes('ETHEREUM')||m.rede==='Ethereum')&&
    (!/ALTO GIRO|BAIXA LIQUIDEZ|POOLS MENORES/.test(s)||!m.rede)&&
    tokens.every(x=>m.par.toUpperCase().split('/').includes(x)));
  const ordem=selecionadas.slice(0,8);
  const comum=selecionadas.find(m=>m.rede);
  if(comum&&!ordem.some(m=>m.rede))ordem[7]=comum;
  const aviso=!g?.t||g.atrasado||Date.now()-g.t>2100000?'Alto giro indisponível ou desatualizado.':g.falhas?.length?'Cobertura parcial de alto giro.':'Alto giro em Solana às '+new Date(g.t).toLocaleTimeString('pt-BR')+'.';
  return [aviso,selecionadas.length+' resultado(s) entre '+candidatos.length+' pools consultadas. Observação sem aprovação de segurança.',
    ...ordem.map(m=>resumo(m)+' · '+(m.rede?m.rede+(m.pendente?' · pendente':''):'Solana · '+cuidado(m)+' · '+m.addr))].join('\n');
}
