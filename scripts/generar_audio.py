"""
Generador de música y efectos 8-bit ORIGINALES para CyberQuest.
Imita los canales de la consola NES: 2 ondas cuadradas, 1 triangular y ruido.

Uso (opcional, los archivos ya vienen generados en assets/audio):
    pip install numpy
    python scripts/generar_audio.py      # requiere ffmpeg para crear los .mp3

Puedes reemplazar cualquier archivo por uno de OpenGameArt con el MISMO nombre.
Licencia de estos sonidos: CC0 (dominio público), hechos para este proyecto.
"""
import os
import subprocess
import wave
import numpy as np

SR = 22050
RAIZ = os.path.join(os.path.dirname(__file__), '..', 'assets', 'audio')
NOTAS = {'C': -9, 'C#': -8, 'D': -7, 'D#': -6, 'E': -5, 'F': -4, 'F#': -3, 'G': -2, 'G#': -1, 'A': 0, 'A#': 1, 'B': 2}


def freq(n):
    """'A4' -> 440 Hz"""
    if n is None:
        return 0.0
    nombre, octava = n[:-1], int(n[-1])
    return 440.0 * 2 ** ((NOTAS[nombre] + (octava - 4) * 12) / 12)


def cuadrada(f, dur, duty=0.5, vol=0.25):
    t = np.arange(int(SR * dur)) / SR
    if f == 0:
        return np.zeros_like(t)
    onda = np.where((t * f) % 1.0 < duty, 1.0, -1.0)
    env = np.minimum(1, np.linspace(1.4, 0.0, len(t)) + 0.35)  # caída suave tipo NES
    return onda * env * vol


def triangular(f, dur, vol=0.35):
    t = np.arange(int(SR * dur)) / SR
    if f == 0:
        return np.zeros_like(t)
    fase = (t * f) % 1.0
    onda = 4 * np.abs(fase - 0.5) - 1
    onda = np.round(onda * 8) / 8  # escalones de 4 bits como la NES
    return onda * vol


def ruido(dur, vol=0.18, decay=30):
    n = int(SR * dur)
    r = np.random.default_rng(7).choice([-1.0, 1.0], n)
    r = np.repeat(r[::4], 4)[:n]
    return r * np.exp(-np.arange(n) / SR * decay) * vol


def pista(secuencia, paso, fn, **kw):
    """secuencia: lista de notas (None = silencio), cada una dura 'paso' segundos."""
    return np.concatenate([fn(freq(n), paso, **kw) for n in secuencia])


def bateria(patron, paso):
    out = []
    for c in patron:
        if c == 'k':
            t = np.arange(int(SR * paso)) / SR
            f = 120 * np.exp(-t * 25) + 45
            out.append(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) * 0.5)
        elif c == 's':
            out.append(ruido(paso, 0.22, 18))
        elif c == 'h':
            out.append(ruido(paso, 0.07, 60))
        else:
            out.append(np.zeros(int(SR * paso)))
    return np.concatenate(out)


def mezclar(*capas):
    n = max(len(c) for c in capas)
    m = np.zeros(n)
    for c in capas:
        m[: len(c)] += c
    m = m / max(1.0, np.max(np.abs(m)) / 0.9)
    return m


def guardar(nombre, datos, carpeta):
    os.makedirs(os.path.join(RAIZ, carpeta), exist_ok=True)
    wav = os.path.join(RAIZ, carpeta, nombre + '.wav')
    mp3 = os.path.join(RAIZ, carpeta, nombre + '.mp3')
    with wave.open(wav, 'w') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(datos, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '96k', mp3], check=True)
    os.remove(wav)
    print('✔', os.path.relpath(mp3, RAIZ))


def repetir(lista, n):
    return [x for _ in range(n) for x in lista]


# ───────────── MÚSICA ─────────────

def musica_menu():
    """Ambiente misterioso en La menor, 100 BPM (mapa y menús)."""
    paso = 60 / 100 / 4  # semicorcheas
    acordes = [['A3', 'C4', 'E4', 'A4'], ['F3', 'A3', 'C4', 'F4'], ['C4', 'E4', 'G4', 'C5'], ['G3', 'B3', 'D4', 'G4']]
    arp = [n for a in acordes for _ in range(4) for n in a]
    bajos = [n for b in ['A2', 'F2', 'C3', 'G2'] for n in [b] * 16]
    mel = ['E5', None, None, None, 'D5', None, 'C5', None, 'B4', None, None, None, 'C5', None, None, None,
           'A4', None, None, None, None, None, 'C5', None, 'E5', None, None, None, 'G5', None, None, None,
           'G5', None, None, None, 'E5', None, 'D5', None, 'C5', None, None, None, 'E5', None, None, None,
           'D5', None, None, None, 'B4', None, None, None, None, None, None, None, None, None, None, None]
    arp, bajos, mel = repetir(arp, 2), repetir(bajos, 2), repetir(mel, 2)
    return mezclar(pista(arp, paso, cuadrada, duty=0.125, vol=0.10),
                   pista(bajos, paso, triangular, vol=0.30),
                   pista(mel, paso, cuadrada, duty=0.25, vol=0.16),
                   bateria(repetir('h-h-h-h-h-h-h-h-', 8), paso))


