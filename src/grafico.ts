import type { Relatorio } from "./nucleo.ts";

// Gráfico SVG determinístico: ocupação das vagas por causa.
export function graficoSvg(r: Relatorio): string {
  const barras = r.causas.map((c, i) => {
    const y = 118 + i * 56;
    const largura = Math.min(420, c.ocupacao_pct * 4.2);
    const cor = c.critica ? "#fb7185" : "#a3e635";
    const titulo = c.titulo.length > 26 ? c.titulo.slice(0, 25) + "…" : c.titulo;
    return `<text x="40" y="${y + 18}" fill="#ecfdf5" font-size="16">${titulo}</text>` +
      `<rect x="240" y="${y}" width="420" height="24" rx="12" fill="#ffffff14"/>` +
      `<rect x="240" y="${y}" width="${largura.toFixed(0)}" height="24" rx="12" fill="${cor}"/>` +
      `<text x="676" y="${y + 18}" fill="#bef264" font-size="16" font-weight="bold">${c.ocupacao_pct}%</text>`;
  }).join("");
  const altura = 150 + r.causas.length * 56;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${altura}" viewBox="0 0 760 ${altura}">` +
    `<rect width="760" height="${altura}" rx="24" fill="#04211d"/>` +
    `<text x="40" y="52" fill="#ecfdf5" font-size="26" font-weight="bold" font-family="sans-serif">ARA 215 · Voluntariado Conectado</text>` +
    `<text x="40" y="82" fill="#5eead4" font-size="16" font-family="sans-serif">vagas preenchidas por causa (demo) · ${r.total_preenchidas}/${r.total_vagas} no total</text>` +
    `<g font-family="sans-serif">${barras}</g></svg>\n`;
}
