# Vídeo pronto — links de download direto

Arquivo: `lua-10s.mp4` — 10,00 s · 1080×1920 (9:16) · 30 fps · H.264 High + AAC 48 kHz ·
3,4 MB · −14 LUFS · `+faststart`.

## 1) GitHub — link permanente (recomendado para guardar/compartilhar)

Repositório **privado**: só abre com uma conta que tenha acesso a `Gostodebbkfe/remotion-3`
(ou tornando o repositório público).

- **Página do arquivo (botão Download, 1 clique depois do login):**
  https://github.com/Gostodebbkfe/remotion-3/blob/arena/39d1ec69-remotion-3/videos/lua/download/lua-10s.mp4
- **Download direto do MP4 (link assinado, expira em poucas horas):** gere com

  ```bash
  curl -sS -H "Authorization: Bearer $GITHUB_TOKEN" \
    "https://api.github.com/repos/Gostodebbkfe/remotion-3/contents/videos/lua/download/lua-10s.mp4?ref=arena/39d1ec69-remotion-3" \
    | python3 -c 'import json,sys; print(json.load(sys.stdin)["download_url"])'
  ```

  A URL gerada (`https://raw.githubusercontent.com/.../lua-10s.mp4?token=...`) devolve o MP4
  direto — comprovado abrindo o link e baixando (SHA do arquivo idêntico).
- **Release com o link assinado atualizado:** página `lua10-video-entrega`
  (o Release `lua-10s-v1` foi criado, mas a **rede do sandbox bloqueia `uploads.github.com`**, então
  não foi possível anexar o MP4 como asset do release).

## 2) Servidor imediato do sandbox (funciona enquanto a sessão está viva)

O preview do sandbox mostra a página com **botão ⬇ Baixar MP4** e player:

- `serve-download.py` (na pasta `videos/lua/`) serve `download/lua-10s.mp4` com
  `Content-Disposition: attachment`, suporte a Range (206) e CORS liberado.
- Para reiniciar: `python3 videos/lua/serve-download.py 8080`.
- `GET /lua-10s.mp4` baixa; `GET /lua-10s.mp4?view=1` só toca no navegador.

## 3) Arquivo no editor (sem internet)

`videos/lua/download/lua-10s.mp4` — aberto no visualizador do editor; use **baixar/salvar** do
visualizador.

## Próprio projeto / regenerar

```bash
cd videos/lua/video
npm install
bash scripts/build.sh          # bundle → 300 frames → áudio mixado → MP4 (caminho deste sandbox)
# ou, em máquina com rede livre:
npx remotion render Lua10s ../download/lua-10s.mp4
```
