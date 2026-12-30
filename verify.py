"""Offline integrity checks for the generated portfolio."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json

root = Path(__file__).resolve().parent

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.feed(path.read_text(encoding='utf8'))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, attrs['id']
            self.ids.add(attrs['id'])
        for key in ['src','href']:
            if key in attrs:
                self.links.append(urlsplit(attrs[key]))

pages = {path.name: Page(path) for path in root.glob('*.html') if path.name != 'palette-preview.html'}
for name,page in pages.items():
    for link in page.links:
        if link.scheme or link.netloc:
            continue
        path = unquote(link.path) or name
        assert (root/path).is_file(), (name,path)
        if link.fragment and path in pages:
            assert link.fragment in pages[path].ids, (name,link.fragment)
projects = json.loads((root/'projects.json').read_text(encoding='utf8'))
for slug in projects:
    assert slug in pages['index.html'].ids
    assert f'project-{slug}.html' in pages
assert len(projects) == len(list(root.glob('project-*.html')))
print(f'Checked {len(pages)} pages and {len(projects)} projects.')
