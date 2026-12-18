"""Inventory public form endpoints and public EnerTchad mail addresses, no requests."""
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit,unquote
import json

class Inventory(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.forms=[]
        self.mail=set()
    def handle_starttag(self, tag, attributes):
        a=dict(attributes)
        if tag=='form':
            self.forms.append((a.get('id',''),a.get('name',''),(a.get('method') or 'GET').upper(),a.get('action','')))
        if tag=='a' and (a.get('href') or '').lower().startswith('mailto:'):
            for address in unquote(urlsplit(a['href']).path).split(','):
                address=address.strip().lower()
                if address.endswith('@enertchad.com'):
                    self.mail.add(address)

forms=defaultdict(set)
mailto=defaultdict(set)
count=0
for path in sorted(Path('out').rglob('*.html')):
    if '_next' in path.parts: continue
    parser=Inventory()
    parser.feed(path.read_text(encoding='utf-8'))
    rel=path.relative_to('out').as_posix()
    count+=1
    for entry in parser.forms: forms[entry].add(rel)
    for address in parser.mail: mailto[address].add(rel)
rows=[{'id':k[0],'name':k[1],'method':k[2],'action':k[3],'pages':len(v),'examples':sorted(v)[:8]} for k,v in sorted(forms.items())]
addresses=[{'address':k,'pages':len(v),'examples':sorted(v)[:8]} for k,v in sorted(mailto.items())]
result={'pageCount':count,'formTypes':rows,'publicMailLinks':addresses,'limitations':'HTML inventory does not prove recipient existence, delivery or JavaScript-generated form behavior.'}
out=Path('artifacts/communication-audit');out.mkdir(parents=True,exist_ok=True)
(out/'forms-and-mail.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False,indent=2))
