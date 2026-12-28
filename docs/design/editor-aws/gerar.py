"""Gera a demonstração portátil sem modificar o app, os bancos ou os pacotes."""
from base64 import b64encode
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
ASSETS = ROOT / 'app/web/rocket'


def read(path):
    return path.read_text(encoding='utf-8')


def build():
    html = read(HERE / 'index.html')
    html = html.replace('<link rel="stylesheet" href="editor.css">',
                        '<style>' + read(HERE / 'editor.css') + '</style>')
    html = html.replace('<script src="editor.js"></script>',
                        '<script>' + read(HERE / 'editor.js') + '</script>')
    for name, mime in [('sinapse.svg', 'image/svg+xml'), ('manrope.ttf', 'font/ttf')]:
        data = b64encode((ASSETS / name).read_bytes()).decode('ascii')
        html = html.replace('../../../app/web/rocket/' + name, 'data:' + mime + ';base64,' + data)
    out = ROOT / 'output/editor-aws/Editor-Visual-AWS.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html + '\n<!--\n' + read(ASSETS / 'Manrope-OFL.txt') + '\n-->\n', encoding='utf-8')
    print(out)


if __name__ == '__main__':
    build()
