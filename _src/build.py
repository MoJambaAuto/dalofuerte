#!/usr/bin/env python3
"""Baut die statische Teaser-Website dalofuerte.de (DE/EN/ES) nach ./site"""
import os, shutil, json, html

OUT = os.path.join(os.path.dirname(__file__), 'site')
FONTS = '/home/claude/fontpkg/package/files'
REPO_FONTS = os.path.join(os.path.dirname(__file__), '..', 'fonts')
SITE = 'https://dalofuerte.de'
STAND = '30. November 2026'

# ---------------------------------------------------------------- Texte
T = {
 'de': {
  'html_lang': 'de', 'path': '/',
  'title': 'DaloFuerte – bald auf Fuerteventura',
  'desc': 'Dalo kennt Fuerteventura. Bald verrät das Inselhörnchen Busse, Wind, Lobos und Insider-Tipps – und hilft dir, Dinge kostenlos weiterzugeben.',
  'skip': 'Zum Inhalt springen',
  'kicker': 'Bald auf Fuerteventura',
  'lead': 'Dalo kennt die Insel. Bald teilt er alles mit dir.',
  'cta': 'Was versteckt Dalo?',
  'dalo_say': ['Psst! Ich hab was versteckt.', 'Scroll runter, da hab ich was versteckt!', 'Echte Hörnchen bitte nicht füttern. Ich lebe von deinen Tipps.', 'Oben auf dem Berg liegt noch was. Findest du es?'],
  'dalo_label': 'Dalo, das Inselhörnchen. Antippen, dann sagt er was.',
  'nuts_h': 'Dalo hat drei Geheimnisse versteckt.',
  'crack': 'Aufdecken',
  'counter': '{n} von {m} entdeckt',
  'nut_label': 'Geheimnis {i} aufdecken',
  'nuts': [
    ('Dein Insel-Spickzettel', 'Wie kommst du vom Flughafen mit dem Bus weg? Wie stark weht es heute an deinem Strand? Was brauchst du für einen Ausflug nach Lobos? Dalo erklärt es kurz und führt dich direkt zu den offiziellen Quellen.'),
    ('Frag die Insel', 'Du hast eine Frage, die kein Reiseführer beantwortet? Stell sie den Leuten vor Ort und teil selbst, was du weißt.'),
    ('Gib’s weiter', 'Am Ende des Urlaubs bleibt das Buch zu viel oder die Strandmuschel übrig? Gib sie kostenlos an jemanden weiter, der sie braucht. Getroffen wird sich nur an geprüften, öffentlichen Treffpunkten. Los geht es in Caleta de Fuste.'),
  ],
  'all_open': 'Alle drei entdeckt! Eins fehlt dir aber noch: Es liegt ganz oben auf der Insel.',
  'secret_label': 'Geheimversteck',
  'secret_h': 'Geheimversteck gefunden!',
  'secret_p': 'Du hast scharfe Augen. Genau solche Leute sucht Dalo: Menschen, die Fuerteventura kennen und ihr Wissen gern teilen.',
  'close': 'Schließen',
  'name_h': 'Warum Dalo?',
  'name_items': [
    ('Dalo', '„Dalo“ heißt auf Spanisch „gib es“. Genau darum geht es: Tipps, Wissen und Dinge weitergeben.'),
    ('Fuerte', '„Fuerte“ heißt „stark“. Und es steckt in Fuerteventura.'),
  ],
  'fact_h': 'Schon gewusst?',
  'fact_p': 'Die Hörnchen auf Fuerteventura stammen aus Nordafrika. 1965 kam ein Pärchen als Haustiere auf die Insel, heute leben sie fast überall. Dalo ist eins von ihnen, nur gesprächiger.',
  'fact_note': 'Echte Hörnchen bitte nicht füttern.',
  'soon_h': 'Bald bei Google Play',
  'soon_p': 'Auf Deutsch, Englisch und Spanisch.',
  'share': 'Sag’s weiter',
  'share_text': 'DaloFuerte – bald kommt Dalo, das Inselhörnchen für Fuerteventura:',
  'copied': 'Link kopiert',
  'music': 'Musik von Mo The Machine auf Spotify', 'more_apps': 'Weitere Apps von Mo', 'sf_tag': 'die App für Paare', 'imprint': 'Impressum', 'privacy': 'Datenschutz', 'privacy_path': '/datenschutz/',
  'lang_label': 'Sprache',
  'home': 'Zur Startseite',
 },
 'en': {
  'html_lang': 'en', 'path': '/en/',
  'title': 'DaloFuerte – coming soon to Fuerteventura',
  'desc': 'Dalo knows Fuerteventura. Soon the island squirrel will share buses, wind, Lobos and local tips – and help you give things away for free.',
  'skip': 'Skip to content',
  'kicker': 'Coming soon to Fuerteventura',
  'lead': 'Dalo knows the island. Soon he’ll share it all with you.',
  'cta': 'What’s Dalo hiding?',
  'dalo_say': ['Psst! I’ve hidden something.', 'Scroll down, I’ve hidden something!', 'Please don’t feed real squirrels. I live on your tips.', 'There’s something on top of the mountain. Can you find it?'],
  'dalo_label': 'Dalo, the island squirrel. Tap him and he’ll say something.',
  'nuts_h': 'Dalo has hidden three secrets.',
  'crack': 'Reveal',
  'counter': '{n} of {m} found',
  'nut_label': 'Reveal secret {i}',
  'nuts': [
    ('Your island cheat sheet', 'How do you get from the airport by bus? How windy is your beach today? What do you need for a trip to Lobos? Dalo keeps it short and takes you straight to the official sources.'),
    ('Ask the island', 'Got a question no guidebook answers? Ask the people who are there and share what you know.'),
    ('Pass it on', 'Is there a book or a beach shelter left over at the end of your holiday? Give it away for free to someone who needs it. You only meet at checked, public meeting points. It all starts in Caleta de Fuste.'),
  ],
  'all_open': 'All three found! One is still missing, though: it’s at the very top of the island.',
  'secret_label': 'Secret hideout',
  'secret_h': 'You found the secret hideout!',
  'secret_p': 'Sharp eyes. That’s exactly who Dalo is looking for: people who know Fuerteventura and love to share what they know.',
  'close': 'Close',
  'name_h': 'Why Dalo?',
  'name_items': [
    ('Dalo', '“Dalo” is Spanish for “give it”. That’s the whole idea: passing on tips, knowledge and things.'),
    ('Fuerte', '“Fuerte” means “strong”. And it’s part of Fuerteventura.'),
  ],
  'fact_h': 'Did you know?',
  'fact_p': 'The squirrels on Fuerteventura come from North Africa. In 1965 a pair was brought to the island as pets, and today they live almost everywhere. Dalo is one of them, just chattier.',
  'fact_note': 'Please don’t feed real squirrels.',
  'soon_h': 'Coming soon to Google Play',
  'soon_p': 'In English, German and Spanish.',
  'share': 'Tell a friend',
  'share_text': 'DaloFuerte – Dalo, the island squirrel for Fuerteventura, is coming soon:',
  'copied': 'Link copied',
  'music': 'Music by Mo The Machine on Spotify', 'more_apps': 'More apps by Mo', 'sf_tag': 'the app for couples', 'imprint': 'Legal notice', 'privacy': 'Privacy', 'privacy_path': '/en/privacy/',
  'lang_label': 'Language',
  'home': 'Back to home',
 },
 'es': {
  'html_lang': 'es', 'path': '/es/',
  'title': 'DaloFuerte – muy pronto en Fuerteventura',
  'desc': 'Dalo conoce Fuerteventura. Muy pronto la ardilla de la isla te contará guaguas, viento, Lobos y consejos locales, y te ayudará a regalar cosas.',
  'skip': 'Ir al contenido',
  'kicker': 'Muy pronto en Fuerteventura',
  'lead': 'Dalo conoce la isla. Muy pronto te lo contará todo.',
  'cta': '¿Qué esconde Dalo?',
  'dalo_say': ['¡Psst! He escondido algo.', '¡Baja, que he escondido algo!', 'Por favor, no des de comer a las ardillas de verdad. Yo vivo de tus consejos.', 'En lo alto de la montaña hay algo más. ¿Lo encuentras?'],
  'dalo_label': 'Dalo, la ardilla de la isla. Tócala y te dirá algo.',
  'nuts_h': 'Dalo ha escondido tres secretos.',
  'crack': 'Descubrir',
  'counter': '{n} de {m} descubiertos',
  'nut_label': 'Descubrir el secreto {i}',
  'nuts': [
    ('Tu chuleta de la isla', '¿Cómo llegas en guagua desde el aeropuerto? ¿Cuánto viento hace hoy en tu playa? ¿Qué necesitas para visitar Lobos? Dalo te lo explica en pocas palabras y te lleva directamente a las fuentes oficiales.'),
    ('Pregunta a la isla', '¿Tienes una pregunta que ninguna guía responde? Pregunta a la gente de aquí y comparte lo que sabes.'),
    ('Dalo', '¿Al final de las vacaciones te sobra un libro o una sombrilla de playa? Regálalos a alguien que los necesite. Las entregas solo se hacen en puntos de encuentro públicos y revisados. Empezamos en Caleta de Fuste.'),
  ],
  'all_open': '¡Los tres descubiertos! Pero aún te falta uno: está en lo más alto de la isla.',
  'secret_label': 'Escondite secreto',
  'secret_h': '¡Has encontrado el escondite secreto!',
  'secret_p': 'Tienes buen ojo. Justo a gente así busca Dalo: personas que conocen Fuerteventura y comparten lo que saben.',
  'close': 'Cerrar',
  'name_h': '¿Por qué Dalo?',
  'name_items': [
    ('Dalo', '“Dalo” es lo que dices cuando le pasas algo a otra persona. De eso va la app: dar consejos, compartir lo que sabes y regalar cosas.'),
    ('Fuerte', '“Fuerte” por la fuerza. Y porque está en Fuerteventura.'),
  ],
  'fact_h': '¿Sabías que…?',
  'fact_p': 'Las ardillas de Fuerteventura vienen del norte de África. En 1965 llegó una pareja a la isla como mascotas y hoy viven casi por todas partes. Dalo es una de ellas, solo que más habladora.',
  'fact_note': 'Por favor, no des de comer a las ardillas.',
  'soon_h': 'Muy pronto en Google Play',
  'soon_p': 'En español, inglés y alemán.',
  'share': 'Compártelo',
  'share_text': 'DaloFuerte – muy pronto llega Dalo, la ardilla de Fuerteventura:',
  'copied': 'Enlace copiado',
  'music': 'Música de Mo The Machine en Spotify', 'more_apps': 'Más apps de Mo', 'sf_tag': 'la app para parejas', 'imprint': 'Aviso legal', 'privacy': 'Privacidad', 'privacy_path': '/es/privacidad/',
  'lang_label': 'Idioma',
  'home': 'Volver al inicio',
 },
}
LANG_NAMES = {'de': 'Deutsch', 'en': 'English', 'es': 'Español'}

