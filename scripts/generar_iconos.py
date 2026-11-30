"""
Genera el ícono, el ícono adaptable de Android, el splash y el favicon de CyberQuest.
Uso (opcional, ya vienen generados):  pip install pillow && python scripts/generar_iconos.py
"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ASSETS = os.path.join(os.path.dirname(__file__), '..', 'assets')
FONDO = (5, 8, 15, 255)
CIAN = (34, 211, 238, 255)
FUENTES = ['/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 'C:/Windows/Fonts/consolab.ttf', 'DejaVuSansMono-Bold.ttf']


def fuente(tam):
    for f in FUENTES:
        try:
            return ImageFont.truetype(f, tam)
        except OSError:
            continue
    return ImageFont.load_default()


def glifo(lado, escala=0.62, color=CIAN, marco=True, brillo=True):
    """Dibuja el logo '>_' dentro de un cuadro redondeado con brillo neón."""
    img = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    capa = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    caja = lado * escala
    x0 = (lado - caja) / 2
    if marco:
        d.rounded_rectangle((x0, x0, x0 + caja, x0 + caja), radius=caja * 0.24, outline=color, width=max(4, int(lado * 0.02)))
    f = fuente(int(caja * 0.48))
    texto = '>_'
    bb = d.textbbox((0, 0), texto, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    d.text(((lado - tw) / 2 - bb[0], (lado - th) / 2 - bb[1]), texto, font=f, fill=color)
    if brillo:
        img.alpha_composite(capa.filter(ImageFilter.GaussianBlur(lado * 0.025)))
        img.alpha_composite(capa.filter(ImageFilter.GaussianBlur(lado * 0.01)))
    img.alpha_composite(capa)
    return img


def main():
    # Ícono principal (iOS / general)
    icono = Image.new('RGBA', (1024, 1024), FONDO)
    icono.alpha_composite(glifo(1024, 0.66))
    icono.convert('RGB').save(os.path.join(ASSETS, 'icon.png'))

    # Android adaptable: el contenido debe caber en el 66 % central
    Image.new('RGBA', (1024, 1024), FONDO).save(os.path.join(ASSETS, 'android-icon-background.png'))
    glifo(1024, 0.5).save(os.path.join(ASSETS, 'android-icon-foreground.png'))
    mono = glifo(1024, 0.5, color=(255, 255, 255, 255), brillo=False)
    mono.save(os.path.join(ASSETS, 'android-icon-monochrome.png'))

    # Splash (se muestra centrado sobre el fondo oscuro)
    glifo(1024, 0.8).save(os.path.join(ASSETS, 'splash-icon.png'))

    # Favicon para la versión web
    fav = Image.new('RGBA', (64, 64), FONDO)
    fav.alpha_composite(glifo(64, 0.9, brillo=False))
    fav.save(os.path.join(ASSETS, 'favicon.png'))
    print('Íconos generados en assets/')


if __name__ == '__main__':
    main()
