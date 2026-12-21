"""Persiste apenas o mercado e as posições virtuais do radar público."""
import json
import os
from pathlib import Path
import subprocess
import time

import psycopg
from psycopg.types.json import Jsonb

base = Path(__file__).parent
with psycopg.connect(os.environ["SUPABASE_DB_URL"], autocommit=True, prepare_threshold=None) as db:
    if os.getenv("INSTALAR") == "true":
        db.execute((base / "instalar.sql").read_text(encoding="utf8"))
    linha = db.execute("select corpo from radar_intraday.dados where chave='painel'").fetchone()
    anterior = linha[0] if linha else {}
    if time.time()*1000 - anterior.get("t", 0) < 300000:
        print("Rodada recente.")
        raise SystemExit
    proc = subprocess.run(["node", base / "coleta.mjs"], input=json.dumps(anterior),
                          text=True, stdout=subprocess.PIPE, check=True, timeout=260,
                          env={"PATH": os.environ["PATH"]})
    novo = json.loads(proc.stdout)
    with db.transaction():
        db.execute("""insert into radar_intraday.dados values ('painel',%s)
                      on conflict (chave) do update set corpo=excluded.corpo""", (Jsonb(novo),))
        # Uma série compacta por endereço. Retenção suficiente para o prazo de sete dias.
        db.execute("""
          insert into radar_intraday.dados as d
          select m->>'key',jsonb_build_array(jsonb_build_object(
            't',m->'t','p',m->'p','usd',m->'usd','h1',m->'h1','fee',m->'fee',
            'tvl',m->'tvl','base',m->'base','key',m->'key','v3',m->'v3'))
          from jsonb_array_elements(%s) m
          on conflict (chave) do update set corpo=(
            select jsonb_agg(v order by (v->>'t')::bigint)
            from jsonb_array_elements(d.corpo || excluded.corpo) v
            where (v->>'t')::bigint >= %s)
        """, (Jsonb(novo["mercado"]), novo["t"] - 10*86400000))
        db.execute("""delete from radar_intraday.dados where chave <> 'painel'
                   and (corpo->-1->>'t')::bigint < %s""", (novo["t"] - 10*86400000,))
    print("Leituras:", len(novo["mercado"]), "Abertas:",
          sum(s["status"] == "aberta" for s in novo["agentes"]))

