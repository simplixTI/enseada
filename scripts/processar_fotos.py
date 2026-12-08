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
CAMPANHA_LARGA = (2400, 1350)  # abertura de tela cheia, 16:9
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
    ("f8.png", "macacao-ilha/azul-1.jpg", 0.40),
    # Conjunto Orla
    ("f15.png", "conjunto-orla/vermelho-1.jpg", 0.42),
    ("f13.png", "macacao-ilha/areia-1.jpg", 0.40),
    ("f5.png", "macacao-ilha/preto-3.jpg", 0.45),
    # Top Laço
    ("f17.png", "top-laco/azul-1.jpg", 0.40),
    # Camisa Linho
    ("f6.png", "camisa-linho/areia-1.jpg", 0.38),
    # Blusa Kimono
    ("f11.png", "blusa-kimono/azul-1.jpg", 0.42),
    ("f12.png", "blusa-kimono/areia-1.jpg", 0.40),
    # Calça Pantalona
    ("f6.png", "calca-pantalona/chocolate-1.jpg", 0.62),
    ("f12.png", "calca-pantalona/branco-1.jpg", 0.62),
    ("f11.png", "calca-pantalona/preto-1.jpg", 0.62),
    # Calça Flare
    ("f2.png", "calca-flare/jeans-1.jpg", 0.66),
    # Kimono Longo
    ("f14.png", "kimono-longo/salvia-1.jpg", 0.48),
    # Braceletes
    ("f7.png", "bracelete-maresia/marfim-1.jpg", 0.50),
    # Campanha
    ("hero.png", "campanha/abertura.jpg", 0.50),
    ("hero.png", "campanha/abertura-mobile.jpg", 0.50),
    ("f6.png", "campanha/look-editorial.jpg", 0.40),
]

# destinos que usam outra proporção
LARGA = {"campanha/abertura.jpg"}
MOBILE = {"campanha/abertura-mobile.jpg"}
EDITORIAL = {"campanha/look-editorial.jpg"}


# onde fica o assunto na horizontal (0 = esquerda, 1 = direita)
FOCO_X: dict[str, float] = {"campanha/abertura-mobile.jpg": 0.80}


def recortar(
    im: Image.Image, alvo: tuple[int, int], foco: float, foco_x: float = 0.5
) -> Image.Image:
    """Recorta no formato pedido respeitando o ponto de interesse."""
    lw, lh = alvo
    razao = lw / lh
    w, h = im.size
    if w / h > razao:  # sobra largura
        nova_w = int(round(h * razao))
        x = int(round((w - nova_w) * foco_x))
        x = max(0, min(w - nova_w, x))
        caixa = (x, 0, x + nova_w, h)
    else:  # sobra altura
        nova_h = int(round(w / razao))
        y = int(round((h - nova_h) * foco))
        y = max(0, min(h - nova_h, y))
        caixa = (0, y, w, y + nova_h)
    return im.crop(caixa).resize(alvo, Image.LANCZOS)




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
            alvo = CAMPANHA_LARGA
        elif destino in MOBILE:
            alvo = CAMPANHA_MOBILE
        elif destino in EDITORIAL:
            alvo = (1400, 1750)
        else:
            alvo = PECA

        saida = OUT / destino
        saida.parent.mkdir(parents=True, exist_ok=True)
        recortar(im, alvo, foco, FOCO_X.get(destino, 0.5)).save(
            saida, "JPEG", quality=86, optimize=True, progressive=True
        )
        print("ok", destino, alvo)


if __name__ == "__main__":
    main()
