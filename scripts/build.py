#!/usr/bin/env python3
"""Build a dependency-free GitHub Pages site and discover original photo files."""
import argparse, hashlib, json, re, shutil
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
GROUPS = ('projects', 'work', 'internship', 'organization', 'awards', 'articles')
IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'}
WEB_FOLDER = 'assets/web'
OWNERSHIP = {'team', 'individual', 'course'}

def load(name):
    try:
        return json.loads((ROOT / 'data' / (name + '.json')).read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f'data/{name}.json: {exc}') from exc

def natural_key(path):
    return [int(x) if x.isdigit() else x.lower() for x in re.split(r'(\d+)', path.name)]

def web_name(image, size):
    """Name of the light copy made by scripts/optimize_photos.py. It changes when the original changes."""
    digest = hashlib.sha1(image.read_bytes()).hexdigest()[:8]
    stem = re.sub(r'[^a-z0-9]+', '-', f'{image.parent.name}-{image.stem}'.lower()).strip('-')
    return f'{stem}-{digest}-{size}.webp'

def web_copy(image, size):
    copy = ROOT / WEB_FOLDER / web_name(image, size)
    return copy.relative_to(ROOT).as_posix() if copy.is_file() else None

def webp_ratio(path):
    """Width divided by height, read from the WebP header so no image library is needed."""
    head = path.read_bytes()[:30]
    little = lambda start, end: int.from_bytes(head[start:end], 'little')
    if head[12:16] == b'VP8X': width, height = little(24, 27) + 1, little(27, 30) + 1
    elif head[12:16] == b'VP8L': width, height = (little(21, 25) & 0x3fff) + 1, (little(21, 25) >> 14 & 0x3fff) + 1
    elif head[12:16] == b'VP8 ': width, height = little(26, 28) & 0x3fff, little(28, 30) & 0x3fff
    else: return None
    return round(width / height, 4) if height else None

def photos(folder, fallback, cover=None):
    relative = Path(folder)
    if relative.is_absolute() or '..' in relative.parts or not folder.startswith('assets/photos/'):
        raise ValueError(f'photoFolder must be inside assets/photos/: {folder}')
    directory = ROOT / relative
    if not directory.exists():
        directory.mkdir(parents=True)
        (directory / '.gitkeep').touch()
    if not directory.resolve().is_relative_to((ROOT / 'assets/photos').resolve()):
        raise ValueError(f'Photo directory escapes assets/photos: {folder}')
    metadata_path = directory / 'metadata.json'
    metadata = json.loads(metadata_path.read_text(encoding='utf-8')) if metadata_path.exists() else {}
    result = []
    for image in sorted(directory.iterdir(), key=lambda path: (path.name != cover, natural_key(path))):
        if image.suffix.lower() not in IMAGE_EXTENSIONS or not image.is_file():
            continue
        if image.is_symlink():
            raise ValueError(f'Symlink photos are not supported: {image}')
        info = metadata.get(image.name, {})
        original = quote(image.relative_to(ROOT).as_posix(), safe='/')
        large = web_copy(image, 'l')
        result.append({'name': image.name, 'src': large or original, 'thumb': web_copy(image, 's') or large or original,
                       'alt': info.get('alt', fallback), 'caption': info.get('caption', ''), 'type': info.get('type', 'Photo'),
                       'ratio': webp_ratio(ROOT / large) if large else None})
    if cover and result and not any(photo['name'] == cover for photo in result):
        print(f'Note: cover {cover} was not found in {folder}; using the first photo.')
    return result

