# Links de download dos vídeos

## ✅ Estável enquanto a sessão vive (servidor do sandbox, porta 8080)

| Vídeo | Link | O que faz |
| --- | --- | --- |
| Motor boxer | `http://localhost:8080/boxer-10s.mp4` | baixa o MP4 (Content-Disposition: attachment) |
| Motor boxer (tocar) | `http://localhost:8080/boxer-10s.mp4?view=1` | abre no navegador tocando |
| A Lua | `http://localhost:8080/lua-10s.mp4` | baixa o MP4 |
| Galeria | `http://localhost:8080/` | página com os dois players + botões |

O preview da sessão expõe essa porta em `https://8080-<sandbox-id>.e2b.app/` — use o painel de
preview do Arena para abrir a galeria e clicar em **Baixar MP4**. Se o servidor cair:
`python3 videos/serve-download.py 8080`.

## ⚠️ Por que o link do GitHub não funciona

1. O repositório é **privado** → não existe download anônimo. Toda URL precisa de login (ou de um
   token de curta duração).
2. As URLs `raw.githubusercontent.com/...?token=...` geradas pela API **expiram em minutos**.
   Colar essa URL na conversa/Release faz o link morrer rápido — foi exatamente o que aconteceu.
3. `uploads.github.com` está **bloqueado na rede do sandbox** (TLS cortado), então não é possível
   anexar o MP4 como asset de Release (que geraria um link permanente `releases/download/...`).

### Alternativas permanentes (dependem de você)

- **Tornar o repositório público** (Settings → General → Danger Zone → Change visibility). Aí os
  links `https://github.com/Gostodebbkfe/remotion-3/raw/arena/39d1ec69-remotion-3/videos/boxer/download/boxer-10s.mp4`
  funcionam para qualquer pessoa, sem login e sem expirar. Eu refaço o Release com asset em seguida.
- **Usar o "Download" da página de preview** do Arena (o arquivo já está no workspace e é a via
  mais direta aqui).

## Arquivos no workspace

- `videos/boxer/download/boxer-10s.mp4`
- `videos/lua/download/lua-10s.mp4`
