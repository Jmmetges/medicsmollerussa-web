#!/usr/bin/env python3
"""Bloc de ressenyes de Google (nota, nombre de ressenyes i enllaços) a partir de dades/ressenyes.json.
Es col·loca a les pàgines amb <!--ressenyes--> ... <!--/ressenyes--> i al distintiu de la portada.
Ús: python3 tools/ressenyes.py"""
import glob, json, os, re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d = json.load(open('dades/ressenyes.json', encoding='utf-8'))
nota, total, pid = d['nota'], d['total'], d['place_id']
VEURE = f'https://www.google.com/maps/place/?q=place_id:{pid}'
ESCRIURE = f'https://search.google.com/local/writereview?placeid={pid}'
STAR = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z"/></svg>'
estrelles = '<span class="stars" aria-hidden="true">' + STAR * 5 + '</span>'

def num(es):
    return (f'{nota:.1f}').replace('.', ',')

def bloc(es):
    t = dict(h='Lo que dicen los pacientes' if es else 'Què en diuen els pacients',
             p=('Nos valoran con un ' if es else 'Ens valoren amb un ') + num(es) + (' sobre 5 en Google. ¡Gracias por la confianza!' if es else ' sobre 5 a Google. Gràcies per la confiança!'),
             n=f'{total} ' + ('reseñas en Google' if es else 'ressenyes a Google'),
             v='Lee las reseñas' if es else 'Llegeix les ressenyes',
             e='Deja tu reseña' if es else 'Deixa la teva ressenya',
             a=(f'Valoración {num(es)} sobre 5 en Google' if es else f'Valoració {num(es)} sobre 5 a Google'))
    return (f'<!--ressenyes--><section class="band rvs"><div class="wrap rvw">'
            f'<div class="rvbig" role="img" aria-label="{t["a"]}"><b>{num(es)}</b>{estrelles}<span>{t["n"]}</span></div>'
            f'<div><h2>{t["h"]}</h2><p>{t["p"]}</p><div class="cta">'
            f'<a class="btn" href="{ESCRIURE}" target="_blank" rel="noopener">{t["e"]}</a>'
            f'<a class="btn alt" href="{VEURE}" target="_blank" rel="noopener">{t["v"]}</a></div></div>'
            f'</div></section><!--/ressenyes-->')

def badge(es):
    lab = f'{num(es)} · {total} ' + ('reseñas en Google' if es else 'ressenyes a Google')
    return (f'<!--rvbadge--><a class="rvbadge" href="{VEURE}" target="_blank" rel="noopener">{estrelles}<span>{lab}</span></a><!--/rvbadge-->')

canvis = 0
for f in glob.glob('**/*.html', recursive=True):
    if f.startswith(('area/', 'tools/')): continue
    s = open(f, encoding='utf-8').read(); o = s; es = f.startswith('es/')
    s = re.sub(r'<!--ressenyes-->.*?<!--/ressenyes-->', lambda m: bloc(es), s, flags=re.S)
    s = re.sub(r'<!--rvbadge-->.*?<!--/rvbadge-->', lambda m: badge(es), s, flags=re.S)
    if s != o: open(f, 'w', encoding='utf-8').write(s); canvis += 1
print(f'{canvis} fitxers actualitzats')
