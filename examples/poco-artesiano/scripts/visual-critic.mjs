// Crítico visual: segunda chamada independente a um modelo com visão via OpenAI Responses API.
// Uso: OPENAI_API_KEY=... node scripts/visual-critic.mjs
// Opcional: VISUAL_REVIEW_MODEL define o modelo com suporte a imagens; VISUAL_REVIEW_ROUND informa a rodada.
// --dry-run monta e resume o pedido sem chave e sem chamar a API.
// Usa os quadros extraídos do MP4 (out/mp4-frames/fNNNN.png) quando existem; senão, os stills do timeline.
import { readFile, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "out");
const mp4Dir = path.join(outDir, "mp4-frames");
const stillDir = existsSync(mp4Dir) ? mp4Dir : path.join(outDir, "stills");
const dryRun = process.argv.includes("--dry-run");
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey && !dryRun) {
  console.error("Defina OPENAI_API_KEY para executar o segundo agente crítico visual.");
  process.exit(2);
}
const model = process.env.VISUAL_REVIEW_MODEL || "gpt-4.1";
const contact = path.join(outDir, "visual-review-contact.png");
const files = (await readdir(stillDir))
  .filter((name) => /^f\d+\.png$/i.test(name))
  .sort()
  .map((name) => path.join(stillDir, name));
if (files.length === 0) {
  console.error("Nenhum still encontrado. Execute primeiro: npm run review:visual");
  process.exit(2);
}

const prompt = `Você é o Agente 2: um diretor de animação 3D extremamente exigente e independente.
Esta é uma avaliação visual separada. Não receba nem tente inferir as conclusões do agente executor.
Revise os quadros anexados em ordem cronológica. A primeira imagem é a folha de contato; as demais
são PNGs individuais em resolução maior. Não elogie por educação e não invente defeitos.
Para cada problema, informe frame (use o nome do arquivo quando disponível), cena provável, gravidade
(bloqueador/alto/médio/baixo), evidência visual concreta, impacto na leitura/continuidade e a menor
correção possível. Verifique hierarquia, enquadramento, clipping, objetos flutuantes, interseções,
z-fighting visível, escala, materiais, luz, contraste, legibilidade, sobreposição e continuidade.
Separe defeitos objetivos de preferências subjetivas. Não recomende refazer cenas inteiras.
Termine com até cinco correções priorizadas. Responda em português brasileiro, em Markdown,
com seção "Problemas comprovados", "Preferências subjetivas" e "Correções priorizadas".
Se não houver defeito comprovado, diga isso claramente.`;

// Contexto exigido pelo contrato (VISUAL_REVIEW_AGENT.md): mapa de cenas, roteiro, restrições e rodada.
// Nada da avaliação do Agente 1 entra aqui.
const vo = JSON.parse(await readFile(path.join(root, "src/data/vo.json"), "utf8"));
const gaps = [0.6, 0.55, 0.7, 0.6, 0.6, 0.55, 0.55]; // iguais a src/utils/timing.ts
const starts = [];
let t = 0.45;
["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].forEach((k, i) => {
  starts.push(i === 0 ? 0 : Math.round((t - 0.25) * 30));
  t += vo[k].seconds + (gaps[i] ?? 0);
});
const sceneOf = (frame) => starts.filter((start) => frame >= start).length;
const context = `Rodada em avaliação: ${process.env.VISUAL_REVIEW_ROUND || "não informada"}.
Vídeo: 1080x1920, 30 fps, 1350 frames. Os quadros vêm ${stillDir === mp4Dir ? "do MP4 renderizado" : "do timeline (stills)"}.
Cenas [início, fim): ${starts.map((s, i) => `cena ${i + 1} = [${s}, ${starts[i + 1] ?? 1350})`).join("; ")}.
Restrições: não alterar roteiro, narração, duração, conteúdo científico, as oito cenas nem a identidade visual low-poly.
Você vê quadros parados: julgue movimento apenas pela comparação entre quadros próximos.

ROTEIRO:
${await readFile(path.join(root, "roteiro.md"), "utf8")}`;

const contentParts = [
  { type: "input_text", text: prompt },
  { type: "input_text", text: context },
];
try {
  const contactBytes = await readFile(contact);
  contentParts.push({
    type: "input_image",
    image_url: `data:image/png;base64,${contactBytes.toString("base64")}`,
    detail: "high",
  });
} catch {
  console.warn("Folha de contato ausente; enviando os PNGs individuais.");
}
for (const file of files) {
  const bytes = await readFile(file);
  const frame = Number(path.basename(file).slice(1, -4));
  contentParts.push({ type: "input_text", text: `Frame ${frame} (cena ${sceneOf(frame)}):` });
  contentParts.push({
    type: "input_image",
    image_url: `data:image/png;base64,${bytes.toString("base64")}`,
    detail: "high",
  });
}
if (dryRun) {
  const mb = JSON.stringify(contentParts).length / 1e6;
  console.log(`Pedido montado (não enviado): ${files.length} quadros de ${path.relative(root, stillDir)}, ${mb.toFixed(1)} MB, modelo ${model}.`);
  console.log(contentParts.filter((part) => part.type === "input_text").map((part) => part.text.slice(0, 700)).join("\n---\n"));
  process.exit(0);
}
const response = await fetch("https://api.openai.com/v1/responses", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model,
    input: [{ role: "user", content: contentParts }],
  }),
});
if (!response.ok) {
  console.error("Falha na API de revisão:", response.status, await response.text());
  process.exit(1);
}
const data = await response.json();
const report = (data.output ?? [])
  .flatMap((item) => item.content ?? [])
  .filter((item) => item.type === "output_text")
  .map((item) => item.text)
  .join("\n");
if (!report.trim()) {
  console.error("A API não retornou um relatório textual.");
  process.exit(1);
}
const reportPath = path.join(outDir, "visual-critic-report.md");
await writeFile(reportPath, report + "\n", "utf8");
console.log("Relatório independente do Agente 2 salvo em:", reportPath);
console.log(report);
