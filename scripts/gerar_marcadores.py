
from pathlib import Path
from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent

DESTINO = RAIZ / "assets" / "markers" / "source"
DESTINO.mkdir(parents=True, exist_ok=True)

TAMANHO = 512


def nova_imagem():

    imagem = Image.new(
        "RGB",
        (TAMANHO, TAMANHO),
        "white"
    )

    desenho = ImageDraw.Draw(imagem)

    # Referência assimétrica de orientação.
    desenho.rectangle(
        (20, 20, 55, 55),
        fill="black"
    )

    return imagem, desenho


def salvar(imagem, nome):

    arquivo = DESTINO / f"{nome}.png"

    imagem.save(arquivo)

    print(f"[OK] {arquivo}")


def identificacao():

    imagem, d = nova_imagem()

    # Monitor
    d.rectangle(
        (65, 80, 447, 325),
        fill="black"
    )

    d.rectangle(
        (95, 110, 417, 295),
        fill="white"
    )

    # Suporte
    d.rectangle(
        (225, 325, 285, 395),
        fill="black"
    )

    d.rectangle(
        (145, 395, 365, 435),
        fill="black"
    )

    salvar(imagem, "identificacao")


def memoria():

    imagem, d = nova_imagem()

    # Placa de memória
    d.rectangle(
        (35, 130, 477, 365),
        fill="black"
    )

    # Chips
    for x in (65, 170, 275, 380):

        d.rectangle(
            (x, 165, x + 70, 300),
            fill="white"
        )

    # Contatos
    for x in range(45, 465, 30):

        d.rectangle(
            (x, 365, x + 18, 410),
            fill="black"
        )

    salvar(imagem, "memoria")


def criptografia():

    imagem, d = nova_imagem()

    # Arco do cadeado
    d.rounded_rectangle(
        (145, 45, 367, 305),
        radius=110,
        outline="black",
        width=48
    )

    # Corpo
    d.rounded_rectangle(
        (75, 210, 437, 440),
        radius=25,
        fill="black"
    )

    # Fechadura
    d.ellipse(
        (222, 255, 290, 323),
        fill="white"
    )

    d.rectangle(
        (240, 300, 272, 385),
        fill="white"
    )

    salvar(imagem, "criptografia")


def armazenamento():

    imagem, d = nova_imagem()

    # Corpo do disco
    d.rounded_rectangle(
        (75, 40, 437, 472),
        radius=20,
        fill="black"
    )

    # Prato
    d.ellipse(
        (105, 70, 407, 372),
        fill="white"
    )

    # Eixo central
    d.ellipse(
        (220, 185, 292, 257),
        fill="black"
    )

    # Braço de leitura
    d.line(
        (370, 420, 220, 205),
        fill="black",
        width=30
    )

    d.ellipse(
        (350, 400, 390, 440),
        fill="white"
    )

    salvar(imagem, "armazenamento")


if __name__ == "__main__":

    identificacao()
    memoria()
    criptografia()
    armazenamento()

    print("\nMarcadores gerados com sucesso.")
