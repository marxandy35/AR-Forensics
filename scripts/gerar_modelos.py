
import bpy
import math

from pathlib import Path
from mathutils import Vector


# ==========================================
# CONFIGURACOES
# ==========================================

RAIZ = Path(__file__).resolve().parent.parent

DESTINO = RAIZ / "assets" / "models"

DESTINO.mkdir(
    parents=True,
    exist_ok=True
)


# ==========================================
# FUNCOES AUXILIARES
# ==========================================

def limpar_cena():

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def material(nome, cor, metalico=0.0, rugosidade=0.5):

    mat = bpy.data.materials.new(nome)

    mat.diffuse_color = (*cor, 1.0)

    mat.use_nodes = True

    bsdf = mat.node_tree.nodes.get(
        "Principled BSDF"
    )

    bsdf.inputs["Base Color"].default_value = (
        *cor, 1.0
    )

    bsdf.inputs["Metallic"].default_value = (
        metalico
    )

    bsdf.inputs["Roughness"].default_value = (
        rugosidade
    )

    return mat


def aplicar_material(objeto, mat):

    objeto.data.materials.append(mat)


def cubo(
    nome,
    posicao,
    dimensoes,
    mat,
    bevel=0.015
):

    bpy.ops.mesh.primitive_cube_add(
        size=1,
        location=posicao
    )

    obj = bpy.context.object

    obj.name = nome
    obj.dimensions = dimensoes

    bpy.ops.object.transform_apply(
        location=False,
        rotation=False,
        scale=True
    )

    aplicar_material(obj, mat)

    if bevel > 0:

        modificador = obj.modifiers.new(
            "Bordas",
            "BEVEL"
        )

        modificador.width = bevel
        modificador.segments = 2

        bpy.ops.object.modifier_apply(
            modifier=modificador.name
        )

    return obj


def cilindro(
    nome,
    posicao,
    raio,
    altura,
    mat,
    vertices=32
):

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices,
        radius=raio,
        depth=altura,
        location=posicao
    )

    obj = bpy.context.object

    obj.name = nome

    aplicar_material(obj, mat)

    return obj


def tubo(nome, pontos, raio, mat):

    curva = bpy.data.curves.new(
        nome,
        type="CURVE"
    )

    curva.dimensions = "3D"

    curva.bevel_depth = raio
    curva.bevel_resolution = 3

    spline = curva.splines.new("POLY")

    spline.points.add(len(pontos) - 1)

    for i, ponto in enumerate(pontos):

        spline.points[i].co = (
            *ponto, 1
        )

    obj = bpy.data.objects.new(
        nome,
        curva
    )

    bpy.context.collection.objects.link(obj)

    aplicar_material(obj, mat)

    bpy.ops.object.select_all(action="DESELECT")

    obj.select_set(True)

    bpy.context.view_layer.objects.active = obj

    bpy.ops.object.convert(target="MESH")

    return bpy.context.object


# ==========================================
# NORMALIZACAO DOS MODELOS
# ==========================================

def normalizar_modelo():

    objetos = [
        obj
        for obj in bpy.context.scene.objects
        if obj.type == "MESH"
    ]

    if not objetos:
        raise RuntimeError("Modelo sem geometria.")

    bpy.context.view_layer.update()

    pontos = [

        obj.matrix_world @ Vector(canto)

        for obj in objetos

        for canto in obj.bound_box
    ]

    minimo = Vector((

        min(p.x for p in pontos),
        min(p.y for p in pontos),
        min(p.z for p in pontos)

    ))

    maximo = Vector((

        max(p.x for p in pontos),
        max(p.y for p in pontos),
        max(p.z for p in pontos)

    ))

    dimensoes = maximo - minimo

    fator = 1.5 / max(dimensoes)

    centro = Vector((

        (minimo.x + maximo.x) / 2,
        (minimo.y + maximo.y) / 2,
        minimo.z

    ))

    for obj in objetos:

        obj.location = (
            obj.location - centro
        ) * fator

        obj.scale *= fator

    bpy.context.view_layer.update()


# ==========================================
# EXPORTACAO GLB
# ==========================================

