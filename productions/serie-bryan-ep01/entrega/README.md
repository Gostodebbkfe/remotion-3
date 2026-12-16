# EP01 — "O dia em que tudo parou" · entrega do MP4 via GitHub

Este diretório contém o **vídeo final do EP01 dividido em 3 partes byte-exatas** para
disponibilização no GitHub.

**Por que dividido:** o arquivo original tem **146.781.673 bytes (146,8 MB)**, acima do
limite de **100 MB por arquivo** do Git/GitHub. Os canais alternativos de upload
(release assets em `uploads.github.com` e Git LFS via S3) estão bloqueados pela rede do
ambiente de produção, de modo que o único caminho seguro de publicação é o `git push`
normal — com arquivos abaixo do limite recomendado de 50 MB.

**Nada foi re-renderizado, alterado ou apagado:** as partes são o arquivo original cortado
com `split -n 3` (concatenação = original exato).

## Arquivo original

| Campo | Valor |
|-------|-------|
| Nome | `ep01-final.mp4` |
| Tamanho | 146.781.673 bytes (146,8 MB) |
| sha256 | `8ed9a372e008759948300717c646ccf2fe7bd2a3de8eb7e0e9ca6e3536b2c0b2` |
| Especificações | 80,500 s · 2415 frames · 30 fps · 1080×1920 · H.264 + AAC 48 kHz |
| Origem do render | `examples/poco-artesiano/out/ep01-final.mp4` (artefato, não rastreado no Git) |
| Branch / commit | `arena/b4e0a6ed-remotion-3` |

## Partes (nesta ordem)

| Parte | Tamanho | sha256 |
|-------|---------|--------|
| `ep01-final.mp4.part-1of3` | 48.927.224 | `92bca1baa5413b5a59898a304de9c9841518921e5c1091394262c7e424eda4da` |
| `ep01-final.mp4.part-2of3` | 48.927.224 | `be9d53f3803cfda4783d3caad57f7ea8d732539826cc1aa041f49a015733854d` |
| `ep01-final.mp4.part-3of3` | 48.927.225 | `105d6b8fba10587ae6c72fc34d98442f99c893271bb48a6317dd581da122bf01` |

## Links diretos (raw)

Base: `https://github.com/Gostodebbkfe/remotion-3/raw/arena/b4e0a6ed-remotion-3/productions/serie-bryan-ep01/entrega/`

- `ep01-final.mp4.part-1of3`
- `ep01-final.mp4.part-2of3`
- `ep01-final.mp4.part-3of3`

(Ex.: `…/dist/ep01-final.mp4.part-1of3` — segue o redirect para `raw.githubusercontent.com`.)

## Re montagem

```bash
cat ep01-final.mp4.part-1of3 ep01-final.mp4.part-2of3 ep01-final.mp4.part-3of3 > ep01-final.mp4
sha256sum ep01-final.mp4
# deve resultar em:
# 8ed9a372e008759948300717c646ccf2fe7bd2a3de8eb7e0e9ca6e3536b2c0b2
```

Após a conferência do hash, o `ep01-final.mp4` é idêntico ao original validado
(ffprobe: 80,500 s · 1080×1920 · 30 fps; silêncio absoluto [47,7–49,2 s] em 72.000
amostras sem nenhuma não-zero).
