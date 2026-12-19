#!/usr/bin/env python3
"""Build a local, synthetic, read-only operations report. No live integrations."""
import argparse
from datetime import datetime, timezone, timedelta
from html import escape
import json
from pathlib import Path
import re

METRICS = {
    "revision": ("Révision publique", "OVH / version", 1, "revision"),
    "availability": ("Disponibilité des parcours", "HTTP / QA publique", 1, "ratio"),
    "build": ("Compilation & export", "GitHub Actions", 24, "result"),
    "integrity": ("Intégrité & SEO", "GitHub Actions", 24, "result"),
    "security": ("Contrôles de sécurité", "GitHub Actions", 24, "result"),
    "qa": ("Recette publique", "GitHub Actions", 24, "ratio"),
    "performance": ("Lighthouse mobile", "Laboratoire CI", 72, "score"),
    "tls": ("Certificat TLS", "Audit TLS", 24, "days"),
    "dns": ("DNS / SPF / DKIM / DMARC", "Audit DNS", 72, "result"),
    "mail": ("Réception réelle", "Preuve de boîte", 168, "result"),
}
REVISION_BOUND = {"build", "integrity", "security", "qa", "performance", "availability"}
LABELS = {"ok":"Conforme","warning":"À surveiller","failure":"Incident","unknown":"Non vérifié","stale":"Preuve périmée"}
SHA = re.compile(r"^[0-9a-f]{40}$")
CSS = """
*{box-sizing:border-box} :root{color-scheme:light;--bg:#f0f4ef;--surface:#fbfdf8;--ink:#172c28;--muted:#42635c;--edge:#cad9ca;--hero:#0e302e;--gold:#b18a37;--ok:#075d43;--warn:#815801;--bad:#a41d36;--unknown:#52655f}
@media(prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#091e1b;--surface:#13332f;--ink:#f4f6ed;--muted:#bbd0c9;--edge:#31554d;--hero:#102e29;--gold:#e5c77c;--ok:#8be6af;--warn:#ffd67b;--bad:#ffb1ba;--unknown:#bbd0c9}}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,sans-serif} main{max-width:1280px;margin:auto;padding:24px clamp(16px,3vw,46px) 52px} h1,h2,h3,p{margin:0} h1{font:clamp(30px,4vw,52px)/1.12 Georgia,serif} h2{font-size:22px;margin:28px 0 12px} .header{background:var(--hero);color:#f8f8ed;border:1px solid #395b4f;border-radius:20px;padding:clamp(20px,4vw,42px)} .brand{letter-spacing:.13em;font-size:12px;font-weight:750;color:#e5c77c;margin-bottom:12px} .header p{margin-top:14px;max-width:68ch;color:#e0ebe4}.time{font-size:14px;overflow-wrap:anywhere}.summary,.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,232px),1fr));margin-top:16px}.summary article,.metric,.notice{border:1px solid var(--edge);background:var(--surface);padding:18px;border-radius:14px;min-width:0}.summary strong{font-size:32px;display:block;line-height:1.15}.muted,.source{color:var(--muted);font-size:14px}.value{font-size:20px;font-weight:700;margin:9px 0;overflow-wrap:anywhere}.status{font-size:13px;display:inline-block;line-height:1.4;border:1px solid currentColor;border-radius:30px;padding:3px 10px;font-weight:700}.ok{color:var(--ok)} .warning,.stale{color:var(--warn)} .failure{color:var(--bad)} .unknown{color:var(--unknown)} .metric h3{font-size:15px;margin-bottom:9px}.metric p{margin-top:8px}.source{overflow-wrap:anywhere}.notice{margin-top:12px}.notice ul{padding-left:20px;margin:8px 0 0}.notice li{margin:4px 0;overflow-wrap:anywhere} footer{margin-top:24px;border-top:1px solid var(--edge);padding-top:16px;color:var(--muted);font-size:14px} code{overflow-wrap:anywhere} @media(min-width:1040px){.summary{grid-template-columns:repeat(5,minmax(0,1fr))}} @media(max-width:520px){.summary{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.summary article{padding:12px}.summary article:last-child{grid-column:1/-1}} @media(max-width:340px){.summary{grid-template-columns:1fr}} @media print{body{background:#fff;color:#111}.metric,.notice,.summary article{break-inside:avoid}}
"""

