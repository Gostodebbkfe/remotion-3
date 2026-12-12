// Garante que o Chromium empacotado (@sparticuz/chromium) e suas libs (NSS + SwiftShader WebGL)
// estejam extraídos em /tmp com um wrapper executável configurando LD_LIBRARY_PATH.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const BIN_DIR = path.resolve("node_modules/@sparticuz/chromium/bin");
const CHROMIUM_BIN = "/tmp/chromium";
const LIB_DIR = "/tmp/chr_libs";
const SWIFT_DIR = "/tmp/chr_swift";
const WRAPPER = "/tmp/chromium-wrap";

function extractTarBr(srcBr, destDir, sentinel) {
  if (fs.existsSync(sentinel)) return;
  fs.mkdirSync(destDir, { recursive: true });
  const raw = zlib.brotliDecompressSync(fs.readFileSync(srcBr));
  const tmpTar = `${destDir}.tar`;
  fs.writeFileSync(tmpTar, raw);
  execSync(`tar -xf "${tmpTar}" -C "${destDir}"`);
  fs.unlinkSync(tmpTar);
}

export async function ensureChromium() {
  if (!fs.existsSync(CHROMIUM_BIN)) {
    const raw = zlib.brotliDecompressSync(fs.readFileSync(path.join(BIN_DIR, "chromium.br")));
    fs.writeFileSync(CHROMIUM_BIN, raw);
    fs.chmodSync(CHROMIUM_BIN, 0o755);
  }
  extractTarBr(path.join(BIN_DIR, "al2023.tar.br"), LIB_DIR, path.join(LIB_DIR, "lib/libnss3.so"));
  extractTarBr(path.join(BIN_DIR, "swiftshader.tar.br"), SWIFT_DIR, path.join(SWIFT_DIR, "libvk_swiftshader.so"));

  // ANGLE procura libEGL/libGLESv2/libvk_swiftshader/vk_swiftshader_icd.json junto ao binário /tmp/chromium
  for (const f of fs.readdirSync(SWIFT_DIR)) {
    const dst = path.join("/tmp", f);
    if (!fs.existsSync(dst)) fs.copyFileSync(path.join(SWIFT_DIR, f), dst);
  }
  const icdAbs = JSON.stringify({
    file_format_version: "1.0.0",
    ICD: { library_path: path.join(SWIFT_DIR, "libvk_swiftshader.so"), api_version: "1.0.5" },
  });
  fs.writeFileSync(path.join(SWIFT_DIR, "vk_swiftshader_icd.json"), icdAbs);
  fs.writeFileSync("/tmp/vk_swiftshader_icd.json", icdAbs);

  const script = `#!/usr/bin/env bash
export LD_LIBRARY_PATH="${LIB_DIR}/lib:${LIB_DIR}:${SWIFT_DIR}:\${LD_LIBRARY_PATH:-}"
export VK_ICD_FILENAMES="${SWIFT_DIR}/vk_swiftshader_icd.json"
exec "${CHROMIUM_BIN}" --no-sandbox --disable-setuid-sandbox --disable-dev-shm-usage --ignore-gpu-blocklist --enable-unsafe-swiftshader "$@"
`;
  fs.writeFileSync(WRAPPER, script, { mode: 0o755 });
  return WRAPPER;
}

export const CHROMIUM_OPTIONS = {
  gl: process.env.REMOTION_GL ?? "swangle",
  disableWebSecurity: false,
  enableMultiProcessOnLinux: false,
};
