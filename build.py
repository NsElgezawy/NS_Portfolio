from pathlib import Path
from html import escape
import json


# Build static routes in the same folder as index.html for GitHub Pages.
root = Path(__file__).resolve().parent
def write(name, text):
    (root/name).write_text(text, encoding='utf8')

def read(name):
    return (root/name).read_text(encoding='utf8')

base = 'https://nselgezawy.github.io/NS_Portfolio/'
resume = 'assets/Anas%27%20Resume.pdf'
projects = json.loads(read('projects.json'))
featured = ['claimgraph','pcb','qalam']
routes = ['index.html']
def page(name,title,category,body):
    routes.append(name)
    write(name, f'''<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} · Anas El-Gezawy</title>
<link rel="icon" href="assets/optimized/favicon-64.png">
<link rel="canonical" href="{base}{name}">
<script src="theme.js"></script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Press+Start+2P&family=Merriweather:wght@400;700;900&display=swap">
<link rel="stylesheet" href="tailwind.css"><link rel="stylesheet" href="style.css">
<script defer src="translations.js"></script><script defer src="tools.js"></script>
<body class="reader"><main>
<header><a href="index.html">Anas El-Gezawy</a><button data-palette>Ctrl + K</button><button id="theme-toggle" aria-label="Toggle theme"></button><button id="language">عربي</button></header>
<p class="eyebrow">{category}</p><h1>{escape(title)}</h1>
{body}
<footer><a href="index.html#projects">Projects</a><a href="index.html#blog">Technical Blog</a><button data-share>Copy link</button></footer>
</main></body></html>''')

cards, highlights, posts = [], [], []
for slug in featured + [k for k in projects if k not in featured]:
    item = projects[slug]
    title = item['title']
    href = f'project-{slug}.html'
    tags = item['tags']
    status = item['status']
    steps = item['flow'].split(' / ')
    diagram = ''.join(f'<span>{escape(step)}</span>' for step in steps)
    paragraphs = [
        f'<p class="text-sm text-muted mb-3"><span class="font-semibold text-heading">{escape(label)}</span> {escape(value)}</p>'
        for label,value in item['details'].items()
    ]
    details = ''.join(paragraphs)
    if slug in featured:
        highlights.append(f'<a class="entry" href="{href}"><strong>{escape(title)}</strong>{paragraphs[0]}</a>')
    sources = ''
    if item.get('repo'):
        sources += f'<a href="{escape(item["repo"])}" target="_blank" rel="noopener">Repository</a>'
    gallery = ''
    if item.get('site'):
        sources += f'<a href="{escape(item["site"])}" target="_blank" rel="noopener">Website</a>'
        gallery = '<video class="demo" controls playsinline preload="none" poster="https://qalam-pen.pages.dev/img/poster.jpg" src="https://qalam-pen.pages.dev/qalam-video.mp4"></video>'
    for url, caption in item.get('gallery', []):
        gallery += f'<a class="evidence" href="{escape(url)}" target="_blank" rel="noopener"><img loading="lazy" src="{escape(url)}" alt="{escape(caption)}"><span>{escape(caption)} ↗</span></a>'
    video = item.get('video')
    thumb = 'class="thumb-only project-thumb-fallback"'
    media = ''
    if item.get('image'):
        thumb = 'class="thumb-only"'
        media = f'<img loading="lazy" src="{item["image"]}" alt="{escape(item["alt"])}">'
    if video:
        thumb = f'class="video-thumb" data-youtube-id="{video}" role="button" tabindex="0" aria-label="Play project demo video"'
        media += '<span class="play-button">▶</span>'
        sources += f'<a href="https://youtu.be/{video}" target="_blank" rel="noopener">Watch on YouTube</a>'
    chart = ''
    for label,value in item.get('chart',{}).items():
        scale = item.get('scale',1 if value<1 else 100)
        unit = {1:'',100:'%'}.get(scale,f'/{scale}')
        chart += f'<div>{escape(label)} · {value}{unit}<i style="width:{100*value/scale:.2f}%"></i></div>'
    preview = f'<div class="plot">{chart}</div>' if chart else diagram
    frames = [url for url,_ in item.get('gallery',[])]
    if video:
        frames = [f'https://i.ytimg.com/vi/{video}/{i}.jpg' for i in (1,2,3)]
        gallery = f'<a class="evidence" href="https://youtu.be/{video}" target="_blank" rel="noopener"><img loading="lazy" src="{item["image"]}" alt="{escape(item["alt"])}"><span>Watch on YouTube</span></a>' + gallery
    if frames:
        media += f'<div class="frames" data-frames="{escape("|".join(frames))}" aria-hidden="true"></div>'
    badge = 'complete' if status=='Complete' else 'progress'
    pills = ''.join(f'<span class="tag-pill">{escape(t)}</span>' for t in tags)
    flag = 'data-featured' if slug in featured else ''
    cards.append(f'''<div class="project-card fade-in" id="{slug}" {flag} data-category="{item["category"]}" data-status="{status}" data-year="{item['year']}" data-tech="{escape('|'.join(tags))}">
<div {thumb}>
{media}
<span class="status-badge status-{badge} status-badge-float"><span class="status-dot"></span>{status}</span>
<div class="preview" aria-hidden="true">{preview}</div>
</div>
<div class="p-6">
<h3 class="text-xl font-bold mb-2">{escape(title)}</h3>
{details}
<div class="flex flex-wrap mb-4">{pills}</div>
<div class="case-links"><a class="case" href="{href}">Case study</a>{sources}</div>
</div>
</div>''')
    note = escape(item['note'])
    page(href,title,'Case study',f'''
<div class="tokens"><b>{status}</b> {item["year"]} · {" · ".join(tags)}</div>
<div class="flow" dir="ltr">{diagram}</div>
{details}
<h2>Design notes</h2><p>{note}</p>
{gallery}
<div class="references">{sources}<a href="index.html#contact">Contact</a></div>''')
    if 'article' in item:
        heading,*paragraphs = item['article']
        article = f'note-{slug}.html'
        number = int(item['discussion'])
        comments = f"""<section class="discussion">
<h2>Public comments</h2>
<a href="https://github.com/NsElgezawy/NS_Portfolio/discussions/{number}" target="_blank" rel="noopener">Join the discussion on GitHub</a>
<div data-discussion="{number}"></div></section>"""
        page(article,heading,'Technical Blog',''.join(f'<p>{escape(p)}</p>' for p in paragraphs)+f'<a class="entry" href="{href}">{escape(title)}</a><a href="index.html?feedback={slug}#contact">Send private feedback</a>'+comments)
        posts.append(f'<a class="entry" href="{article}"><small>{escape(title)}</small><strong>{escape(heading)}</strong></a>')

