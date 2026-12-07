# -*- coding: utf-8 -*-
"""
Processa as fotos reais de `referencias/` para `public/fotos/`.

Recorta para 3:4 (enquadramento de vitrine), redimensiona e salva em JPEG
otimizado. O mapeamento abaixo diz qual foto pertence a qual modelo/cor.

Uso:  python scripts/processar_fotos.py
"""
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
REF = ROOT / "referencias"
OUT = ROOT / "public" / "fotos"

PECA = (1080, 1440)  # 3:4
CAMPANHA_LARGA = (2560, 1150)  # abertura de tela cheia, laterais estendidas
CAMPANHA_MOBILE = (1200, 1500)  # 4:5

# arquivo, destino, foco vertical (0 = topo, 0.5 = centro, 1 = base)
MAPA: list[tuple[str, str, float]] = [
    # Vestido Maré — multiuso longo
    ("f1.png", "vestido-mare/branco-1.jpg", 0.35),
    ("f16.png", "vestido-mare/branco-2.jpg", 0.45),
    # Body Enseada
    ("f3.png", "body-enseada/vermelho-1.jpg", 0.40),
    ("f2.png", "body-enseada/preto-1.jpg", 0.40),
    ("f4.png", "body-enseada/rosa-sal-1.jpg", 0.42),
    ("f14.png", "body-enseada/oliva-1.jpg", 0.42),
    # Macacão Ilha
    ("f9.png", "macacao-ilha/preto-1.jpg", 0.45),
    ("f10.png", "macacao-ilha/preto-2.jpg", 0.45),
    ("f8.png", "macacao-ilha/azul-mare-1.jpg", 0.40),
    ("f15.png", "macacao-ilha/vermelho-1.jpg", 0.42),
    ("f13.png", "macacao-ilha/areia-1.jpg", 0.40),
    ("f5.png", "macacao-ilha/preto-3.jpg", 0.45),
    # Top Laço
    ("f17.png", "top-laco/azul-mare-1.jpg", 0.40),
    # Camisa Linho
    ("f6.png", "camisa-linho/areia-1.jpg", 0.38),
    # Blusa Kimono
    ("f11.png", "blusa-kimono/azul-mare-1.jpg", 0.42),
    ("f12.png", "blusa-kimono/areia-1.jpg", 0.40),
    # Calça Pantalona
    ("f6.png", "calca-pantalona/marrom-1.jpg", 0.62),
    ("f12.png", "calca-pantalona/branco-1.jpg", 0.62),
    ("f11.png", "calca-pantalona/preto-1.jpg", 0.62),
    # Calça Flare
    ("f2.png", "calca-flare/jeans-1.jpg", 0.66),
    # Kimono Longo
    ("f14.png", "kimono-longo/salvia-1.jpg", 0.48),
    # Braceletes
    ("f7.png", "bracelete-maresia/marfim-1.jpg", 0.50),
    # Campanha
    ("f13.png", "campanha/abertura.jpg", 0.06),
    ("f13.png", "campanha/abertura-mobile.jpg", 0.14),
    ("f6.png", "campanha/look-editorial.jpg", 0.40),
]

# destinos que usam outra proporção
LARGA = {"campanha/abertura.jpg"}
MOBILE = {"campanha/abertura-mobile.jpg"}
EDITORIAL = {"campanha/look-editorial.jpg"}


def recortar(im: Image.Image, alvo: tuple[int, int], foco: float) -> Image.Image:
    """Recorta no formato pedido respeitando o ponto de interesse vertical."""
    lw, lh = alvo
    razao = lw / lh
    w, h = im.size
    if w / h > razao:  # sobra largura
        nova_w = int(round(h * razao))
        x = (w - nova_w) // 2
        caixa = (x, 0, x + nova_w, h)
    else:  # sobra altura
        nova_h = int(round(w / razao))
        y = int(round((h - nova_h) * foco))
        y = max(0, min(h - nova_h, y))
        caixa = (0, y, w, y + nova_h)
    return im.crop(caixa).resize(alvo, Image.LANCZOS)