def exportar(nome):

    normalizar_modelo()

    arquivo = DESTINO / f"{nome}.glb"

    bpy.ops.export_scene.gltf(

        filepath=str(arquivo),

        export_format="GLB",

        export_yup=True,

        export_animations=False,

        export_cameras=False,

        export_lights=False
    )

    print(f"[OK] Modelo exportado: {arquivo}")


# ==========================================
# MODELO 01 - COMPUTADOR
# ==========================================

def gerar_computador():

    limpar_cena()

    preto = material(
        "Gabinete preto",
        (0.035, 0.045, 0.06)
    )

    cinza = material(
        "Metal cinza",
        (0.18, 0.20, 0.23),
        0.6
    )

    tela = material(
        "Tela azul",
        (0.015, 0.30, 0.65)
    )

    led = material(
        "LED verde",
        (0.02, 0.85, 0.20)
    )

    # Gabinete

    cubo(
        "Gabinete",
        (0.9, 0.15, 0.7),
        (0.45, 0.7, 1.4),
        preto
    )

    cubo(
        "Painel frontal",
        (0.9, -0.21, 0.7),
        (0.40, 0.03, 1.25),
        cinza
    )

    # Botao de energia

    botao = cilindro(
        "Botao Power",
        (0.9, -0.235, 1.18),
        0.045,
        0.025,
        led
    )

    botao.rotation_euler.x = math.pi / 2

    # Entradas USB

    for x in (0.81, 0.98):

        cubo(
            "USB",
            (x, -0.235, 0.95),
            (0.08, 0.02, 0.035),
            preto,
            0
        )

    # Monitor

    cubo(
        "Monitor",
        (-0.35, 0.1, 1.0),
        (1.45, 0.12, 0.90),
        preto
    )

    cubo(
        "Tela",
        (-0.35, 0.032, 1.0),
        (1.32, 0.015, 0.77),
        tela
    )

    # Suporte

    cubo(
        "Suporte",
        (-0.35, 0.1, 0.35),
        (0.13, 0.15, 0.45),
        cinza
    )

    cubo(
        "Base monitor",
        (-0.35, 0.1, 0.08),
        (0.55, 0.45, 0.10),
        preto
    )

    # Teclado

    cubo(
        "Teclado",
        (-0.35, -0.65, 0.055),
        (1.10, 0.40, 0.07),
        preto
    )

    for linha in range(4):

        for coluna in range(12):

            cubo(
                "Tecla",
                (
                    -0.84 + coluna * 0.088,
                    -0.79 + linha * 0.085,
                    0.104
                ),
                (0.072, 0.07, 0.025),
                cinza,
                0.003
            )

    # Mouse

    cubo(
        "Mouse",
        (0.45, -0.68, 0.075),
        (0.18, 0.28, 0.11),
        preto,
        0.04
    )

    exportar("computador")


# ==========================================
# MODELO 02 - MEMORIA RAM
# ==========================================

def gerar_memoria():

    limpar_cena()

    verde = material(
        "PCB verde",
        (0.015, 0.30, 0.08)
    )

    preto = material(
        "Chips",
        (0.025, 0.025, 0.03)
    )

    ouro = material(
        "Contatos dourados",
        (0.85, 0.55, 0.06),
        0.85,
        0.28
    )

    # Placa

    cubo(
        "PCB",
        (0, 0, 0.28),
        (2.0, 0.08, 0.56),
        verde
    )

    # Chips de memoria

    for lado in (-1, 1):

        for i in range(8):

            cubo(
                "Chip",
                (
                    -0.84 + i * 0.24,
                    lado * 0.07,
                    0.33
                ),
                (0.19, 0.055, 0.28),
                preto,
                0.006
            )

    # Contatos

    for lado in (-1, 1):

        for i in range(38):

            cubo(
                "Contato",
                (
                    -0.95 + i * 0.05,
                    lado * 0.045,
                    0.07
                ),
                (0.035, 0.012, 0.13),
                ouro,
                0
            )

    exportar("memoria")


# ==========================================
# MODELO 03 - CRIPTOGRAFIA
# ==========================================

