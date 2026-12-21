"""Validate the public build independently of the metadata generator."""
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree
import json
import re

root = Path('dist/public')
origin = 'https://a2stacks.com'
urls = set()
titles = set()
descriptions = set()


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.canonical = []
        self.headings = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'meta':
            self.meta[attrs.get('property', attrs.get('name'))] = attrs.get('content', '')
        if tag == 'link' and attrs.get('rel') == 'canonical':
            self.canonical.append(attrs['href'])
        if tag == 'h1':
            self.headings += 1
        if tag == 'img':
            assert 'alt' in attrs, file
            src = attrs['src'].split('?')[0]
            if not src.startswith('https:'):
                assert (root / src.lstrip('/')).is_file(), src


for file in root.rglob('index.html'):
    html = file.read_text(encoding='utf8')
    path = file.relative_to(root).as_posix()
    url = origin + '/' + path[:-10].rstrip('/')
    assert Path(path).read_bytes() == file.read_bytes(), path
    head = Head()
    head.feed(html)
    assert head.headings == 1 and head.canonical == [url] and url not in urls, file
    urls.add(url)
    title, = re.findall('<title>(.*?)</title>', html)
    assert title.strip() and title not in titles, file
    titles.add(title)
    meta = head.meta
    assert 'noindex' not in meta.get('robots', '').lower(), file
    assert meta['description'] and meta['description'] not in descriptions, file
    descriptions.add(meta['description'])
    assert meta['og:url'] == url and meta['og:type'] == 'website'
    assert meta['twitter:title'] == meta['og:title'] and meta['og:description'] == meta['description']
    assert meta['og:image'].startswith(origin + '/') and (root / meta['og:image'][len(origin)+1:]).is_file()
    block, = re.findall('<script type="application/ld\\+json">(.*?)</script>', html, re.S)
    nodes = json.loads(block)['@graph']
    graph = {node['@type']: node for node in nodes}
    org = graph['Organization']['@id']
    assert org == origin + '/#organization' and graph['WebSite']['publisher']['@id'] == org
    assert graph['WebPage']['url'] == url and graph['WebPage']['isPartOf']['@id'] == graph['WebSite']['@id']
    if path != 'index.html':
        crumbs = graph['BreadcrumbList']['itemListElement']
        assert [c['item'] for c in crumbs] == [origin + '/', url]
    if 'Service' in graph:
        assert graph['Service']['provider']['@id'] == org
    if path in ('index.html', 'pricing/index.html', 'web-development/index.html'):
        offer = graph['Offer']
        assert offer['price'] == '5999' and offer['priceCurrency'] == 'INR'
        assert offer['seller']['@id'] == org and 'five business days' in html.split('</head>')[1]

locs = [item.text for item in ElementTree.parse(root / 'sitemap.xml').findall('.//{*}loc')]
assert len(locs) == len(urls) and set(locs) == urls
assert urls == {origin + '/' + str(p.parent.name) for p in Path().glob('*/index.html')} | {origin + '/'}
assert 'Sitemap: ' + origin + '/sitemap.xml' in (root / 'robots.txt').read_text()
config = json.loads(Path('vercel.json').read_text())
assert config['outputDirectory'] == 'dist/public' and config['trailingSlash'] is False
for rule in config['redirects']:
    assert rule['permanent'] and rule['source'] == '/(.*)' and rule['destination'] == origin + '/$1'
    assert rule['has'] == [{'type':'host','value':'www.a2stacks.com'}]
print(f'Validated {len(urls)} canonical pages and their entity graphs.')
