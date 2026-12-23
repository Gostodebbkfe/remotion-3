// Crítico visual: segunda chamada independente a um modelo com visão via OpenAI Responses API.
// Uso: OPENAI_API_KEY=... node scripts/visual-critic.mjs
// Opcional: VISUAL_REVIEW_MODEL define o modelo com suporte a imagens.
import { readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "out");
const stillDir = path.join(outDir, "stills");
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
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

const contentParts = [{ type: "input_text", text: prompt }];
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
for (const file of files.slice(0, 24)) {
  const bytes = await readFile(file);
  contentParts.push({
    type: "input_image",
    image_url: `data:image/png;base64,${bytes.toString("base64")}`,
    detail: "high",
  });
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