# ---------------------------------------------------------------- Grafik
SQUIRREL = '''
<svg class="dalo-svg" viewBox="0 0 220 220" aria-hidden="true" focusable="false">
 <g class="tail">
  <path d="M70 168 C 18 160, 6 98, 34 64 C 52 42, 84 46, 86 70 C 88 92, 62 96, 58 118 C 54 140, 70 152, 84 156 Z" fill="#8a6a4f"/>
  <path d="M68 160 C 30 150, 22 104, 42 76 C 56 58, 76 62, 76 76 C 76 92, 52 100, 50 122 C 48 140, 62 150, 74 152 Z" fill="#a98463"/>
  <path d="M52 80 C 46 96, 40 112, 46 130" stroke="#f3e6d3" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
 </g>
 <ellipse cx="118" cy="150" rx="44" ry="40" fill="#9b7656"/>
 <path d="M86 140 C 100 132, 130 132, 152 146" stroke="#fffdf7" stroke-width="7" fill="none" stroke-linecap="round"/>
 <path d="M90 156 C 104 148, 132 148, 150 160" stroke="#3d2b1e" stroke-width="3" fill="none" stroke-linecap="round" opacity=".45"/>
 <ellipse cx="130" cy="172" rx="22" ry="20" fill="#efe0c8"/>
 <g class="head">
  <circle cx="140" cy="100" r="34" fill="#9b7656"/>
  <ellipse cx="124" cy="70" rx="9" ry="12" fill="#8a6a4f"/>
  <ellipse cx="124" cy="72" rx="4.5" ry="7" fill="#e9b9a0"/>
  <ellipse cx="158" cy="116" rx="16" ry="12" fill="#efe0c8"/>
  <g class="eye"><circle cx="150" cy="96" r="6.5" fill="#102c3d"/><circle cx="152.5" cy="93.5" r="2.2" fill="#fff"/></g>
  <ellipse cx="150" cy="96" rx="10" ry="9.5" fill="none" stroke="#fffdf7" stroke-width="3.2"/>
  <ellipse cx="172" cy="110" rx="4.5" ry="3.5" fill="#3d2b1e"/>
  <path d="M164 120 q 5 4 10 0" stroke="#3d2b1e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
 </g>
 <g class="paws">
  <ellipse cx="146" cy="146" rx="9" ry="7" fill="#8a6a4f"/>
  <ellipse cx="164" cy="144" rx="9" ry="7" fill="#8a6a4f"/>
  <g class="held-nut"><ellipse cx="156" cy="134" rx="12" ry="14" fill="#c27a3e"/><path d="M146 126 q 10 -8 20 0" fill="#7a4520"/><path d="M156 124 v -6" stroke="#7a4520" stroke-width="3" stroke-linecap="round"/></g>
 </g>
 <ellipse cx="110" cy="192" rx="16" ry="7" fill="#8a6a4f"/><ellipse cx="146" cy="194" rx="16" ry="7" fill="#8a6a4f"/>
</svg>'''

