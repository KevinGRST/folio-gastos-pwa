const fs = require("fs");
const path = require("path");
const { createCanvas } = require("@napi-rs/canvas");

const OUTPUT_DIR = path.join(__dirname, "public", "icons");
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

function generateIcon(size) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext("2d");

    // 1. Fondo carbón (#141414)
    ctx.fillStyle = "#141414";
    ctx.fillRect(0, 0, size, size);

    // 2. Marco estructural interior (respeta la zona segura para iconos maskable)
    const inset = Math.round(size * 0.14);
    const innerSize = size - inset * 2;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = Math.max(1, Math.round(size * 0.004));
    ctx.strokeRect(inset, inset, innerSize, innerSize);

    // 3. Barra vertical de acento índigo (#6366F1)
    const accentWidth = Math.max(3, Math.round(size * 0.016));
    const accentHeight = Math.round(size * 0.28);
    const startX = Math.round(size * 0.26);
    const centerY = Math.round(size / 2);

    ctx.fillStyle = "#6366F1";
    ctx.fillRect(startX, centerY - accentHeight / 2, accentWidth, accentHeight);

    // 4. Monograma principal "FOLIO"
    const textX = startX + accentWidth + Math.round(size * 0.045);
    ctx.fillStyle = "#F4F4F5";
    ctx.font = `700 ${Math.round(size * 0.135)}px sans-serif`;
    ctx.textBaseline = "alphabetic";
    ctx.fillText("FOLIO", textX, centerY - Math.round(size * 0.01));

    // 5. Subíndice técnico "// 01"
    ctx.fillStyle = "#818CF8";
    ctx.font = `600 ${Math.round(size * 0.085)}px monospace`;
    ctx.fillText("// 01", textX, centerY + Math.round(size * 0.105));

    // Guardar archivo PNG
    const filePath = path.join(OUTPUT_DIR, `icon-${size}x${size}.png`);
    fs.writeFileSync(filePath, canvas.toBuffer("image/png"));
    console.log(`Generado: ${filePath}`);
}

generateIcon(192);
generateIcon(512);