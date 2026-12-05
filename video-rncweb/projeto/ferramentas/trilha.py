# RNCWEB · trilha original sintetizada (120 BPM, Ré menor). Tudo nasce aqui, então a licença é nossa.
# uso: python trilha.py mapa.json saida.wav   (mapa = lista de seções {"tipo":..., "compassos":N})
import sys, json
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
BPM = 120
BATIDA = 60 / BPM
COMPASSO = 4 * BATIDA
rng = np.random.default_rng(11)

def hz(midi): return 440.0 * 2 ** ((midi - 69) / 12)
def amostras(seg): return int(round(seg * SR))
def env_exp(n, k): return np.exp(-np.arange(n) / SR * k)
def filtro(x, tipo, f, ordem=2):
    f = np.asarray(f, float) / (SR / 2)
    return sosfilt(butter(ordem, f if f.ndim else float(f), btype=tipo, output='sos'), x)

# Dm  Bb  F  C  — i VI III VII, um acorde por compasso
ACORDES = [[50, 53, 57, 62], [46, 50, 53, 58], [53, 57, 60, 65], [48, 52, 55, 60]]
RAIZES = [38, 34, 41, 36]

def bumbo(forte=1.0):
    n = amostras(0.55); t = np.arange(n) / SR
    fase = 2 * np.pi * np.cumsum(44 + 95 * np.exp(-t * 32)) / SR
    corpo = np.sin(fase) * np.exp(-t * 7.5)
    clique = filtro(rng.standard_normal(n), 'high', 2500) * np.exp(-t * 420) * 0.35
    return np.tanh((corpo + clique) * 1.6 * forte) * 0.9

def palmas():
    n = amostras(0.4); t = np.arange(n) / SR
    ruido = filtro(rng.standard_normal(n), 'band', [900, 6000])
    env = sum(np.exp(-np.clip(t - d, 0, None) * 45) * (t >= d) for d in (0, 0.011, 0.023)) / 3
    env += np.exp(-np.clip(t - 0.03, 0, None) * 14) * (t >= 0.03) * 0.6
    corpo = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 30) * 0.4
    return (ruido * env + corpo) * 0.55

def chimbal(aberto=False):
    n = amostras(0.3 if aberto else 0.07); t = np.arange(n) / SR
    return filtro(rng.standard_normal(n), 'high', 7500) * np.exp(-t * (11 if aberto else 75)) * 0.3

def tambor_grave():
    n = amostras(1.4); t = np.arange(n) / SR
    fase = 2 * np.pi * np.cumsum(58 + 40 * np.exp(-t * 9)) / SR
    return np.tanh(np.sin(fase) * np.exp(-t * 3.2) * 2 + filtro(rng.standard_normal(n), 'low', 400) * np.exp(-t * 9) * 0.6) * 0.8

def impacto():
    n = amostras(3.5); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(36 + 30 * np.exp(-t * 4)) / SR) * np.exp(-t * 1.4)
    estalo = filtro(rng.standard_normal(n), 'low', 3000) * np.exp(-t * 16)
    metal = sum(np.sin(2 * np.pi * f * t) for f in (311, 467, 733, 1109)) * np.exp(-t * 3) * 0.05
    return np.tanh((boom * 1.8 + estalo * 0.7 + metal)) * 0.95

def subida(dur):
    n = amostras(dur); t = np.arange(n) / SR; p = t / dur
    ruido = rng.standard_normal(n); saida = np.zeros(n); bloco = 512; zi = np.zeros((1, 2))
    for i in range(0, n, bloco):
        c = 300 + 9000 * p[i] ** 2.2
        sos = butter(1, [c * 0.7 / (SR / 2), min(c * 1.4, 22000) / (SR / 2)], btype='band', output='sos')
        saida[i:i + bloco], zi = sosfilt(sos, ruido[i:i + bloco], zi=zi)
    tom = np.sin(2 * np.pi * np.cumsum(110 * 2 ** (p * 2.5)) / SR) * 0.25
    return (saida * 0.9 + tom) * p ** 2.4 * 0.6

def supersaw(notas, dur, brilho, ataque=0.4):
    n = amostras(dur); t = np.arange(n) / SR; x = np.zeros(n)
    for nota in notas:
        f0 = hz(nota)
        for d in (-0.11, -0.06, -0.02, 0.0, 0.03, 0.07, 0.12):
            f = f0 * 2 ** (d / 12); fase = rng.uniform(0, 2 * np.pi)
            for k in range(1, 40):
                fk = f * k
                if fk > brilho * 3: break
                x += np.sin(2 * np.pi * fk * t + fase * k) / k / (1 + (fk / brilho) ** 4)
    x /= (len(notas) * 7)
    env = np.minimum(1, t / ataque) * np.minimum(1, (dur - t) / 0.25).clip(0)
    return x * env