NUT = '''<svg viewBox="0 0 120 140" aria-hidden="true" focusable="false">
 <ellipse cx="60" cy="84" rx="22" ry="30" fill="#f3e2c0"/><path d="M60 60 v48 M50 70 q10 10 0 24 M70 70 q-10 10 0 24" stroke="#d9bd8f" stroke-width="3" fill="none" stroke-linecap="round"/>
 <g class="shell-l"><path d="M60 22 C 26 24, 14 62, 18 92 C 22 118, 40 132, 60 132 Z" fill="#c27a3e"/><path d="M34 60 q 6 30 0 56" stroke="#9a5a28" stroke-width="4" fill="none" stroke-linecap="round"/></g>
 <g class="shell-r"><path d="M60 22 C 94 24, 106 62, 102 92 C 98 118, 80 132, 60 132 Z" fill="#b06a32"/><path d="M86 60 q -6 30 0 56" stroke="#8a4e22" stroke-width="4" fill="none" stroke-linecap="round"/></g>
 <path d="M28 34 C 40 14, 80 14, 92 34 C 80 30, 40 30, 28 34 Z" fill="#7a4520"/>
 <path d="M60 18 v -12" stroke="#7a4520" stroke-width="6" stroke-linecap="round"/>
</svg>'''

NUT_INNER = NUT.split('focusable="false">',1)[1].rsplit('</svg>',1)[0]

