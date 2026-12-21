# Estudo de 21/12/2026: quando sair de uma pool. Lê uma CÓPIA do banco do Laboratório de Agentes:
#   py -3 docs/estudos/saida-de-pool.py caminho/da/copia/laboratorio.db
# Resultado e limites em docs/radar-intraday.md.
import sqlite3,sys,math,random,collections as C
from bisect import bisect_left
c=sqlite3.connect(sys.argv[1]); q=lambda s:c.execute(s).fetchall()
FORTE={'SOL','WETH','ETH','CBBTC','WBTC','XBTC','CBETH','MSETH','JITOSOL','MSOL','CBXRP','HYPE','CBHYPE','AAVE'}
STABLE={'USDC','USDT','EURC','USDE','USDS','CASH','HYUSD','MSUSD','XSGD','EUROP'}
ACAO={'NVDA','ANTHROPIC','TTWO','SPCX','OPENAI','META','TSLA','AMZN','PAXG'}
def classe(s):
    if not s: return None
    u=s.upper()
    if u in STABLE: return None
    if u in FORTE: return 'forte'
    if u in ACAO or (len(s)>2 and s[-1] in 'xc' and s[:-1].isupper()) : return 'acao'
    return 'fraco'
V={}
for pid,h,p in q('select pool_id,hora,c from velas order by pool_id,hora'): V.setdefault(pid,[]).append((h,p))
res=C.defaultdict(list)
regras={'prazo':{}, 'sai baixo na hora':{'b':1},'sai baixo 6h':{'b':6},'perda 3%':{'s':.03},'perda 5%':{'s':.05},'perda 8%':{'s':.08},'sai cima na hora':{'c':1},'cima na hora + perda 5%':{'c':1,'s':.05}, 'cima na hora + baixo na hora':{'c':1,'b':1}}
for pid,sym,fee,tvl,vol in q('select pool_id,ativo_simbolo,taxa_pct,tvl,vol_24h from pools'):
    k=classe(sym); v=V.get(pid)
    if not k or not v or not tvl: continue
    fee=(fee or .3)/100; ts=[t for t,_ in v]; ganho=min(fee*(vol or 0)/tvl,.02)/24; custo=fee+.002
    t0=ts[0]
    while t0+72*3600<=ts[-1]:
        i=bisect_left(ts,t0); 
        for hor,fx in ((24,.05),(72,.10)):
            j=bisect_left(ts,ts[i]+hor*3600+1)
            tr=v[i:j]
            if len(tr)<hor*.7: continue
            p0=tr[0][1]; a,b=math.sqrt(1-fx),math.sqrt(1+fx); L=1/(2-a-1/b)
            est={r:None for r in regras}; fees=0; baixo=cima=0; ant=tr[0][0]
            for n,(t,p) in enumerate(tr):
                x=p/p0; z=min(b,max(a,math.sqrt(x))); tok=L*(1/z-1/b)*x; val=tok+L*(z-a)
                dt=(t-ant)/3600; ant=t
                if a*a<=x<=b*b: fees+=ganho*min(dt,3); baixo=cima=0
                elif x<a*a: baixo+=1; cima=0
                else: cima+=1; baixo=0
                r=val+fees-1-custo/2-tok*custo
                for nome,g in regras.items():
                    if est[nome] is None and (('b' in g and baixo>=g['b']) or ('c' in g and cima>=g['c']) or ('s' in g and r<=-g['s'])): est[nome]=r
            for nome in regras: res[k,hor,nome].append((pid,t0//(7*86400),r if est[nome] is None else est[nome],min(t/p0*0+tr[-1][1]/p0,9)))
        t0+=12*3600
random.seed(1)
for k in ('fraco','acao','forte'):
  for hor in (24,72):
    base=res[k,hor,'prazo']; n=len(base); 
    print(f'\n{k} {hor}h casos={n} pools={len({x[0] for x in base})} semanas={len({x[1] for x in base})}')
    gr=C.defaultdict(list)
    for i,x in enumerate(base): gr[x[1]].append(i)
    ch=list(gr)
    for nome in regras:
        r=[x[2] for x in res[k,hor,nome]]; o=sorted(r); d=[a-b[2] for a,b in zip(r,base)]
        s={w:(sum(d[i] for i in g),len(g)) for w,g in gr.items()}; bs=[]
        for _ in range(1000):
            z=[s[random.choice(ch)] for _ in ch]; bs.append(sum(a for a,_ in z)/sum(b for _,b in z))
        bs.sort()
        print(f'{nome:30s} media {100*sum(r)/n:6.2f}%  pior5% {100*sum(o[:max(1,n//20)])/max(1,n//20):7.2f}%  <-10%: {100*sum(x<-.1 for x in r)/n:5.1f}%  lucro {100*sum(x>0 for x in r)/n:4.0f}%  dif {100*sum(d)/n:+.2f} [{100*bs[25]:+.2f},{100*bs[974]:+.2f}] semanas melhor {sum(a>0 for a,_ in s.values())}/{len(s)}')
print(sorted({classe(r[0])+':'+r[0] for r in q('select ativo_simbolo from pools') if classe(r[0])}))
