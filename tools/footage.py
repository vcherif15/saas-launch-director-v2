#!/usr/bin/env python3
"""Real pictures and real footage, with the licence written down.
  footage.py find "surfer sunrise" [--photo] [--source mixkit|commons|nasa|openverse|pexels|pixabay]
  footage.py get <url> <project> <name> --license "..." --page <url> [--in 2 --dur 2.5 --w 1280 --fps 30 --crop 16:9]
  footage.py credits <project>
Video becomes clips/<name>/f0001.jpg... + clip.json, so film.js can use f.clip('name',{...}) frame-exact.
Photos go to assets/. Keys (optional): PEXELS_API_KEY, PIXABAY_API_KEY. Limit: 50 MB per file."""
import sys, os, re, json, subprocess, urllib.request, urllib.parse, argparse, glob, shutil, html
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) footage-tool/1.0'}
def web(u, h={}): return urllib.request.urlopen(urllib.request.Request(u, headers={**UA, **h}), timeout=40)
def js(u, h={}): return json.load(web(u, h))
q_ = urllib.parse.quote
def mixkit(q, photo):
    r = []
    s = web('https://mixkit.co/free-stock-video/' + q_(q.strip().lower().replace(' ', '-')) + '/').read().decode('utf8', 'ignore')
    for i, t in dict.fromkeys(re.findall(r'href="/free-stock-video/([a-z0-9-]+?-(\d+))/"', s)): r.append((f'https://assets.mixkit.co/videos/{t}/{t}-720.mp4', i, 'Mixkit Stock Video Free License', f'https://mixkit.co/free-stock-video/{i}/'))
    return r