ISLAND = '''
<svg class="island" viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice" focusable="false">
 <g aria-hidden="true">
 <defs>
  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8f84"/><stop offset="1" stop-color="#124b46"/></linearGradient>
  <linearGradient id="dune" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d9a4"/><stop offset="1" stop-color="#e8c483"/></linearGradient>
 </defs>
 <path d="M0 330 L 180 210 L 300 270 L 470 120 L 640 260 L 760 200 L 900 290 L 1080 170 L 1240 260 L 1440 190 L 1440 560 L 0 560 Z" fill="#c9a57a" opacity=".55"/>
 <path d="M0 360 L 220 250 L 380 320 L 560 190 L 720 330 L 860 270 L 1020 340 L 1200 240 L 1440 330 L 1440 560 L 0 560 Z" fill="#9c7a59"/>
 <path d="M560 190 L 600 225 L 575 240 L 540 214 Z" fill="#7d5f44"/>
 <rect x="0" y="380" width="1440" height="180" fill="url(#sea)"/>
 <g class="waves" stroke="#d8eee3" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8">
  <path d="M-200 420 q 40 -14 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0"/>
  <path d="M-160 460 q 40 -14 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0" opacity=".6"/>
 </g>
 <path d="M0 500 C 300 440, 520 470, 760 500 C 1000 530, 1200 470, 1440 480 L 1440 560 L 0 560 Z" fill="url(#dune)"/>
 </g>
 <g class="secret-pos"><g class="secret" id="secret" role="button" tabindex="0" aria-label="__SECRET__"><rect x="700" y="96" width="120" height="116" fill="transparent"/><circle class="glow" cx="760" cy="164" r="44" fill="#fffdf7" opacity=".55"/><g class="sparks" stroke="#fffdf7" stroke-width="5" stroke-linecap="round"><path d="M760 104 v-14"/><path d="M714 124 l-10 -10"/><path d="M806 124 l10 -10"/><path d="M700 166 h-14"/><path d="M820 166 h14"/></g><g transform="translate(730 128) scale(.5)">__NUT__</g></g></g>
</svg>'''

