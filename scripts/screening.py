"""Bundle the studio film and the public PDFs for a screening without internet."""
import argparse
import base64
from io import BytesIO
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile

PUBLIC = Path(__file__).resolve().parents[1] / 'public'
ROOT = PUBLIC / 'studio'
ARCHIVE_DIR = 'film/'
NAMES = ['copperwake', 'tideglass', 'vetrisko', 'snowline-47',
         'medznik', 'priehrada', 'bellwood', 'amber-circuit']


def payload():
    files = {}

    def add(source, destination=None):
        target = ARCHIVE_DIR + (destination or source.name)
        assert target not in files
        files[target] = source.read_bytes()

    for item in ['ivan-beneda-games.mp4', 'poster.webp', 'player.js', 'film.sk.vtt', 'film.en.vtt']:
        add(ROOT / item)
    css = (ROOT / 'studio.css').read_text('utf-8').replace('../fonts/', 'fonts/')
    files[ARCHIVE_DIR + 'studio.css'] = css.encode()
    fonts = re.findall(r"url\('fonts/([a-z0-9-]+[.]woff2)'\)", css)
    assert len(set(fonts)) == 6
    for family in ['ibm-plex-mono', 'jersey-10', 'manrope']:
        fonts.append(family + '-OFL.txt')
    for file in fonts:
        add(PUBLIC / 'fonts' / file, 'fonts/' + file)
    for name in NAMES:
        add(ROOT / 'thumbs' / (name + '.webp'), 'thumbs/' + name + '.webp')
    for item in ['copperwake.webp', 'favicon.svg']:
        add(PUBLIC / item)
    for lang in ['sk', 'en']:
        for edition in ['Portfolio', 'Game-Dev']:
            add(PUBLIC / f'Ivan-Beneda-{edition}-{lang}.pdf')

    def offline_link(match):
        attr, url = match.groups()
        if url.startswith(('https://', '#')):
            return match.group()
        if url in ('en/index.html', '../index.html'):
            new = 'en.html' if url.startswith('en/') else 'index.html'
        else:
            new = ARCHIVE_DIR + re.sub(r'^(\.\./)+', '', url)
            if new not in files:
                raise ValueError(f'Unbundled reference: {new}')
            # Chromium can refuse adjacent caption files opened via file://.
            if new.endswith('.vtt'):
                new = 'data:text/vtt;base64,' + base64.b64encode(files[new]).decode()
        return f'{attr}="{new}"'

    for language, page, output in [('sk', 'index.html', 'index.html'),
                                    ('en', 'en/index.html', 'en.html')]:
        html = (ROOT / page).read_text('utf-8')
        html = re.sub(r'(src|href|poster)="([^"]+)"', offline_link, html)
        txt = ('Video, titulky a PDF sú súčasťou balíka. Hry, 3D modely a GitHub vyžadujú internet.'
               if language == 'sk' else
               'The film, captions and PDFs are included. Games, 3D models and GitHub require internet.')
        html = html.replace('    <footer>', '    <p class="offline">' + txt + '</p>\n    <footer>')
        assert html.count('data:text/vtt;base64,') == 2 and txt in html
        assert html.count('poster="film/poster.webp"') == 1
        for ref in re.findall(r'(?:src|href|poster)="([^"]+)"', html):
            if ref.startswith(('data:text/vtt;base64,', 'https://', '#')):
                continue
            assert ref in files or ref in ('index.html', 'en.html'), ref
        assert 'mailto:' not in html and 'https://ivan-beneda.vezen.chatgpt.site/' in html
        files[output] = html.encode()
    return files


def verify(stream, sources):
    with ZipFile(stream) as z:
        assert z.testzip() is None
        assert len(z.namelist()) == len(sources) and set(z.namelist()) == set(sources)
        for name, data in sources.items():
            assert z.read(name) == data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    target = parser.parse_args().output
    if target.suffix.lower() != '.zip':
        parser.error('Choose a .zip output file.')
    sources = payload()
    buffer = BytesIO()
    with ZipFile(buffer, 'w') as archive:
        for name in sorted(sources, key=lambda x: (x.startswith('film/'), x != 'index.html', x)):
            method = ZIP_STORED if name.endswith(('.mp4', '.webp', '.woff2')) else ZIP_DEFLATED
            archive.writestr(name, sources[name], compress_type=method)
    verify(buffer, sources)
    with target.open('xb') as f:
        f.write(buffer.getvalue())
    verify(target, sources)
    print(target.name, len(sources), 'entries verified', target.stat().st_size, 'bytes')


if __name__ == '__main__':
    main()
