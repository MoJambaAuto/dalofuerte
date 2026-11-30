import cairosvg, re
src=open('build.py',encoding='utf-8').read()
def grab(name): return re.search(name+r" = '''(.*?)'''",src,re.S).group(1)
inner=lambda s: s.split('focusable="false">',1)[1].rsplit('</svg>',1)[0]
sq_inner=inner(grab('SQUIRREL')); nut_inner=inner(grab('NUT'))
isl_inner=inner(grab('ISLAND'))
isl_inner=re.sub(r'<g class="secret".*?</g></g>','',isl_inner,flags=re.S)
open('assets/favicon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#124b46"/><g transform="translate(10.4 6) scale(.36)">{nut_inner}</g></svg>')
cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" fill="#ffe5ca"/><g transform="translate(-10 -12) scale(.9)">{sq_inner}</g></svg>'.encode(),write_to='assets/apple-touch-icon.png',output_width=180,output_height=180)
og=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd8b0"/><stop offset=".6" stop-color="#ffe9cf"/><stop offset="1" stop-color="#faf6ea"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#sk)"/>
<circle cx="1105" cy="300" r="62" fill="#f0a35e"/>
<svg x="0" y="250" width="1200" height="380" viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice">{isl_inner}</svg>
<text x="618" y="175" text-anchor="end" font-family="Atkinson Hyperlegible Next" font-weight="800" font-size="150" fill="#124b46">Dalo</text>
<text x="618" y="175" text-anchor="start" font-family="Atkinson Hyperlegible Next" font-weight="800" font-size="150" fill="#102c3d">Fuerte</text>
<text x="600" y="250" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="44" fill="#102c3d">Bald auf Fuerteventura · Coming soon</text>
<g transform="translate(70 330) scale(1.25)">{sq_inner}</g>
</svg>'''
cairosvg.svg2png(bytestring=og.encode(),write_to='assets/og.png',output_width=1200,output_height=630)