WIND = '''<svg class="wind" viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
 <g stroke="#fffdf7" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85">
  <path class="w1" d="M0 80 C 120 60, 240 100, 360 80 S 560 60, 640 84"/>
  <path class="w2" d="M200 170 C 320 150, 420 190, 540 168 q 40 -8 46 -30 q 4 -18 -14 -20"/>
  <path class="w3" d="M600 60 C 720 40, 820 80, 940 60"/>
 </g></svg>'''

# ---------------------------------------------------------------- Seitengerüst
CSS = open(os.path.join(os.path.dirname(__file__), 'style.css'), encoding='utf-8').read()
JS = open(os.path.join(os.path.dirname(__file__), 'app.js'), encoding='utf-8').read()

def e(s):
    return html.escape(s, quote=True)

def head(lang, title, desc, path, alternates=True, noindex=False):
    alt = ''
    if alternates:
        for l in ('de', 'en', 'es'):
            alt += f'<link rel="alternate" hreflang="{l}" href="{SITE}{T[l]["path"]}">\n'
        alt += f'<link rel="alternate" hreflang="x-default" href="{SITE}/">\n'
    robots = '<meta name="robots" content="noindex">\n' if noindex else ''
    og_locale = {'de': 'de_DE', 'en': 'en_GB', 'es': 'es_ES'}[lang]
    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
{robots}<link rel="canonical" href="{SITE}{path}">
{alt}<meta name="theme-color" content="#124b46">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DaloFuerte">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{og_locale}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/ahn-latin-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
</head>
'''

def footer(lang):
    t = T[lang]
    langs = ' '.join(
        f'<a href="{T[l]["path"]}" hreflang="{l}" lang="{l}"' + (' aria-current="page"' if l == lang else '') + f'>{LANG_NAMES[l]}</a>'
        for l in ('de', 'en', 'es'))
    return f'''<footer class="foot">
 <nav aria-label="{e(t['lang_label'])}" class="langs">{langs}</nav>
 <p class="legal"><a href="/impressum/">{e(t['imprint'])}</a> · <a href="{t['privacy_path']}">{e(t['privacy'])}</a></p>
 <p class="legal"><a href="https://open.spotify.com/artist/18TROzXEy2jdsyHmMEInzo" target="_blank" rel="noopener">🎧 {e(t['music'])}</a></p>
 <p class="legal">{e(t['more_apps'])}: <a href="https://schmetterlingsfutter.de/" target="_blank" rel="noopener">🦋 Schmetterlingsfutter – {e(t['sf_tag'])}</a></p>
 <p class="small">© 2026 DaloFuerte · Stefan Wilhelm Münch, Alfter</p>
