from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent

imagem = Image.new("RGBA", (256, 256), "#0b1220")
d = ImageDraw.Draw(imagem)

# Escudo
d.polygon(
    [
        (128, 25),
        (210, 60),
        (210, 135),
        (190, 180),
        (128, 230),
        (66, 180),
        (46, 135),
        (46, 60)
    ],
    fill="#153d58",
    outline="#38bdf8",
    width=8
)

# Circuito integrado
d.rounded_rectangle(
    (88, 88, 168, 168),
    radius=8,
    outline="#38bdf8",
    width=7
)

# Contatos do circuito
for p in (100, 128, 156):

    d.line((p, 68, p, 88), fill="#38bdf8", width=7)
    d.line((p, 168, p, 188), fill="#38bdf8", width=7)
    d.line((68, p, 88, p), fill="#38bdf8", width=7)
    d.line((168, p, 188, p), fill="#38bdf8", width=7)

# Texto
try:
    fonte = ImageFont.truetype("arialbd.ttf", 36)
except OSError:
    fonte = ImageFont.load_default()

d.text(
    (128, 128),
    "AR",
    font=fonte,
    fill="white",
    anchor="mm"
)

# Exportar favicon
imagem.save(
    RAIZ / "favicon.ico",
    format="ICO",
    sizes=[
        (16, 16),
        (32, 32),
        (48, 48),
        (64, 64),
        (128, 128),
        (256, 256)
    ]
)

# Exportar também em PNG
destino = RAIZ / "assets" / "images"
destino.mkdir(parents=True, exist_ok=True)

imagem.save(destino / "logo.png")

print("[OK] favicon.ico gerado.")
print("[OK] assets/images/logo.png gerado.")