def commons(q, photo):
    d = js('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=' + q_(q + (' filetype:bitmap' if photo else ' filetype:video')) + '&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1920')
    r = []
    for p in (d.get('query') or {}).get('pages', {}).values():
        i = p['imageinfo'][0]; m = i['extmetadata']; L = m.get('LicenseShortName', {}).get('value', '?')
        if i['size'] < 50e6 or photo: r.append((i.get('thumburl') if photo else i['url'], p['title'][5:80], L + ' / ' + re.sub('<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()[:60], i['descriptionurl']))
    return r
def nasa(q, photo):
    d = js(f"https://images-api.nasa.gov/search?media_type={'image' if photo else 'video'}&q=" + q_(q)); r = []
    for it in d['collection']['items'][:8]:
        f = js(it['href'].replace(' ', '%20')); c = [x for x in f if x.endswith(('~medium.mp4', '~mobile.mp4') if not photo else ('~large.jpg', '~orig.jpg'))]
        if c: r.append((c[0].replace('http:', 'https:').replace(' ', '%20'), it['data'][0]['title'][:70], 'NASA media, public domain (no endorsement)', 'https://images.nasa.gov/details/' + q_(it['data'][0]['nasa_id'])))
    return r
def openverse(q, photo): return [(x['url'], (x['title'] or '')[:70], f"{x['license'].upper()} {x['license_version']} / {x.get('creator')}", x['foreign_landing_url']) for x in js('https://api.openverse.org/v1/images/?license=cc0,pdm,by&size=large&page_size=15&q=' + q_(q))['results']]
def pexels(q, photo):
    h = {'Authorization': os.environ['PEXELS_API_KEY']}
    if photo: return [(x['src']['large2x'], x['alt'][:70], 'Pexels License / ' + x['photographer'], x['url']) for x in js('https://api.pexels.com/v1/search?per_page=15&q=' + q_(q), h)['photos']]
    return [(min((f for f in x['video_files'] if (f['width'] or 0) >= 1280), key=lambda f: f['width'], default=x['video_files'][0])['link'], x['url'].split('/')[-2], 'Pexels License / ' + x['user']['name'], x['url']) for x in js('https://api.pexels.com/videos/search?per_page=15&q=' + q_(q), h)['videos']]
def pixabay(q, photo):
    k = os.environ['PIXABAY_API_KEY']
    if photo: return [(x['largeImageURL'], x['tags'], 'Pixabay Content License / ' + x['user'], x['pageURL']) for x in js(f'https://pixabay.com/api/?key={k}&q=' + q_(q))['hits']]
    return [(x['videos']['medium']['url'], x['tags'], 'Pixabay Content License / ' + x['user'], x['pageURL']) for x in js(f'https://pixabay.com/api/videos/?key={k}&q=' + q_(q))['hits']]
def find(q, photo, source):
    src = [source] if source else (['openverse', 'commons'] if photo else ['mixkit', 'nasa', 'commons']) + (['pexels'] if os.getenv('PEXELS_API_KEY') else []) + (['pixabay'] if os.getenv('PIXABAY_API_KEY') else [])
    for s in src:
        try:
            for u, t, l, p in globals()[s](q, photo)[:10]: print(f'[{s}] {html.unescape(t)}\n   {u}\n   {l} | {p}')
        except Exception as e: print(f'[{s}] nothing: {e}')
def get(a):
    os.makedirs(f'{a.project}/.src', exist_ok=True); ext = os.path.splitext(urllib.parse.urlparse(a.url).path)[1].lower() or '.mp4'; f = f'{a.project}/.src/{a.name}{ext}'
    if not os.path.exists(f):
        r = web(a.url) if a.url.startswith('http') else open(a.url, 'rb'); n = 0
        with open(f + '.part', 'wb') as o:
            while b := r.read(1 << 20):
                n += len(b)
                if n > 50e6: r.close(); os.remove(f + '.part'); raise SystemExit('over 50 MB, pick a smaller rendition')
                o.write(b)
        os.replace(f + '.part', f)
    if not a.license: raise SystemExit('no --license: a picture without a licence does not go in the film')
    cr = f'{a.project}/credits.json'; c = json.load(open(cr)) if os.path.exists(cr) else {}; c[a.name] = {'license': a.license, 'page': a.page, 'file': a.url}; json.dump(c, open(cr, 'w'), indent=1)
    W, H = a.w, None
    if a.crop: x, y = map(float, a.crop.split(':')); H = int(a.w*y/x)//2*2
    vf = (f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}' if H else f"scale='min({W},iw)':-2") + (',' + a.vf if a.vf else '')
    if ext in ('.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff'):
        os.makedirs(f'{a.project}/assets', exist_ok=True); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-vf', vf, '-frames:v', '1', '-q:v', '2', f'{a.project}/assets/{a.name}.jpg'], check=True); print(f'assets/{a.name}.jpg'); return
    d = f'{a.project}/clips/{a.name}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(a.start), '-t', str(a.dur), '-i', f, '-vf', f'fps={a.fps},' + vf, '-q:v', '3', f'{d}/f%04d.jpg'], check=True)
    n = len(glob.glob(d + '/f*.jpg')); json.dump({'fps': a.fps, 'frames': n, 'license': a.license, 'page': a.page}, open(d + '/clip.json', 'w')); print(f'clips/{a.name}: {n} frames')
if __name__ == '__main__':
    p = argparse.ArgumentParser(); s = p.add_subparsers(dest='c', required=True); f = s.add_parser('find'); f.add_argument('q'); f.add_argument('--photo', action='store_true'); f.add_argument('--source'); g = s.add_parser('get')
    for k in ('url', 'project', 'name'): g.add_argument(k)
    g.add_argument('--license'); g.add_argument('--page', default=''); g.add_argument('--in', dest='start', type=float, default=0); g.add_argument('--dur', type=float, default=3); g.add_argument('--w', type=int, default=1280); g.add_argument('--fps', type=int, default=30); g.add_argument('--crop'); g.add_argument('--vf'); k = s.add_parser('credits'); k.add_argument('project'); a = p.parse_args()
    if a.c == 'find': find(a.q, a.photo, a.source)
    elif a.c == 'get': get(a)
    else: [print(f"{n}: {v['license']} {v['page']}") for n, v in json.load(open(f'{a.project}/credits.json')).items()]
