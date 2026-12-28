"""Compara as questões com as fontes disponíveis sem regravar os cadernos."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
from conteudo import CERT, catalog, js
from az104 import raw


def answers(q):
    return [options[i] for _, options, indices in q['rows'] for i in indices]


exams = {e['id']: e['qs'] for e in catalog()['exams']}
az_source, _ = raw()
az = js(CERT / 'AZ-104/questoes.json')
assert len(az_source) == len(az) == 215
formats = dict(S='single', M='multi', D='hotspot', O='order', Y='matrix', X='match')
for i, (source, q, rendered) in enumerate(zip(az_source, az, exams['AZ-104']), 1):
    kind = source[0]
    assert q['id'] == rendered['id'] == f'T{i}'
    assert q['form'] == formats[kind], q['id']
    if kind in ('S', 'M'):
        assert q['rows'][0][1] == source[3]
        assert q['rows'][0][2] == ([source[4]] if kind == 'S' else source[4])
    elif kind == 'O':
        assert answers(q) == source[4]
    elif kind == 'D':
        assert answers(q) == [opts[k] for _, opts, k in source[3]]
    elif kind == 'Y':
        assert answers(q) == ['Yes' if b else 'No' for b in source[4]]
    elif kind == 'X':
        assert answers(q) == [source[4][k] for k in source[5]]
    if i not in (17, 34, 35, 143, 181):
        assert answers(q) == answers(rendered), q['id']
print('AZ-104 · 215 tipos e gabaritos conferidos com as fontes. Cinco adaptações de formato.')

original = CERT / 'AI-103/originais/AI-103-Banco-226.json'
if original.exists():
    questions = js(original)['questions']
    assert len(questions) == len([q for q in exams['AI-103'] if q['bank']=='B']) == 226
    for source, q in zip(questions, exams['AI-103']):
        assert q['id'] == 'B' + str(source['id'])
        assert q['form'] == source['type'], q['id']
        assert q.get('series') == source.get('decisionSetId'), q['id']
        assert answers(q) == [v for row in source['resolvedAnswers'] for v in row['answers']], q['id']
    print('AI-103 · 226 tipos, séries e gabaritos conferidos com o original local.')
else:
    print('AI-103 · comparação omitida. Arquivo original local ausente.')

for code, qs in exams.items():
    assert any(q['form'] in ('dropdown', 'code', 'hotspot') for q in qs), code
    for q in qs:
        if q['form'] == 'order':
            assert all(r[1] == q['rows'][0][1] for r in q['rows'])
            assert len(set(answers(q))) == len(q['rows'])
        if q['form'] == 'code':
            assert all(q['code'].count(row[0].split()[0]) == 1 for row in q['rows'])
print('Catálogo · todas as provas contêm questões interativas.')