def dedilhado(nota, dur=0.35, brilho=1.0):
    n = amostras(dur); t = np.arange(n) / SR; f = hz(nota); x = np.zeros(n)
    for k in range(1, 18):
        x += np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (6 + k * 3.2 / brilho))
    return x * np.minimum(1, t / 0.003) * 0.5

def sino(nota, dur=2.2):
    n = amostras(dur); t = np.arange(n) / SR; f = hz(nota)
    mod = np.sin(2 * np.pi * f * 3.5 * t) * 2.2 * np.exp(-t * 2.5)
    x = np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 1.8) + np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 4) * 0.2
    return x * np.minimum(1, t / 0.004) * 0.45

def baixo(nota, dur):
    n = amostras(dur); t = np.arange(n) / SR; f = hz(nota)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3 * f * t)
    return np.tanh(x * 1.4) * np.minimum(1, t / 0.006) * np.minimum(1, (dur - t) / 0.03).clip(0) * 0.6

def reverb(x, seg=2.6, umido=0.25):
    n = amostras(seg); t = np.arange(n) / SR
    ir = np.stack([filtro(rng.standard_normal(n), 'low', 6000) * np.exp(-t * 6.9 / seg) for _ in range(2)])
    ir /= np.abs(ir).sum(axis=1, keepdims=True) / 60
    seco = x if x.ndim == 2 else np.stack([x, x])
    molhado = np.stack([fftconvolve(seco.mean(0), ir[c])[:seco.shape[1]] for c in range(2)])
    return seco * (1 - umido) + molhado * umido

class Mesa:
    def __init__(self, dur):
        self.n = amostras(dur)
        self.trilhas = {k: np.zeros((2, self.n)) for k in ('bateria', 'baixo', 'pad', 'arp', 'sino', 'fx')}
    def por(self, trilha, som, t, ganho=1.0, pan=0.0):
        i = amostras(t)
        if i >= self.n: return
        som = som[: self.n - i]
        e, d = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
        self.trilhas[trilha][0, i:i + len(som)] += som * ganho * e * 1.41
        self.trilhas[trilha][1, i:i + len(som)] += som * ganho * d * 1.41