def musica_mision():
    """Concentración en Re menor, 112 BPM (retos)."""
    paso = 60 / 112 / 4
    arp = repetir(['D4', 'F4', 'A4', 'F4'], 8) + repetir(['A#3', 'D4', 'F4', 'D4'], 4) + repetir(['C4', 'E4', 'G4', 'E4'], 4)
    arp = repetir(arp, 2)
    bajos = repetir(['D2', None, 'D3', None] * 8 + ['A#1', None, 'A#2', None] * 4 + ['C2', None, 'C3', None] * 4, 2)
    tick = bateria(repetir('k---h---s---h---', 8), paso)
    return mezclar(pista(arp, paso, cuadrada, duty=0.25, vol=0.11), pista(bajos, paso, triangular, vol=0.32), tick)


def musica_duelo():
    """Acción en Mi menor, 150 BPM (Arena)."""
    paso = 60 / 150 / 4
    bajos = repetir(['E2', 'E3'] * 8 + ['C2', 'C3'] * 8 + ['D2', 'D3'] * 8 + ['B1', 'B2'] * 8, 2)
    mel = ['E5', None, 'G5', None, 'B5', None, 'A5', 'G5', 'F#5', None, 'E5', None, 'D5', None, 'E5', None,
           'C5', None, 'E5', None, 'G5', None, 'F#5', 'E5', 'D5', None, 'C5', None, 'B4', None, None, None,
           'D5', None, 'F#5', None, 'A5', None, 'G5', 'F#5', 'E5', None, 'D5', None, 'C#5', None, 'D5', None,
           'B4', None, 'D#5', None, 'F#5', None, 'B5', None, 'A5', None, 'G5', None, 'F#5', None, None, None]
    mel = repetir(mel, 2)
    arm = [None if n is None else n[:-1] + str(int(n[-1]) - 1) for n in mel]
    drums = bateria(repetir('k-h-s-h-k-k-s-h-', 8), paso)
    return mezclar(pista(bajos, paso, triangular, vol=0.34),
                   pista(mel, paso, cuadrada, duty=0.5, vol=0.14),
                   pista(arm, paso, cuadrada, duty=0.125, vol=0.07), drums)


# ───────────── EFECTOS ─────────────

def sfx_click():
    return mezclar(cuadrada(freq('A5'), 0.035, 0.5, 0.25), np.zeros(200))


def sfx_correcto():
    return mezclar(np.concatenate([cuadrada(freq(n), 0.07, 0.25, 0.3) for n in ['C5', 'E5', 'G5']] + [cuadrada(freq('C6'), 0.18, 0.25, 0.3)]))


def sfx_error():
    return mezclar(np.concatenate([cuadrada(freq('D#3'), 0.12, 0.5, 0.3), cuadrada(freq('C3'), 0.22, 0.5, 0.3)]))


def sfx_logro():
    notas = ['C5', 'E5', 'G5', 'C6', 'E6', 'G6']
    lead = np.concatenate([cuadrada(freq(n), 0.07, 0.25, 0.28) for n in notas] + [cuadrada(freq('C7'), 0.35, 0.25, 0.28)])
    bajo = triangular(freq('C3'), len(lead) / SR, 0.3)
    return mezclar(lead, bajo)


def sfx_cuenta():
    return mezclar(cuadrada(freq('A5'), 0.12, 0.5, 0.25))


def sfx_flag():
    return mezclar(np.concatenate([cuadrada(freq(n), 0.05, 0.125, 0.3) for n in ['G5', 'C6', 'E6', 'G6', 'C7']]),
                   ruido(0.25, 0.05, 12))


if __name__ == '__main__':
    guardar('menu', musica_menu(), 'musica')
    guardar('mision', musica_mision(), 'musica')
    guardar('duelo', musica_duelo(), 'musica')
    for nombre, fn in [('click', sfx_click), ('correcto', sfx_correcto), ('error', sfx_error),
                       ('logro', sfx_logro), ('cuenta', sfx_cuenta), ('flag', sfx_flag)]:
        guardar(nombre, fn(), 'sfx')
