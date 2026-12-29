"""Baut die Prinzip-Seiten aus daten.py. Kopf und Fuß kommen aus Prinzip_Kapazitiv.html.
  python3 bau.py --pruefen   zeigt nur, welche Seiten von daten.py abweichen
  python3 bau.py             schreibt die Seiten und meldet neue in Startseite, Suche, Offline-Liste und README an"""
import sys,os
sys.dont_write_bytecode=True
HIER=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HIER); os.chdir(os.path.join(HIER,*['..']*4))
NUR_PRUEFEN='--pruefen' in sys.argv; anders=[]
from daten import SEITEN,W
V=open('Prinzip_Kapazitiv.html',encoding='utf-8').read()
a=V.index('            <div class="mp-buehne" data-prinzip="kapazitiv"'); b=V.index('            </article>')
kopf,fuss=V[:a],V[b:]
ANA={'ph','leitfaehigkeit','sauerstoff','truebung'}; HAUPT={'hydrostatik':'hydro','leitfaehigkeit':'leitf','sauerstoff':'o2'}
for p in SEITEN:
    I=lambda n,x:' '*n+x+'\n'
    k=kopf.replace('Wie Sonde und Behälterwand als Kondensator den Füllstand messen, mit Animation.',p['desc']).replace('Kapazitiver Füllstand',p['titel']).replace('mp_kapazitiv','mp_'+p['id'])
    o=I(12,f'<div class="mp-buehne" data-prinzip="{HAUPT.get(p["id"],p["id"])}" data-text="{p["an"]}"></div>')+I(12,f'<p class="mp-hinweis">{p["hin"]}</p>')+I(12,'<article class="mp-text">')
    o+=I(16,f'<p class="mp-kern">{p["kern"]}</p>')+I(16,f'<h2>{p["h2"]}</h2>')+I(16,f'<p>{p["intro"]}</p>')
    for i,(h,v,st,an,n) in enumerate(p['schritte'],1): o+=I(16,f'<h3>Schritt {i}: {h}</h3>')+I(16,f'<p>{v}</p>')+I(16,f'<div class="mp-buehne" data-prinzip="{st}" data-text="{an}"></div>')+I(16,f'<p>{n}</p>')
    o+=I(16,'<h2>So läuft die Messung ab</h2>')+I(16,'<ol>')+''.join(I(20,f'<li>{x}</li>') for x in p['ablauf'])+I(16,'</ol>')
    o+=I(16,'<h2>Die Formel dahinter</h2>')+I(16,f'<p class="mp-formel">{p["formel"]}</p>')+I(16,f'<p>{p["erkl"]}</p>')+I(16,f'<p><strong>Rechenbeispiel:</strong> {p["bsp"]}</p>')+I(16,'<h2>Genauer betrachtet</h2>')
    for h,x in p['genau']: o+=I(16,f'<h3>{h}</h3>')+I(16,f'<p>{x}</p>')
    o+=I(16,'<div class="mp-paar">')
    for h,l in (('Stärken',p['plus']),('Grenzen',p['minus'])): o+=I(20,'<section>')+I(24,f'<h2>{h}</h2>')+I(24,'<ul>')+''.join(I(28,f'<li>{x}</li>') for x in l)+I(24,'</ul>')+I(20,'</section>')
    o+=I(16,'</div>')+I(16,'<h2>Tipps für die Anlage</h2>')+I(16,'<ul>')+''.join(I(20,f'<li>{x}</li>') for x in p['tipps'])+I(16,'</ul>')
    o+=I(16,f'<p class="mp-hinweis" style="margin-top:24px">Quellen: <a href="{W}{p["wiki"][1]}" target="_blank" rel="noopener">{p["wiki"][0]} (Wikipedia)</a>, Endress+Hauser {p["doku"]}. Für dein Gerät gilt immer dessen Betriebsanleitung.</p>')
    alt='    <script src="messprinzip-schritte.js"></script>\n'; f=fuss.replace(alt,alt+'    <script src="messprinzip-weitere.js"></script>\n'+('    <script src="messprinzip-analyse.js"></script>\n' if p['id'] in ANA else ''))
    ziel=f'Prinzip_{p["name"]}.html'; alt_text=open(ziel,encoding='utf-8').read() if os.path.exists(ziel) else ''
    if alt_text!=k+o+f:
        anders.append(ziel)
        if not NUR_PRUEFEN: open(ziel,'w',encoding='utf-8').write(k+o+f)
print(('Weicht ab: ' if NUR_PRUEFEN else 'Geschrieben: ')+', '.join(anders) if anders else 'Alle Seiten entsprechen daten.py')
if NUR_PRUEFEN: sys.exit(1 if anders else 0)
# Neue Seiten anmelden
def ed(d,L):
    t=open(d,encoding='utf-8').read()
    for a,b in L:
        assert t.count(a)==1,(d,t.count(a),a[:80]); t=t.replace(a,a+b)
    open(d,'w',encoding='utf-8').write(t)
NEU=[p for p in SEITEN if f"'Prinzip_{p['name']}.html'" not in open('sw.js',encoding='utf-8').read()]
if NEU:
    ed('index.html',[("href: 'Prinzip_Kapazitiv.html', tags: ['Messprinzip', 'Füllstand'] },\n",''.join(f"            {{ id: 'mp_{p['id']}', title: '{p['titel']}', desc: '{p['desc']}', icon: '{p['icon']}', href: 'Prinzip_{p['name']}.html', tags: ['Messprinzip', '{p['tag']}'] }},\n" for p in NEU)),
        ("'mp_us_fuellstand', 'mp_kapazitiv'",''.join(f", 'mp_{p['id']}'" for p in NEU))])
    ed('shared.js',[("href: 'Prinzip_Kapazitiv.html', ic: 'plug' },\n",''.join(f"    {('mp_'+p['id']+':').ljust(17)}{{ title: '{p['titel']}', href: 'Prinzip_{p['name']}.html', ic: '{p['ic']}' }},\n" for p in NEU)),
        ("    mp_kapazitiv:    ['dkwerte', 'leitfaehigkeit', 'mp_gef_radar'],\n",''.join(f"    {('mp_'+p['id']+':').ljust(17)}[{p['rel']}],\n" for p in NEU)),
        ("    mp_kapazitiv: 'Liquicap Kapazität Kondensator Sonde Messprinzip Ansatz pF Dielektrikum',\n",''.join(f"    mp_{p['id']}: '{p['stich']}',\n" for p in NEU))])
    z=[l for l in open('extras.js',encoding='utf-8') if l.startswith('    mp_kapazitiv:')][0]
    ed('extras.js',[(z,''.join(z.replace('mp_kapazitiv','mp_'+p['id']) for p in NEU))])
    ed('sw.js',[("'Prinzip_Kapazitiv.html',","\n    "+' '.join(f"'Prinzip_{p['name']}.html'," for p in NEU))])
    print('Angemeldet:',', '.join(p['name'] for p in NEU),'– jetzt CACHE in sw.js hochzählen und Sollwerte in tests/prinzip_test.js ergänzen')
    ed('README.md',[("| **Kapazitiver Füllstand** | Wie Sonde und Behälterwand als Kondensator den Füllstand messen, mit Animation. |\n",''.join(f"| **{p['titel']}** | {p['desc']} |\n" for p in NEU))])
