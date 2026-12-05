# trilha + voz + efeitos de cada versão → mix masterizado (-14 LUFS, -1 dBTP) // RNCWEB
import json, subprocess, sys, os

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PY = sys.executable
MIX = os.path.expanduser('~/.claude/skills/sound-design/scripts/mix.py')
TRILHA = os.path.join(RAIZ, 'ferramentas', 'trilha.py')

for versao in sys.argv[1:]:
    planos = os.path.join(RAIZ, 'assets/audio/planos')
    mapa = json.load(open(f'{planos}/{versao}-mapa.json'))
    base = json.load(open(f'{planos}/{versao}-vo.json'))
    musica = os.path.join(RAIZ, f'assets/audio/trilha/{versao}.wav')
    os.makedirs(os.path.dirname(musica), exist_ok=True)
    subprocess.run([PY, '-I', TRILHA, f'{planos}/{versao}-mapa.json', musica] + (['claro'] if versao.startswith('tiktok') else []), check=True)
    duracao = round(mapa[-1]['fim'], 3)
    cues = {
        'duration': duracao, 'key': 'F' if versao.startswith('tiktok') else 'D minor', 'name': f'RNCWEB {versao}',
        'music': {'file': musica, 'at': 0, 'gainDb': 0.5},
        'vo': base['vo'], 'sfx': base['sfx'],
    }
    arq = f'{planos}/{versao}-cues.json'
    json.dump(cues, open(arq, 'w'), ensure_ascii=False, indent=1)
    saida = os.path.join(RAIZ, f'assets/audio/mix/{versao}.wav')
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    r = subprocess.run([PY, MIX, arq, '--root', RAIZ, '--out', saida, '--stems', os.path.join(RAIZ, f'.stems/{versao}'),
                        '--music-lufs', '-20', '--vo-lufs', '-15', '--duck-db', '7', '--sfx-peak-db', '-8', '--tail-fade', '1.2', '--json'],
                       capture_output=True, text=True)
    print(f'== {versao}\n' + r.stdout[-1800:] + r.stderr[-800:])