def compor(mapa):
    # mapa: [{tipo, inicio, fim}] em segundos, tudo em cima da batida
    fim_total = mapa[-1]['fim']
    m = Mesa(fim_total + 3.5)
    lateral = np.ones(m.n)
    nb = int(round(fim_total / BATIDA))
    inicios = [int(round(s['inicio'] / BATIDA)) for s in mapa]
    fins = [int(round(s['fim'] / BATIDA)) for s in mapa]
    def sec(b):
        for i in range(len(mapa)):
            if inicios[i] <= b < fins[i]: return i
        return len(mapa) - 1
    BR = {'gancho': 500, 'tensao': 900, 'revelacao': 2600, 'groove': 3200, 'respiro': 1800, 'subida': 2400, 'final': 2800}
    for b in range(nb):
        si = sec(b); s = mapa[si]; tipo = s['tipo']; t0 = b * BATIDA
        barra, bb = b // 4, b % 4; ac = barra % 4
        notas, raiz = ACORDES[ac], RAIZES[ac]
        bs, ns = b - inicios[si], fins[si] - inicios[si]
        if bs == 0:
            if tipo == 'gancho': m.por('fx', impacto(), t0, 1.0)
            if tipo in ('revelacao', 'final'):
                m.por('fx', impacto(), t0, 1.0); m.por('bateria', tambor_grave(), t0, 0.9)
        if bb == 0 or bs == 0:
            fimseg = min((barra + 1) * COMPASSO, s['fim'])
            m.por('pad', supersaw(notas, fimseg - t0 + 0.3, BR[tipo], 0.9 if tipo == 'gancho' else 0.2), t0, 0.38 if tipo == 'gancho' else 0.5)
            if tipo in ('gancho', 'tensao', 'respiro'):
                m.por('baixo', baixo(raiz, fimseg - t0), t0, 0.55)
            if tipo in ('revelacao', 'respiro', 'final') or (tipo == 'groove' and barra % 2 == 0):
                if bb == 0:
                    mel = [[74, 72, 69], [70, 69, 65], [72, 69, 67], [67, 69, 72]][ac]
                    for j, nt in enumerate(mel):
                        m.por('sino', sino(nt), t0 + [0, 1.5, 3][j] * BATIDA, 0.32 if tipo != 'groove' else 0.2, [-0.3, 0.3, 0][j])
        if tipo not in ('gancho', 'tensao', 'respiro'):
            for k in range(2):
                m.por('baixo', baixo(raiz + (12 if (bb * 2 + k) % 4 == 3 else 0), BATIDA / 2 * 0.9), t0 + k * BATIDA / 2, 0.75)
        if tipo == 'gancho':
            if bb == 0:
                for d in (0, 0.28): m.por('bateria', bumbo(0.8), t0 + d, 0.7)
            for k in range(2): m.por('bateria', chimbal(), t0 + k * BATIDA / 2, 0.25 if k else 0.4, 0.3)
        elif tipo == 'tensao':
            if bb == 0:
                for d in (0, 0.28): m.por('bateria', bumbo(0.9), t0 + d, 0.8)
            if bb == 2: m.por('bateria', bumbo(0.9), t0, 0.8)
            for k in range(4): m.por('bateria', chimbal(), t0 + k * BATIDA / 4, 0.18 + 0.1 * (k == 0), 0.3)
        elif tipo in ('groove', 'final', 'revelacao'):
            leve = tipo == 'final' and bs >= 4
            m.por('bateria', bumbo(), t0, 0.75 if leve else 0.95)
            a = amostras(t0); fatia = lateral[a:a + amostras(0.32)]
            fatia[:] = np.minimum(fatia, np.linspace(0.35, 1, amostras(0.32))[:len(fatia)] ** 0.6)
            if bb in (1, 3) and tipo != 'revelacao': m.por('bateria', palmas(), t0, 0.7)
            if not (tipo == 'revelacao' and bs < 2):
                for k in range(4): m.por('bateria', chimbal(k == 2), t0 + k * BATIDA / 4, 0.3 if k % 2 else 0.42, 0.35)
            if tipo == 'groove' and bb == 3 and barra % 4 == 3: m.por('bateria', tambor_grave(), t0 + BATIDA / 2, 0.5)
        elif tipo == 'respiro':
            if bb == 0: m.por('bateria', bumbo(0.7), t0, 0.6)
        elif tipo == 'subida':
            m.por('bateria', bumbo(), t0, 0.85)
            passo = 4 if ns - bs <= 4 else 2
            for k in range(passo):
                m.por('bateria', palmas(), t0 + k * BATIDA / passo, 0.2 + 0.45 * (bs + k / passo) / ns, 0)
        if tipo in ('tensao', 'groove', 'subida', 'final', 'revelacao'):
            seq = [notas[0] + 12, notas[1] + 12, notas[2] + 12, notas[3] + 12, notas[2] + 12, notas[1] + 12, notas[3], notas[2] + 12]
            br = {'tensao': 0.35 + 0.8 * bs / ns, 'groove': 1.0, 'subida': 1.2, 'final': 0.9, 'revelacao': 0.7}[tipo]
            for k in range(4):
                i = bb * 4 + k
                m.por('arp', dedilhado(seq[i % 8], 0.3, br), t0 + k * BATIDA / 4, 0.22 if i % 2 else 0.3, 0.45 if i % 2 else -0.45)
        prox = mapa[si + 1]['tipo'] if si + 1 < len(mapa) else None
        if bs == max(0, ns - 4) and prox in ('revelacao', 'final', 'groove') and tipo != 'groove':
            dur = (ns - bs) * BATIDA
            m.por('fx', subida(dur * 0.97), t0 + dur * 0.03, 0.8)
    c0_t = fim_total
    # final: cauda do último acorde
    t_fim = c0_t
    m.por('pad', supersaw([50, 57, 62, 65], 3.2, 1600, 0.05), t_fim, 0.45)
    m.por('sino', sino(74, 3.2), t_fim, 0.35)
    m.por('fx', impacto(), t_fim, 0.6)
    # mixagem interna
    for k in ('pad', 'arp', 'baixo'):
        m.trilhas[k] *= lateral
    m.trilhas['pad'] = reverb(m.trilhas['pad'], 2.8, 0.35)
    m.trilhas['arp'] = reverb(m.trilhas['arp'], 1.8, 0.3)
    m.trilhas['sino'] = reverb(m.trilhas['sino'], 3.2, 0.45)
    m.trilhas['fx'] = reverb(m.trilhas['fx'], 3.0, 0.3)
    m.trilhas['bateria'] = reverb(m.trilhas['bateria'], 1.2, 0.12)
    niveis = {'bateria': 0.9, 'baixo': 0.8, 'pad': 0.55, 'arp': 0.5, 'sino': 0.55, 'fx': 0.8}
    mix = sum(m.trilhas[k] * g for k, g in niveis.items())
    mix = filtro(mix, 'high', 28)
    mix = np.tanh(mix * 0.9) / np.tanh(0.9)
    return mix / (np.abs(mix).max() + 1e-9) * 0.89

if __name__ == '__main__':
    import soundfile as sf
    mapa = json.load(open(sys.argv[1]))
    if len(sys.argv) > 3 and sys.argv[3] == 'claro':
        # série TikTok: Fá maior, I–V–vi–IV, mais pra cima que o Ré menor dos Reels
        ACORDES[:] = [[53, 57, 60, 65], [48, 52, 55, 60], [50, 53, 57, 62], [46, 50, 53, 58]]
        RAIZES[:] = [41, 36, 38, 34]
    sf.write(sys.argv[2], compor(mapa).T.astype(np.float32), SR, subtype='PCM_24')
    print('ok', sys.argv[2])
