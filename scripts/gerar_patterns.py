
from pathlib import Path
from PIL import Image

# Diretorio raiz do projeto
RAIZ = Path(__file__).resolve().parent.parent

ORIGEM = RAIZ / "assets" / "markers" / "source"
DESTINO = RAIZ / "assets" / "markers"

DESTINO.mkdir(parents=True, exist_ok=True)

MARCADORES = [
    "identificacao",
    "memoria",
    "criptografia",
    "armazenamento"
]

TAMANHO = 512
PATTERN_RATIO = 0.50
MARGEM_BRANCA = 32
RESOLUCAO_PATTERN = 16


def gerar_pattern(imagem, arquivo):

    imagem = imagem.convert("RGB")

    linhas = []

    # Quatro orientacoes: 0, 90, 180 e 270 graus.
    for angulo in (0, 90, 180, 270):

        rotacionada = imagem.rotate(angulo)

        reduzida = rotacionada.resize(
            (RESOLUCAO_PATTERN, RESOLUCAO_PATTERN),
            Image.Resampling.BOX
        )

        # Ordem dos canais: B, G, R.
        for canal in (2, 1, 0):

            for y in range(RESOLUCAO_PATTERN):

                valores = []

                for x in range(RESOLUCAO_PATTERN):

                    pixel = reduzida.getpixel((x, y))

                    valores.append(
                        f"{pixel[canal]:3d}"
                    )

                linhas.append(" ".join(valores))

        linhas.append("")

    arquivo.write_text(
        "\n".join(linhas) + "\n",
        encoding="ascii"
    )

    print(f"[OK] Pattern: {arquivo.name}")


def gerar_marcador(imagem, arquivo):

    marcador = Image.new(
        "RGB",
        (TAMANHO, TAMANHO),
        "black"
    )

    tamanho_interno = int(
        TAMANHO * PATTERN_RATIO
    )

    imagem_interna = imagem.resize(
        (tamanho_interno, tamanho_interno),
        Image.Resampling.LANCZOS
    )

    posicao = (TAMANHO - tamanho_interno) // 2

    marcador.paste(
        imagem_interna,
        (posicao, posicao)
    )

    # Margem branca externa para facilitar a deteccao.
    tamanho_final = TAMANHO + 2 * MARGEM_BRANCA

    imagem_final = Image.new(
        "RGB",
        (tamanho_final, tamanho_final),
        "white"
    )

    imagem_final.paste(
        marcador,
        (MARGEM_BRANCA, MARGEM_BRANCA)
    )

    imagem_final.save(arquivo)

    print(f"[OK] Marcador: {arquivo.name}")


def validar_pattern(arquivo):

    valores = arquivo.read_text(
        encoding="ascii"
    ).split()

    quantidade_esperada = 4 * 3 * 16 * 16

    valido = (
        len(valores) == quantidade_esperada
        and all(
            0 <= int(valor) <= 255
            for valor in valores
        )
    )

    if not valido:
        raise ValueError(
            f"Pattern invalido: {arquivo.name}"
        )

    print(
        f"[OK] Validacao: {arquivo.name} "
        f"({len(valores)} valores)"
    )


def main():

    print("=" * 55)
    print("ForensicAR - Gerador de marcadores AR.js")
    print("=" * 55)

    for nome in MARCADORES:

        origem = ORIGEM / f"{nome}.png"

        if not origem.exists():

            print(f"[ERRO] Arquivo ausente: {origem}")
            continue

        print(f"\nProcessando: {nome}")

        with Image.open(origem) as imagem:

            imagem = imagem.convert("RGB")

            arquivo_pattern = DESTINO / f"{nome}.patt"
            arquivo_marcador = DESTINO / f"{nome}.png"

            gerar_pattern(
                imagem,
                arquivo_pattern
            )

            gerar_marcador(
                imagem,
                arquivo_marcador
            )

            validar_pattern(arquivo_pattern)

    print("\nProcessamento finalizado.")


if __name__ == "__main__":
    main()
