# Ícono de la versión de pruebas: matraz con líquido ámbar, burbujas y la superficie punteada como el corte de una comanda.
import sys
from PIL import Image, ImageDraw, ImageFilter
out = sys.argv[1]
S = 2048  # se dibuja grande y se reduce para que los bordes salgan suaves
U = S / 512  # unidades del ícono de 512
im = Image.new("RGBA", (S, S))
# Fondo: violeta profundo con un degradado radial suave (luz arriba a la izquierda)
bg = Image.new("RGBA", (S, S), (38, 22, 74, 255))
glow = Image.new("L", (S, S), 0)
ImageDraw.Draw(glow).ellipse([-0.25*S, -0.3*S, 0.85*S, 0.75*S], fill=255)
glow = glow.filter(ImageFilter.GaussianBlur(S*0.12))
bg.paste(Image.new("RGBA", (S, S), (86, 52, 150, 255)), (0, 0), glow)
im = bg
d = ImageDraw.Draw(im)
def p(*xy): return [v*U for v in xy]
# Silueta del matraz (Erlenmeyer): cuello y cuerpo
neck_l, neck_r, neck_top, neck_bot = 222, 290, 118, 220
body = [(neck_l, neck_bot), (138, 360), (134, 378), (146, 394), (366, 394), (378, 378), (374, 360), (neck_r, neck_bot)]
flask = [(neck_l, neck_top)] + body + [(neck_r, neck_top)]
# Líquido: ocupa el cuerpo desde la línea y=272
lvl = 272
def x_at(y, left=True):
    # interpola el borde del cuerpo entre (neck,220) y (138/374,360)
    t = (y - neck_bot) / (360 - neck_bot)
    return (neck_l + (138 - neck_l)*t) if left else (neck_r + (374 - neck_r)*t)
liquid = [(x_at(lvl, True), lvl), (138, 360), (134, 378), (146, 394), (366, 394), (378, 378), (374, 360), (x_at(lvl, False), lvl)]
mask = Image.new("L", (S, S), 0)
ImageDraw.Draw(mask).polygon([(x*U, y*U) for x, y in liquid], fill=255)
liq = Image.new("RGBA", (S, S), (232, 180, 76, 255))
shade = Image.new("L", (S, S), 0)
ImageDraw.Draw(shade).rectangle(p(0, 330, 512, 400), fill=255)
shade = shade.filter(ImageFilter.GaussianBlur(40*U))
liq.paste(Image.new("RGBA", (S, S), (204, 132, 30, 255)), (0, 0), shade)
im.paste(liq, (0, 0), mask)
d = ImageDraw.Draw(im)
# Superficie punteada (como el corte de la comanda)
x0, x1 = x_at(lvl, True) + 8, x_at(lvl, False) - 8
x = x0
while x < x1:
    d.rectangle(p(x, lvl - 5, min(x + 14, x1), lvl + 5), fill=(255, 246, 225, 255))
    x += 24
# Burbujas dentro del líquido y saliendo por el cuello
W = (255, 255, 255, 255)
for cx, cy, r, a in [(206, 352, 13, 235), (268, 330, 9, 220), (316, 360, 16, 235), (242, 372, 7, 200), (300, 300, 6, 200),
                     (256, 196, 9, 230), (240, 152, 6, 200), (282, 86, 10, 235), (258, 58, 6, 210)]:
    d.ellipse(p(cx - r, cy - r, cx + r, cy + r), outline=(255, 255, 255, a), width=int(4*U))
# Contorno del vidrio
d.line([(x*U, y*U) for x, y in flask], fill=W, width=int(14*U), joint="curve")
# Boca del matraz
d.rounded_rectangle(p(neck_l - 18, neck_top - 16, neck_r + 18, neck_top + 4), radius=8*U, fill=W)
# Brillo del vidrio
d.line(p(166, 356, 214, 268), fill=(255, 255, 255, 120), width=int(9*U))
# Marcas de medida en el cuello
for y in (150, 176):
    d.line(p(neck_r - 2, y, neck_r - 22, y), fill=W, width=int(6*U))
# Destellos de "algo nuevo" (estrellas de cuatro picos)
def spark(cx, cy, r, col):
    k = r * 0.28
    d.polygon([(cx*U, (cy-r)*U), ((cx+k)*U, (cy-k)*U), ((cx+r)*U, cy*U), ((cx+k)*U, (cy+k)*U),
               (cx*U, (cy+r)*U), ((cx-k)*U, (cy+k)*U), ((cx-r)*U, cy*U), ((cx-k)*U, (cy-k)*U)], fill=col)
spark(150, 176, 26, (232, 180, 76, 255))
spark(372, 214, 16, (255, 255, 255, 230))
spark(178, 112, 11, (255, 255, 255, 200))
im = im.convert("RGB")
for size, name in [(512, "icon-512.png"), (192, "icon-192.png"), (180, "icon-180.png")]:
    im.resize((size, size), Image.LANCZOS).save(f"{out}/{name}", optimize=True)
print("ok")