</footer>'''

def home(lang):
    t = T[lang]
    nuts = ''
    for i, (h, p) in enumerate(t['nuts'], 1):
        nuts += f'''
  <li class="nut-card" data-i="{i}">
   <button class="nut" type="button" aria-expanded="false" aria-controls="nut-{i}" aria-label="{e(t['nut_label'].format(i=i))}"><span class="nut-pic">{NUT}<span class="nut-num" aria-hidden="true">{i}</span></span><span class="crack" aria-hidden="true">{e(t['crack'])}</span></button>
   <div class="reveal" id="nut-{i}" hidden><h3>{e(h)}</h3><p>{e(p)}</p></div>
  </li>'''
    names = ''.join(f'<div class="name-item"><span class="word">{e(w)}</span><p>{e(p)}</p></div>' for w, p in t['name_items'])
    cfg = json.dumps({'say': t['dalo_say'], 'counter': t['counter'], 'allOpen': t['all_open'],
                      'shareText': t['share_text'], 'copied': t['copied'], 'url': SITE + t['path']}, ensure_ascii=False)
    return head(lang, t['title'], t['desc'], t['path']) + f'''<body>
<a class="skip" href="#main">{e(t['skip'])}</a>
<header class="hero">
 <div class="sky" aria-hidden="true"><div class="sun"></div></div>
 {WIND}
 {ISLAND.replace('__SECRET__', e(t['secret_label'])).replace('__NUT__', NUT_INNER)}
 <div class="hero-text">
  <p class="kicker">{e(t['kicker'])}</p>
  <h1 class="brand">Dalo<span>Fuerte</span></h1>
  <p class="lead">{e(t['lead'])}</p>
  <a class="btn" href="#entdecken">{e(t['cta'])} <span aria-hidden="true">↓</span></a>
 </div>
 <button class="dalo" type="button" id="dalo" aria-label="{e(t['dalo_label'])}">{SQUIRREL}</button>
 <p class="bubble" id="bubble" role="status" aria-live="polite">{e(t['dalo_say'][0])}</p>
</header>
<main id="main">
 <section class="nuts-sec" id="entdecken" aria-labelledby="nuts-h">
  <h2 id="nuts-h">{e(t['nuts_h'])}</h2>
  <ul class="nuts">{nuts}
  </ul>
  <p class="counter" id="counter" aria-live="polite"></p>
 </section>
 <section class="name-sec" aria-labelledby="name-h">
  <h2 id="name-h">{e(t['name_h'])}</h2>
  <div class="names">{names}</div>
 </section>
 <section class="fact-sec" aria-labelledby="fact-h">
  <div class="fact">
   <h2 id="fact-h">{e(t['fact_h'])}</h2>
   <p>{e(t['fact_p'])}</p>
   <p class="note">{e(t['fact_note'])}</p>
  </div>
 </section>
 <section class="soon-sec" aria-labelledby="soon-h">
  <h2 id="soon-h">{e(t['soon_h'])}</h2>
  <p>{e(t['soon_p'])}</p>
  <button class="btn btn-light" type="button" id="share">{e(t['share'])}</button>
  <p class="small" id="share-msg" role="status" aria-live="polite"></p>
 </section>
</main>
<dialog id="secret-dlg" aria-labelledby="secret-h">
 <div class="dlg-nut">{NUT}</div>
 <h2 id="secret-h">{e(t['secret_h'])}</h2>
 <p>{e(t['secret_p'])}</p>
 <form method="dialog"><button class="btn" type="submit">{e(t['close'])}</button></form>