def alargar(im: Image.Image, alvo: tuple[int, int], margem_topo: float = 0.0) -> Image.Image:
    """
    Transforma um retrato numa cena larga sem cortar e sem dar zoom.

    A foto entra inteira, encaixada pela altura, e as laterais que sobram são
    preenchidas esticando só as faixas de borda (céu, água, mato) com desfoque.
    A modelo não é distorcida nem ampliada: o que estica é o fundo.
    """
    lw, lh = alvo
    w, h = im.size

    if margem_topo:
        corte = int(h * margem_topo)
        im = im.crop((0, corte, w, h))
        w, h = im.size

    centro_w = max(1, int(round(w * (lh / h))))
    centro = im.resize((centro_w, lh), Image.LANCZOS)
    if centro_w >= lw:
        x = (centro_w - lw) // 2
        return centro.crop((x, 0, x + lw, lh))

    tela = Image.new("RGB", (lw, lh))
    esquerda = (lw - centro_w) // 2
    faixa = max(8, int(centro_w * 0.26))

    for lado in ("esq", "dir"):
        largura = esquerda if lado == "esq" else lw - esquerda - centro_w
        if largura <= 0:
            continue
        recorte = (
            centro.crop((0, 0, faixa, lh))
            if lado == "esq"
            else centro.crop((centro_w - faixa, 0, centro_w, lh))
        )
        # espelha para a emenda não repetir um padrão visível
        recorte = ImageOps.mirror(recorte).resize((largura, lh), Image.LANCZOS)
        recorte = recorte.filter(ImageFilter.GaussianBlur(largura * 0.085))
        tela.paste(recorte, (0 if lado == "esq" else esquerda + centro_w, 0))

    tela.paste(centro, (esquerda, 0))

    # dissolve a emenda: a borda da foto vira o fundo esticado aos poucos
    costura = max(24, int(centro_w * 0.20))
    for lado in ("esq", "dir"):
        x0 = esquerda if lado == "esq" else esquerda + centro_w - costura
        pedaco = tela.crop((x0, 0, x0 + costura, lh))
        borrado = pedaco.filter(ImageFilter.GaussianBlur(costura * 0.22))
        mascara = Image.linear_gradient("L").rotate(-90, expand=True).resize((costura, lh))
        if lado == "dir":
            mascara = ImageOps.mirror(mascara)
        tela.paste(Image.composite(borrado, pedaco, mascara), (x0, 0))

    # vinheta discreta: puxa o olho para o centro e esconde o que foi esticado
    rampa = Image.new("L", (lw, 1))
    pixels = rampa.load()
    for x in range(lw):
        borda = min(x, lw - 1 - x) / max(1, esquerda or 1)
        pixels[x, 0] = int(255 * min(1.0, 0.72 + 0.28 * min(1.0, borda)))
    rampa = rampa.resize((lw, lh))
    return Image.composite(tela, Image.eval(tela, lambda v: int(v * 0.86)), rampa)


def main() -> None:
    if not REF.exists():
        raise SystemExit(f"pasta {REF} não encontrada")

    for arquivo, destino, foco in MAPA:
        origem = REF / arquivo
        if not origem.exists():
            print("faltando", arquivo)
            continue

        im = ImageOps.exif_transpose(Image.open(origem)).convert("RGB")
        if destino in LARGA:
            saida = OUT / destino
            saida.parent.mkdir(parents=True, exist_ok=True)
            alargar(im, CAMPANHA_LARGA, margem_topo=foco).save(
                saida, "JPEG", quality=86, optimize=True, progressive=True
            )
            print("ok", destino, CAMPANHA_LARGA, "(alargada)")
            continue
        if destino in MOBILE:
            alvo = CAMPANHA_MOBILE
        elif destino in EDITORIAL:
            alvo = (1400, 1750)
        else:
            alvo = PECA

        saida = OUT / destino
        saida.parent.mkdir(parents=True, exist_ok=True)
        recortar(im, alvo, foco).save(
            saida, "JPEG", quality=84, optimize=True, progressive=True
        )
        print("ok", destino, alvo)


if __name__ == "__main__":
    main()