def utc(value):
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ", value):
        raise ValueError("timestamp UTC requis")
    return datetime.strptime(value,"%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)

def validate(data):
    if not isinstance(data,dict) or set(data)!={"mode","as_of","expected_revision","observations"} or data["mode"]!="synthetic":
        raise ValueError("seul le mode synthétique et ses champs autorisés sont acceptés")
    now=utc(data["as_of"])
    if not isinstance(data["expected_revision"],str) or not SHA.fullmatch(data["expected_revision"]):
        raise ValueError("révision attendue : SHA complet requis")
    obs=data["observations"]
    if not isinstance(obs,dict) or set(obs)-METRICS.keys():
        raise ValueError("indicateur inconnu")
    for key, rec in obs.items():
        expected={"at","value"} | ({"revision"} if key in REVISION_BOUND else set())
        if not isinstance(rec,dict) or set(rec)!=expected or utc(rec["at"])>now:
            raise ValueError(f"{key}: champs non autorisés ou observation future")
        if key in REVISION_BOUND and (not isinstance(rec["revision"],str) or not SHA.fullmatch(rec["revision"])):
            raise ValueError(f"{key}: SHA de preuve invalide")
        val=rec["value"]; kind=METRICS[key][3]
        valid=(isinstance(val,str) and SHA.fullmatch(val)) if kind=="revision" else (
            val in ("pass","fail") and isinstance(val,str)) if kind=="result" else (
            type(val) is int and 0<=val<=100) if kind=="score" else (
            type(val) is int and -3650<=val<=3650) if kind=="days" else (
            isinstance(val,dict) and set(val)=={"passed","total"} and type(val["passed"]) is int and type(val["total"]) is int and 0<=val["passed"]<=val["total"]<=100000 and val["total"]>0)
        if not valid: raise ValueError(f"{key}: valeur invalide")
    return now

def evaluate(data):
    now=validate(data); rows=[]
    for key,(label,source,hours,kind) in METRICS.items():
        rec=data["observations"].get(key)
        row=dict(id=key,label=label,source=source,status="unknown",value="Aucune preuve",at="—",detail="Preuve attendue ; aucune conformité présumée.")
        if rec:
            val=rec["value"]; row["at"]=rec["at"]
            row["value"]=val[:12] if kind=="revision" else ("Réussi" if val=="pass" else "Échec") if kind=="result" else f"{val}/100" if kind=="score" else f"{val} jours" if kind=="days" else f"{val['passed']}/{val['total']}"
            if now-utc(rec["at"])>timedelta(hours=hours):
                row.update(status="stale",detail=f"Preuve âgée de plus de {hours} h ; recontrôle requis.")
            elif key in REVISION_BOUND and rec["revision"]!=data["expected_revision"]:
                row.update(status="warning",detail="Preuve d'une autre révision ; ne valide pas le candidat.")
            elif kind=="revision":
                same=val==data["expected_revision"];row.update(status="ok" if same else "failure",detail="Correspond à la révision attendue." if same else "Révision publique différente.")
            elif kind=="result":
                row.update(status="ok" if val=="pass" else "failure",detail="Résultat de la preuve simulée." if key!="mail" else "Réception simulée ; aucun envoi effectué.")
            elif kind=="ratio":
                row.update(status="ok" if val["passed"]==val["total"] else "failure",detail="Tous les scénarios réussis." if val["passed"]==val["total"] else "Au moins un scénario en échec.")
            elif kind=="score":
                row.update(status="ok" if val>=90 else "warning",detail="Seuil de laboratoire proposé : 90/100 ; pas une mesure terrain.")
            else:
                row.update(status="failure" if val<=0 else "warning" if val<30 else "ok",detail="Alerte proposée sous 30 jours ; incident à expiration.")
        rows.append(row)
    alert=[r for r in rows if r["status"]!="ok"]
    return {"as_of":data["as_of"],"expected_revision":data["expected_revision"],"rows":rows,"alerts":alert}

def render(report):
    def e(v): return escape(str(v),quote=True)
    rows=report["rows"]; alerts=report["alerts"]
    counts={s:sum(r["status"]==s for r in rows) for s in LABELS}
    cards="".join(f'<article class="metric" data-metric="{r["id"]}"><h3>{e(r["label"])}</h3><span class="status {r["status"]}">{LABELS[r["status"]]}</span><p class="value">{e(r["value"])}</p><p>{e(r["detail"])}</p><p class="source">{e(r["source"])} · {e(r["at"])}</p></article>' for r in rows)
    issues="".join(f'<li><strong class="{r["status"]}">{e(r["label"])} — {LABELS[r["status"]]}</strong> : {e(r["detail"])}</li>' for r in alerts) or '<li>Aucune alerte dans cet échantillon simulé.</li>'
    summary="".join(f'<article><strong class="{s}">{counts[s]}</strong><span>{LABELS[s]}</span></article>' for s in LABELS)
    return f'<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>EnerTchad — Digital Control Center, démonstration</title><style>{CSS}</style></head><body><main><header class="header"><p class="brand">ENERTCHAD · SUPERVISION NUMÉRIQUE</p><h1>Digital Control Center</h1><p>Démonstration interne avec données fictives. Rapport en lecture seule ; aucune surveillance live, aucun accès réel et aucun envoi.</p><p class="time">Instant simulé : {e(report["as_of"])} · Révision attendue : <code>{e(report["expected_revision"][:12])}</code></p></header><section aria-label="Résumé des états" class="summary">{summary}</section><h2>Alertes à examiner</h2><section class="notice" aria-label="Alertes simulées"><ul>{issues}</ul></section><h2>Indicateurs et preuves</h2><section class="grid" aria-label="Indicateurs">{cards}</section><h2>Limites opérationnelles</h2><section class="notice"><p>Galyam : aucune activation opérationnelle. Messagerie : le succès technique d’un formulaire ne prouve pas sa réception. Les preuves sont synthétiques et ne doivent pas guider un déploiement réel.</p></section><footer>Prototype généré localement — ni portail authentifié, ni système de supervision actif. Accès, sources réelles, rétention, règles d’alerte et responsables à valider.</footer></main></body></html>'

def main():
    ap=argparse.ArgumentParser();ap.add_argument("fixture",type=Path);ap.add_argument("--out",type=Path,required=True);a=ap.parse_args()
    data=json.loads(a.fixture.read_text(encoding="utf-8"));report=evaluate(data)
    a.out.mkdir(parents=True,exist_ok=True)
    (a.out/"report.html").write_text(render(report),encoding="utf-8")
    (a.out/"summary.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
if __name__=="__main__": main()