def gerar_criptografia():

    limpar_cena()

    ouro = material(
        "Corpo dourado",
        (0.85, 0.48, 0.04),
        0.7,
        0.3
    )

    prata = material(
        "Aco",
        (0.65, 0.68, 0.72),
        0.9,
        0.22
    )

    preto = material(
        "Fechadura",
        (0.015, 0.015, 0.02)
    )

    # Corpo do cadeado

    cubo(
        "Corpo",
        (0, 0, 0.40),
        (1.0, 0.45, 0.80),
        ouro,
        0.08
    )

    # Arco metalico

    pontos = [
        (0.36, 0, 0.67),
        (0.36, 0, 1.03)
    ]

    for i in range(25):

        angulo = math.pi * i / 24

        pontos.append((

            0.36 * math.cos(angulo),

            0,

            1.03 + 0.36 * math.sin(angulo)

        ))

    pontos.append(
        (-0.36, 0, 0.67)
    )

    tubo(
        "Arco metalico",
        pontos,
        0.075,
        prata
    )

    # Fechadura

    fechadura = cilindro(
        "Fechadura",
        (0, -0.24, 0.44),
        0.095,
        0.02,
        preto
    )

    fechadura.rotation_euler.x = math.pi / 2

    cubo(
        "Entrada da chave",
        (0, -0.245, 0.34),
        (0.075, 0.02, 0.18),
        preto,
        0.005
    )

    exportar("criptografia")


# ==========================================
# MODELO 04 - DISCO RIGIDO
# ==========================================

def gerar_armazenamento():

    limpar_cena()

    preto = material(
        "Carcaca",
        (0.045, 0.045, 0.05)
    )

    prata = material(
        "Aluminio",
        (0.60, 0.64, 0.68),
        0.85,
        0.20
    )

    cinza = material(
        "Metal escuro",
        (0.22, 0.23, 0.25),
        0.7
    )

    ouro = material(
        "Conector",
        (0.85, 0.55, 0.08),
        0.8
    )

    # Estrutura externa

    cubo(
        "Base HDD",
        (0, 0, 0.10),
        (1.35, 1.9, 0.20),
        preto
    )

    # Prato magnetico

    cilindro(
        "Prato magnetico",
        (0, 0.22, 0.25),
        0.60,
        0.08,
        prata,
        64
    )

    # Eixo central

    cilindro(
        "Motor central",
        (0, 0.22, 0.32),
        0.13,
        0.12,
        cinza
    )

    # Atuador

    cilindro(
        "Pivo atuador",
        (0.47, -0.60, 0.28),
        0.14,
        0.12,
        cinza
    )

    inicio = Vector(
        (0.47, -0.60, 0.36)
    )

    fim = Vector(
        (-0.12, 0.16, 0.36)
    )

    direcao = fim - inicio

    meio = (inicio + fim) / 2

    braco = cubo(
        "Braco atuador",
        meio,
        (
            direcao.length,
            0.12,
            0.045
        ),
        prata
    )

    braco.rotation_euler.z = math.atan2(
        direcao.y,
        direcao.x
    )

    # Cabeca de leitura

    cubo(
        "Cabeca de leitura",
        fim,
        (0.13, 0.12, 0.045),
        ouro,
        0.005
    )

    # Parafusos

    for x in (-0.56, 0.56):

        for y in (-0.83, 0.83):

            cilindro(
                "Parafuso",
                (x, y, 0.22),
                0.045,
                0.035,
                prata
            )

    # Conectores

    for i in range(15):

        cubo(
            "Contato SATA",
            (
                -0.49 + i * 0.07,
                -0.94,
                0.13
            ),
            (0.045, 0.08, 0.04),
            ouro,
            0
        )

    exportar("armazenamento")


# ==========================================
# EXECUCAO PRINCIPAL
# ==========================================

def main():

    print("=" * 55)
    print("ForensicAR - Gerador de modelos 3D")
    print("=" * 55)

    gerar_computador()

    gerar_memoria()

    gerar_criptografia()

    gerar_armazenamento()

    print("\nModelos gerados com sucesso.")

    for arquivo in DESTINO.glob("*.glb"):

        tamanho = arquivo.stat().st_size / 1024

        print(
            f"{arquivo.name}: "
            f"{tamanho:.2f} KB"
        )


if __name__ == "__main__":

    main()