</dialog>
{footer(lang)}
<script id="cfg" type="application/json">{cfg}</script>
<script src="/app.js" defer></script>
<script type="application/ld+json">{json.dumps({"@context": "https://schema.org", "@type": "WebSite", "name": "DaloFuerte", "url": SITE + t['path'], "inLanguage": t['html_lang'], "description": t['desc']}, ensure_ascii=False)}</script>
</body>
</html>
'''

def legal_page(lang, title, path, body_html, back_path):
    t = T[lang]
    return head(lang, title + ' – DaloFuerte', title + ' – DaloFuerte', path, alternates=False) + f'''<body class="legal-page">
<a class="skip" href="#main">{e(t['skip'])}</a>
<header class="legal-head"><a class="brand-small" href="{back_path}">Dalo<span>Fuerte</span></a><a class="back" href="{back_path}">← {e(t['home'])}</a></header>
<main id="main" class="prose">
{body_html}
</main>
{footer(lang)}
</body>
</html>
'''

def write(rel, content, mode='w'):
    p = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, mode, encoding='utf-8') as f:
        f.write(content)

def main():
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    write('style.css', CSS)
    write('app.js', JS)
    write('index.html', home('de'))
    write('en/index.html', home('en'))
    write('es/index.html', home('es'))
    import legal
    write('impressum/index.html', legal_page('de', 'Impressum', '/impressum/', legal.IMPRESSUM, '/'))
    write('datenschutz/index.html', legal_page('de', 'Datenschutzerklärung', '/datenschutz/', legal.PRIVACY_DE, '/'))
    write('en/privacy/index.html', legal_page('en', 'Privacy policy', '/en/privacy/', legal.PRIVACY_EN, '/en/'))
    write('es/privacidad/index.html', legal_page('es', 'Política de privacidad', '/es/privacidad/', legal.PRIVACY_ES, '/es/'))
    write('404.html', legal_page('de', 'Seite nicht gefunden', '/404.html',
          '<h1>Hier ist nur Sand.</h1><p>Diese Seite gibt es nicht. <a href="/">Zur Startseite</a> · <a href="/en/">English</a> · <a href="/es/">Español</a></p>', '/'))
    write('CNAME', 'dalofuerte.de\n')
    write('.nojekyll', '')
    write('google76853d7b22753e07.html', 'google-site-verification: google76853d7b22753e07.html')  # Search Console, nicht entfernen
    write('robots.txt', f'User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n')
    urls = ['/', '/en/', '/es/', '/impressum/', '/datenschutz/', '/en/privacy/', '/es/privacidad/']
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sm += ''.join(f' <url><loc>{SITE}{u}</loc><lastmod>2026-11-30</lastmod></url>\n' for u in urls) + '</urlset>\n'
    write('sitemap.xml', sm)
    if os.path.isdir(FONTS):
        os.makedirs(os.path.join(OUT, 'fonts'))
        for w in ('500', '700', '800'):
            shutil.copy(f'{FONTS}/atkinson-hyperlegible-next-latin-{w}-normal.woff2', f'{OUT}/fonts/ahn-latin-{w}.woff2')
            shutil.copy(f'{FONTS}/atkinson-hyperlegible-next-latin-ext-{w}-normal.woff2', f'{OUT}/fonts/ahn-latin-ext-{w}.woff2')
        shutil.copy('/home/claude/fontpkg/package/LICENSE', f'{OUT}/fonts/OFL.txt')
    else:
        shutil.copytree(REPO_FONTS, os.path.join(OUT, 'fonts'))
    for f in ('favicon.svg', 'og.png', 'apple-touch-icon.png'):
        shutil.copy(os.path.join(os.path.dirname(__file__), 'assets', f), os.path.join(OUT, f))
    print('ok', OUT)

if __name__ == '__main__':
    main()
