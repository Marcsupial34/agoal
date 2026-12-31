"""Logo, icono e imagen de compartir de Agoal. Usa las piezas 3D de Aword (repo ward, scripts/arte3d).
  WARD=/ruta/ward FUENTE=/ruta/Archivo-850.ttf SALIDA=/ruta/agoal/img/arte python arte.py"""
import os, sys
sys.path[:0] = [os.path.join(os.environ['WARD'], 'scripts', d) for d in ('arte3d', 'iconos_temas')]
import arte as A
from iconos import soccer
from PIL import Image
import numpy as np
A.TINTA['color'] = '#0b3a24'; T = dict(A.TINTA)
def logo():
    for i, (l, yaw, dz) in enumerate([('a', -9, .12), ('g', 6, .2), ('o', 0, 0), ('a', -7, .12), ('l', 8, 0)]):
        A.reset()
        if l == 'o':
            with A.group((0, 0, 0), (14, 6, 20)): soccer(.56)
        else:
            with A.group((0, 0, 0), (0, 0, yaw)): A.ficha(l, ink=T, dz=dz, size=1.05 if l == 'g' else 1.12)
        A.shoot(f'logo-{i}', 480, scale=1.36, yaw=-8, pitch=13, size=300)
def fondo():
    yy, xx = np.mgrid[0:1024, 0:1024]
    k = np.clip(np.hypot(xx-512, yy-330)/820, 0, 1)[..., None]; f = np.where(((xx//128) % 2 == 0)[..., None], 1.07, .95)
    return Image.fromarray(np.clip((np.array([34, 140, 78])*(1-k) + np.array([7, 52, 31])*k)*f, 0, 255).astype(np.uint8)).convert('RGBA')
def imagenes():
    ab = lambda n: Image.open(os.path.join(A.OUT, n + '.webp')).convert('RGBA'); IMG = os.path.join(A.OUT, '..'); bg = fondo(); m = ab('mascara-futbol'); m = m.crop(m.getbbox())
    for n, px, z in (('icono-192', 192, .86), ('icono-512', 512, .86), ('icono-180', 180, .86), ('icono-maskable-512', 512, .66)):
        o = bg.copy(); t = m.copy(); q = 1024*z/max(t.size); t = t.resize((int(t.width*q), int(t.height*q)), Image.LANCZOS)
        o.alpha_composite(t, ((1024-t.width)//2, (1024-t.height)//2)); o.convert('RGB').resize((px, px), Image.LANCZOS).save(os.path.join(IMG, n + '.png'))
    s = bg.resize((1200, 1200)).crop((0, 200, 1200, 830))
    for i in range(5): s.alpha_composite(ab(f'logo-{i}').resize((190, 190), Image.LANCZOS), (40 + i*138, 215))
    t = m.resize((int(m.width*430/m.height), 430), Image.LANCZOS); s.alpha_composite(t, (1200-t.width-36, 100)); s.convert('RGB').save(os.path.join(IMG, 'compartir.png'))
if __name__ == '__main__':
    logo(); imagenes()
