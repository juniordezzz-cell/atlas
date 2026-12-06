/* Desenha as aulas do formato novo (blocos). Texto puro entra escapado; só **negrito** vira marcação. */
const AcademyRender = {
 VISUAL:['figure','scene','interactive'],
 /* Cadeia de 4 blocos em SVG: plano B da cena 3D (sem WebGL) e versão do celular.
    quebrada=true pinta de vermelho o bloco 2 em diante e corta as ligações. */
 /* L1, rollup e sidechain em SVG: plano B da cena 3D "camadas". */
 camadasSvg(){
  const t=(x,y,txt,tam,cor,peso)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+tam+'" font-weight="'+(peso||400)+'" fill="'+cor+'">'+txt+'</text>';
  return '<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" font-family="inherit">'
   +'<rect x="20" y="190" width="600" height="54" rx="10" fill="#111c30" stroke="#60a5fa" stroke-width="2"/>'+t(320,214,'L1 · rede base',15,'#e2e8f0',700)+t(320,234,'consenso e dados finais',12,'#a9b8cf')
   +'<rect x="60" y="40" width="260" height="70" rx="10" fill="#111c30" stroke="#67e8f9" stroke-width="2"/>'+t(190,68,'Rollup',15,'#e2e8f0',700)+t(190,90,'executa muitas transações fora da L1',12,'#a9b8cf')
   +'<line x1="190" y1="110" x2="190" y2="186" stroke="#67e8f9" stroke-width="3"/><polygon points="183,178 197,178 190,190" fill="#67e8f9"/>'+t(270,152,'lote + dados ou prova',12,'#67e8f9')
   +'<rect x="400" y="40" width="200" height="70" rx="10" fill="#111c30" stroke="#a78bfa" stroke-width="2"/>'+t(500,68,'Sidechain',15,'#e2e8f0',700)+t(500,90,'consenso próprio',12,'#a9b8cf')
   +'<line x1="500" y1="110" x2="500" y2="186" stroke="#a78bfa" stroke-width="3" stroke-dasharray="6 6"/>'+t(560,152,'ponte',12,'#a78bfa')
   +'</svg>';
 },
 cadeiaSvg(quebrada){
  const hash=['3fa9','c71e','58d2','a40b'];if(quebrada)hash[1]='9b04';
  let s='<svg viewBox="0 0 640 170" xmlns="http://www.w3.org/2000/svg" font-family="inherit">';
  for(let i=0;i<4;i++){
   const x=12+i*158,r=quebrada&&i>=1,corte=quebrada&&i===2,cor=r?'#f87171':'#60a5fa';
   if(i)s+='<line x1="'+(x-28)+'" y1="85" x2="'+x+'" y2="85" stroke="'+(corte?'#f87171':'#67e8f9')+'" stroke-width="3"'+(corte?' stroke-dasharray="5 5"':'')+'/>';
   s+='<rect x="'+x+'" y="30" width="130" height="110" rx="10" fill="#111c30" stroke="'+cor+'" stroke-width="2"/>'
    +'<text x="'+(x+65)+'" y="56" text-anchor="middle" font-size="14" font-weight="700" fill="#e2e8f0">Bloco '+(i+1)+'</text>'
    +'<text x="'+(x+65)+'" y="82" text-anchor="middle" font-size="12" fill="'+(quebrada&&i===1?'#fca5a5':'#a9b8cf')+'">'+(quebrada&&i===1?'dados alterados':'dados')+'</text>'
    +'<text x="'+(x+65)+'" y="108" text-anchor="middle" font-size="12" fill="'+(corte?'#fca5a5':'#67e8f9')+'">anterior: '+(i?['','3fa9','c71e','58d2'][i]:'—')+'</text>'
    +'<text x="'+(x+65)+'" y="128" text-anchor="middle" font-size="12" fill="#a9b8cf">hash: '+hash[i]+'</text>';
  }
  return s+'</svg>';
 },
 esc(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));},
 /* **negrito** e, desde 06/12/2026, [texto](endereço): só endereços relativos
    (../, ./, #) abrem na janela inteira; https:// abre em nova aba; o resto
    (javascript: etc.) fica como texto. */
 inline(text){return this.esc(text).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(((?:\.\.?\/|#)[^)\s]*)\)/g,'<a href="$2" target="_top">$1</a>')
  .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');},
 date(iso){const m=String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+'/'+m[2]+'/'+m[1]:this.esc(iso);},
 block(b,m){
  switch(b.t){
   case 'p':return `<p>${this.inline(b.text)}</p>`;
   case 'analogy':return `<div class="aula-analogia"><strong>Pense assim</strong>${this.inline(b.text)}</div>`;
   case 'example':return `<div class="example"><strong>Exemplo com números</strong>${this.inline(b.text)}</div>`;
   case 'figure':return `<figure class="aula-figura">${String(b.svg).replace(/^\s*<svg/,'<svg role="img" aria-label="'+this.esc(b.alt||'')+'"')}<figcaption>${this.inline(b.caption||'')}</figcaption></figure>`;
   case 'data':{const s=(typeof SOURCES!=='undefined'&&SOURCES[b.source])||null;return `<p class="aula-dado">${this.inline(b.text)} ${s?`<a href="${this.esc(s[1])}" target="_blank" rel="noopener noreferrer">${this.esc(s[0])} ↗</a>`:''} <span class="aula-data">consultado em ${this.date(b.date)}</span></p>`;}
   case 'table':return `<div class="table-scroll"><table class="chart-table comparison"><caption>${this.inline(b.caption||'')}</caption><thead><tr>${b.headers.map(h=>'<th scope="col">'+this.inline(h)+'</th>').join('')}</tr></thead><tbody>${b.rows.map(r=>'<tr>'+r.map((c,i)=>i===0?'<th scope="row">'+this.inline(c)+'</th>':'<td>'+this.inline(c)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
   case 'summary':return `<p class="aula-frase"><strong>Em uma frase</strong> ${this.inline(b.text)}</p>`;
   case 'scene':return b.kind==='cadeia'?`<figure class="aula-cena" data-cena="cadeia"><div class="cena-3d" aria-hidden="true"></div><div class="cena-plano" role="img" aria-label="${this.esc(b.alt||'')}"><div class="plano-inteira">${this.cadeiaSvg(false)}</div><div class="plano-quebrada" hidden>${this.cadeiaSvg(true)}</div></div><div class="cena-controles"><button class="btn small" type="button" data-acao="alterar">Alterar o bloco 2</button><button class="btn small" type="button" data-acao="restaurar" disabled>Restaurar</button></div><p class="cena-estado" aria-live="polite">Cadeia íntegra: cada bloco guarda o hash do anterior.</p><figcaption>${this.inline(b.caption||'')}</figcaption></figure>`
    :`<figure class="aula-cena" data-cena="${this.esc(b.kind)}"><div class="cena-3d" aria-hidden="true"></div><div class="cena-plano" role="img" aria-label="${this.esc(b.alt||'')}">${b.kind==='camadas'?this.camadasSvg():''}</div><figcaption>${this.inline(b.caption||'')}</figcaption></figure>`;
   case 'interactive':if(b.kind!=='hash')return `<figure class="aula-interativo" data-interativo="${this.esc(b.kind)}" role="group" aria-label="${this.esc(b.alt||'')}">${typeof AcademyInterativos!=='undefined'&&AcademyInterativos.html[b.kind]?AcademyInterativos.html[b.kind]():''}<figcaption>${this.inline(b.caption||'')}</figcaption></figure>`;
    return `<figure class="aula-interativo" data-interativo="${this.esc(b.kind)}"><label class="interativo-rotulo">${this.inline(b.label||'Digite um texto')}<input class="hash-entrada" type="text" maxlength="200" value="${this.esc(b.value||'')}" autocomplete="off" spellcheck="false"></label><p class="interativo-sub">SHA-256 desse texto</p><output class="hash-saida" aria-live="polite">…</output><p class="hash-mudou">Troque uma letra e veja quantos caracteres do resumo mudam.</p><figcaption>${this.inline(b.caption||'')}</figcaption></figure>`;
   case 'terms':return `<p class="aula-termos"><span>Termos desta aula:</span> ${b.terms.map(t=>`<button class="btn small" type="button" data-term="${this.esc(t)}" aria-expanded="false" onclick="academy.term(this.dataset.term,this)">${this.esc(t)}</button>`).join(' ')}</p>`;
   /* links para outras aulas e ferramentas (06/12/2026, Curso 3): abrem na
      janela inteira; o endereço é relativo à página do curso. */
   case 'links':return `<ul class="aula-links">${b.items.map(([t,href,d])=>`<li><a href="${this.esc(href)}" target="_top">${this.esc(t)} →</a>${d?`<span>${this.inline(d)}</span>`:''}</li>`).join('')}</ul>`;
   /* lista com rótulo em negrito e explicação (06/12/2026, pedido do dono:
      enumeração vira tópico destacado). tom: 'bom' (verde) ou 'ruim' (vermelho). */
   case 'list':return `${b.title?`<p class="aula-lista-titulo">${this.inline(b.title)}</p>`:''}<ul class="aula-lista${b.tom?' aula-lista-'+this.esc(b.tom):''}">${b.items.map(([r,t])=>`<li><strong>${this.inline(r)}</strong>${t?' '+this.inline(t):''}</li>`).join('')}</ul>`;
   /* caixa "Base no Curso 1": o básico que o aluno afobado pulou. */
   case 'base':return `<aside class="aula-base"><span class="aula-base-olho">Base no Curso 1</span><p>${this.inline(b.text)}</p><a href="${this.esc(b.href)}" target="_top">${this.esc(b.rotulo||'Abrir a aula')} →</a></aside>`;
   default:return '';
  }
 },
 lesson(m,lesson,i){
  const key=m.id+':'+lesson.id,saved=academy.state.bookmarks.includes(key),srcs=(lesson.sources||[]).filter(k=>SOURCES[k]);
  /* Figura, cena e interativo vão juntos para a coluna da direita (palco),
     no lugar onde aparece o primeiro deles; no celular ficam no meio do texto. */
  let body='',visual='',slot=false;
  /* Aula sem figura/cena/interativo: o quadro de content/quadros.js ocupa a
     coluna da direita (02/12/2026, regra dos quadros completos: nada de
     metade da tela vazia). Com tabela:true, a tabela da aula sobe para o
     quadro, com o mini glossário embaixo. */
  const q=!lesson.blocks.some(b=>this.VISUAL.includes(b.t))&&typeof AcademyQuadros!=='undefined'&&AcademyQuadros[m.id+':'+lesson.id];
  for(const b of lesson.blocks){
   const vai=this.VISUAL.includes(b.t)||(q&&q.tabela&&b.t==='table');
   if(vai){visual+=this.block(b,m);if(!slot){body+='\u0000';slot=true;}}else body+=this.block(b,m);
  }
  if(q){visual=this.quadro(q,visual);if(!slot){body=body.replace(/(<\/p>)/,'$1\u0000');if(!body.includes('\u0000'))body='\u0000'+body;}}
  body=body.replace('\u0000',`<div class="aula-visual">${visual}</div>`);
  return `<article id="lesson-${m.id}-${this.esc(lesson.id)}" class="lesson${visual?' tem-visual':''}"><h2>${String(i+1).padStart(2,'0')}. ${this.esc(lesson.title)}</h2>${body}<div class="lesson-foot"><div class="source-inline">${srcs.map(k=>`<a href="${this.esc(SOURCES[k][1])}" target="_blank" rel="noopener noreferrer">${this.esc(SOURCES[k][0])} ↗</a>`).join('')}</div><button class="btn small" aria-pressed="${saved}" onclick="academy.bookmark('${key}',this)">${saved?'★ Salvo':'☆ Salvar'}</button></div></article>`;
 },
 /* Quadro em HTML (02/12/2026): rótulo, título, fatos (k/v) ou lista de
    checagem, caixa de destaque e mini glossário. Texto escapado; **negrito**. */
 quadro(q,tabela){
  const I=t=>this.inline(t);
  let h=`<figure class="aula-quadro"><span class="aq-rotulo">${I(q.rotulo||'Quadro')}</span><h3 class="aq-titulo">${I(q.titulo||'')}</h3>`;
  if(q.sub)h+=`<p class="aq-sub">${I(q.sub)}</p>`;
  if(tabela)h+=tabela;
  if(q.fatos)h+=`<dl class="aq-fatos">${q.fatos.map(f=>`<div><dt>${I(f[0])}</dt><dd>${I(f[1])}</dd></div>`).join('')}</dl>`;
  if(q.check)h+=`<ol class="aq-check">${q.check.map(c=>`<li>${I(c[0])}${c[1]?`<small>${I(c[1])}</small>`:''}</li>`).join('')}</ol>`;
  if(q.caixa)h+=`<p class="aq-caixa">${I(q.caixa)}</p>`;
  if(q.mini)h+=`<dl class="aq-mini"><span>O que significa</span>${q.mini.map(t=>`<div><dt>${I(t[0])}</dt><dd>${I(t[1])}</dd></div>`).join('')}</dl>`;
  return h+`<figcaption>${I(q.fonte||'Resumo do ATLAS Academy a partir desta aula')}</figcaption></figure>`;
 },
 history(m){
  const h=m.history||{intro:'',timeline:[]};
  return `<section id="historia-${m.id}" class="aula-historia"><h2 tabindex="-1">Como tudo começou</h2><p>${this.inline(h.intro||'')}</p><ol class="timeline">${(h.timeline||[]).map(t=>`<li><span class="when">${this.esc(t.when)}</span><strong class="timeline-titulo">${this.esc(t.title)}</strong><p>${this.inline(t.text)}</p></li>`).join('')}</ol></section>`;
 },
 figures(m){
  if(!AcademyContent.isNew(m))return '';
  const html=m.lessons.map(l=>l.blocks.filter(b=>b.t==='figure').map(b=>`<section class="panel aula-infografico"><h3>${this.esc(l.title)}</h3>${this.block(b,m)}</section>`).join('')).join('');
  return html?'<h2>Figuras das aulas</h2>'+html:'';
 }
};
