# -*- coding: utf-8 -*-
"""Nettoyage des branches déjà fusionnées (31 décembre 2026, audit du dépôt demandé par le DG).

Une branche n'est supprimée que si TOUTES ces conditions sont réunies :
  1. elle n'est ni main ni une branche protégée ;
  2. son nom ne commence par aucun préfixe conservé (sauvegardes, OVH, QA, branches en cours) ;
  3. elle porte au moins une pull request FUSIONNÉE et aucune pull request OUVERTE ;
  4. son dernier commit est exactement celui de la PR fusionnée (aucun commit ajouté après la fusion).
Les branches sans PR et celles dont la PR a été fermée sans fusion ne sont jamais touchées.

Par défaut, le script ne supprime rien et liste ce qu'il supprimerait (--apply pour supprimer).
Une branche supprimée peut être restaurée depuis sa pull request (bouton « Restore branch »).

Usage : GITHUB_TOKEN=... GITHUB_REPOSITORY=owner/repo python3 scripts/ops/clean_merged_branches.py [--apply] [--max N]
"""
import json
import os
import sys
import urllib.parse
import urllib.request

KEEP_PREFIXES = (
    "main", "backup/", "ovh-", "ovh/", "migration/", "qa/", "qa-", "bot/",
    "gh-pages", "release/", "hotfix/",
)

API = "https://api.github.com"


def call(method, path, token, params=None):
    url = API + path
    if params:
        url += "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, method=method)
    req.add_header("Accept", "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    if token:
        req.add_header("Authorization", "Bearer " + token)
    with urllib.request.urlopen(req, timeout=60) as r:
        body = r.read()
        return json.loads(body) if body else None


def paged(path, token, params=None):
    params = dict(params or {}, per_page=100)
    page = 1
    while True:
        params["page"] = page
        items = call("GET", path, token, params)
        if not items:
            return
        yield from items
        if len(items) < 100:
            return
        page += 1


def main():
    apply = "--apply" in sys.argv
    limit = 800
    if "--max" in sys.argv:
        limit = int(sys.argv[sys.argv.index("--max") + 1])
    repo = os.environ.get("GITHUB_REPOSITORY", "bmlemad/EnerTchad")
    token = os.environ.get("GITHUB_TOKEN", "")

    branches = list(paged(f"/repos/{repo}/branches", token))
    prs = list(paged(f"/repos/{repo}/pulls", token, {"state": "all"}))

    by_head = {}
    for p in prs:
        head = p.get("head") or {}
        if (head.get("repo") or {}).get("full_name") != repo:
            continue
        by_head.setdefault(head["ref"], []).append(p)

    to_delete, kept = [], {"protégée": 0, "préfixe conservé": 0, "sans PR": 0,
                           "PR ouverte": 0, "PR fermée sans fusion": 0, "commits après fusion": 0}
    for b in branches:
        name, sha = b["name"], b["commit"]["sha"]
        if b.get("protected"):
            kept["protégée"] += 1
            continue
        if name == "main" or name.startswith(KEEP_PREFIXES):
            kept["préfixe conservé"] += 1
            continue
        ps = by_head.get(name)
        if not ps:
            kept["sans PR"] += 1
            continue
        if any(p["state"] == "open" for p in ps):
            kept["PR ouverte"] += 1
            continue
        merged = [p for p in ps if p.get("merged_at")]
        if not merged:
            kept["PR fermée sans fusion"] += 1
            continue
        if not any(p["head"]["sha"] == sha for p in merged):
            kept["commits après fusion"] += 1
            continue
        to_delete.append((name, max(p["number"] for p in merged)))

    print(f"{len(branches)} branches ; {len(to_delete)} à supprimer ; conservées : {kept}")
    batch = to_delete[:limit]
    for name, num in batch:
        if apply:
            call("DELETE", f"/repos/{repo}/git/refs/heads/" + urllib.parse.quote(name, safe=""), token)
            print(f"supprimée : {name} (PR #{num})")
        else:
            print(f"à supprimer : {name} (PR #{num})")
    if not apply:
        print("Aucune suppression (relancer avec --apply).")
    elif len(to_delete) > limit:
        print(f"{len(to_delete) - limit} restantes : relancer le workflow.")


if __name__ == "__main__":
    main()