def validate(content):
    ids = set()
    for group in GROUPS:
        if not isinstance(content[group], list):
            raise ValueError(f'data/{group}.json must be an array')
        for entry in content[group]:
            for field in ('id', 'title', 'photoFolder'):
                if not isinstance(entry.get(field), str) or not entry[field].strip():
                    raise ValueError(f'{group}: missing {field}')
            if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', entry['id']):
                raise ValueError(f'Use a lowercase id with hyphens: {entry["id"]}')
            if entry['id'] in ids:
                raise ValueError(f'Duplicate id: {entry["id"]}')
            ids.add(entry['id'])
            if group != 'articles':
                for field in ('date','summary','paragraphs','bullets'):
                    if field not in entry:
                        raise ValueError(f'{group}/{entry["id"]}: missing {field}')
                for field in ('paragraphs','bullets'):
                    if not isinstance(entry[field], list) or not all(isinstance(s,str) for s in entry[field]):
                        raise ValueError(f'{entry["id"]}: {field} must be a list of text')
                if 'by' in entry and entry['by'] not in OWNERSHIP:
                    raise ValueError(f'{entry["id"]}: by must be team, individual, or course')
                if entry.get('by') == 'team' and not entry.get('role'):
                    raise ValueError(f'{entry["id"]}: a team entry needs your role')
                if entry.get('by') == 'course' and not entry.get('course'):
                    raise ValueError(f'{entry["id"]}: a course project needs the course name')
                if not entry['paragraphs'] and not entry['bullets']:
                    raise ValueError(f'{entry["id"]}: complete detail text is required')
            else:
                url = urlsplit(entry.get('url', ''))
                if url.scheme != 'https' or not url.hostname:
                    raise ValueError(f'Article {entry["id"]} needs an original HTTPS URL')
    profile = content['profile']
    for link in [*profile.get('socials', []), *([profile['anonymousMessage']] if profile.get('anonymousMessage') else [])]:
        url = urlsplit(link.get('url', ''))
        if url.scheme != 'https' or not url.hostname:
            raise ValueError('Social and anonymous-message links must be valid HTTPS URLs')
    for area in profile.get('range', []):
        for entry_id, _ in area['entries']:
            if entry_id not in ids:
                raise ValueError(f'profile.json, range "{area["title"]}": unknown id {entry_id}')
    portrait = profile.get('portrait')
    if portrait and (not portrait.startswith('assets/images/') or '..' in portrait):
        raise ValueError(f'portrait must be a file in assets/images/: {portrait}')
    featured = [p for p in content['projects'] if p.get('featured')]
    if len(featured) != 3:
        raise ValueError('Select exactly three projects using featured: true')
    text = json.dumps(content, ensure_ascii=False)
    if '\u2014' in text:
        raise ValueError('An em dash was found. Replace it with a normal hyphen or punctuation.')

def every_photo(content):
    entries = [entry for group in GROUPS for entry in content[group]]
    return [photo for entry in entries for photo in entry['photos']] + content['profilePhotos'] + content['designPhotos'] + content['educationPhotos']

def build(output=None):
    content = {group: load(group) for group in GROUPS}
    content['profile'] = load('profile')
    validate(content)
    for group in GROUPS:
        for entry in content[group]:
            entry['photos'] = photos(entry['photoFolder'], entry['title'], entry.get('cover'))
    p = content['profile']
    content['profilePhotos'] = photos(p['profilePhotoFolder'], p['name'])
    content['designPhotos'] = photos(p['designPhotoFolder'], 'Original design by '+p['name'])
    content['educationPhotos'] = photos(p['education']['photoFolder'], p['education']['org'])
    generated = ROOT / 'assets/js/content.js'
    generated.write_text('// Generated by scripts/build.py. Edit data/*.json instead.\nwindow.CONTENT = '+json.dumps(content, ensure_ascii=False, indent=2).replace('</','<\\/')+';\n',encoding='utf-8')
    if output:
        dest = (ROOT / output).resolve()
        if dest != ROOT / '_site':
            raise ValueError('The deployment output must be _site')
        if dest.exists():
            shutil.rmtree(dest)
        dest.mkdir()
        for filename in ('index.html','.nojekyll'):
            shutil.copy2(ROOT / filename, dest / filename)
        shutil.copytree(ROOT / 'assets/css', dest / 'assets/css')
        if (ROOT / 'assets/fonts').exists():
            shutil.copytree(ROOT / 'assets/fonts', dest / 'assets/fonts')
        shutil.copytree(ROOT / 'assets/js', dest / 'assets/js')
        shutil.copytree(ROOT / 'assets/documents', dest / 'assets/documents')
        if (ROOT / 'assets/images').exists():
            shutil.copytree(ROOT / 'assets/images', dest / 'assets/images')
        # Only files the page uses are deployed: light copies when they exist, otherwise the original photo.
        for photo in every_photo(content):
            for source in {unquote(photo['src']), unquote(photo['thumb'])}:
                target = dest / source
                target.parent.mkdir(parents=True,exist_ok=True)
                shutil.copy2(ROOT / source,target)
    return content

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', help='Use _site for deployment output')
    args=parser.parse_args()
    try:
        c=build(args.output)
        every=every_photo(c); heavy=[photo['name'] for photo in every if not photo['src'].startswith(WEB_FOLDER)]
        print(f'Built ARFANDIQA: {sum(len(c[g]) for g in GROUPS)} entries; {len(every)} photos.')
        if heavy: print(f'{len(heavy)} photos have no light copy yet. Run: python3 scripts/optimize_photos.py')
    except (ValueError,OSError) as exc:
        parser.exit(1, f'Build failed: {exc}\n')