page('recruiter.html','Anas Mohamed El-Gezawy','Recruiter Mode',f'''
<p>NLP &amp; Computer Vision Engineer</p><p>Alexandria, Egypt · Menoufia University · 2027</p>
<p>Open to internships, full-time roles and freelance projects, including remote work.</p>
<div class="references"><a href="{resume}" target="_blank">Preview Resume</a><a download href="{resume}">Download Resume</a><a href="mailto:nselgezawy@gmail.com">Email</a><button data-copy>Copy email</button></div>
<h2>Experience</h2><p>DEPI · Microsoft AI Engineer (2025)<br>Agricultural Bank of Egypt (2025)<br>IEEE Delta · AI Intern (2024–2025)</p>
<h2>Skills</h2><p>Python · PyTorch · OpenCV · Transformers · FAISS · Azure</p>
<h2>Featured Projects</h2>{"".join(highlights)}''')
index = read('index.html')
for marker,content in [('cards','\n'.join(cards)),('posts',f'<section id="blog" class="reading"><h2>Technical Blog</h2>{"".join(posts)}</section>')]:
    start,end = f'<!-- {marker} -->',f'<!-- end {marker} -->'
    index = index.split(start)[0]+start+'\n'+content+'\n'+end+index.split(end)[1]
write('index.html',index)
write('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{base}{"" if r=="index.html" else r}</loc></url>' for r in routes)+'</urlset>')
write('404.html',f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 · Anas El-Gezawy</title>
<body style="background:#101930;color:#fff;font:1.2rem system-ui;text-align:center;padding:15vh 1rem"><h1>404</h1><p>Page not found · الصفحة غير موجودة</p><a style="color:#67e8f9" href="{base}">Anas El-Gezawy · Portfolio</a></body></html>''')
