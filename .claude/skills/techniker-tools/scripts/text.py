"""Reiner Text von Prinzip-Seiten zum Gegenlesen: python3 text.py Radar Druck"""
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),*['..']*4))
import re,html,sys
for n in sys.argv[1:]:
    t=open(f'Prinzip_{n}.html',encoding='utf-8').read(); t=t[t.index('<body'):]
    t=re.sub(r'(?s)<(script|style|svg).*?</\1>','',t); t=html.unescape(re.sub(r'<(sub|sup|b|i|em|strong|a|span)\b[^>]*>|</(sub|sup|b|i|em|strong|a|span)>','',t)); t=re.sub(r'<[^>]+>','\n',t)
    L=[re.sub(r'\s+',' ',l).strip() for l in t.split('\n')]
    print('#####',n); print('\n'.join(l for l in L if len(l)>45))
