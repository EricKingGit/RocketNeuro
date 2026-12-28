"""Empacota apenas a prévia local. Não altera o catálogo nem as entregas."""
from base64 import b64encode
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
ASSETS = ROOT / 'app/web/rocket'


def data_uri(name, mime):
    return 'data:' + mime + ';base64,' + b64encode((ASSETS / name).read_bytes()).decode('ascii')


def build():
    html = (HERE / 'index.html').read_text(encoding='utf-8')
    script = (HERE / 'lab.js').read_text(encoding='utf-8')
    style = (HERE / 'lab.css').read_text(encoding='utf-8')
    license_text = (ASSETS / 'Manrope-OFL.txt').read_text(encoding='utf-8')
    html = html.replace('<link rel="stylesheet" href="lab.css">', '<style>' + style + '</style>')
    html = html.replace('<script src="lab.js"></script>', '<script>' + script + '</script>')
    html = html.replace('../../../app/web/rocket/sinapse.svg', data_uri('sinapse.svg', 'image/svg+xml'))
    html = html.replace('../../../app/web/rocket/manrope.ttf', data_uri('manrope.ttf', 'font/ttf'))
    out = ROOT / 'output/az400/Laboratorio-AZ400.html'
    out.parent.mkdir(exist_ok=True, parents=True)
    out.write_text(html + '\n<!--\n' + license_text + '\n-->\n', encoding='utf-8')
    print(out)


if __name__ == '__main__':
    build()
