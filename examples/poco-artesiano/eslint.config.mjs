// Configuração ESLint (flat) do template Remotion — o package.json já declarava
// o script `lint` e a dependência @remotion/eslint-config-flat, mas o arquivo
// de configuração não veio no ZIP; sem ele o eslint nem iniciava.
import { config } from "@remotion/eslint-config-flat";

export default config;
