import { readFileSync, writeFileSync } from "node:fs";
import { analisar, relatorioTexto, type Entrada } from "./nucleo.ts";
import { demo } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { servir, PORTA } from "./servidor.ts";

const args = process.argv.slice(2);
const comando = args[0];

function uso(): void {
  console.log(`ARA 215 · Voluntariado Conectado — encontrar causas e coordenar voluntários

Uso:
  ara215 demo                     escala de demonstração (offline, fictícia)
  ara215 escalar <arquivo.json>   escala causas+voluntários do arquivo
  ara215 grafico [saida.svg]      gera o gráfico por causa (padrão: assets/grafico.svg)
  ara215 serve                    sobe a UI em 127.0.0.1:${PORTA}
  ara215 --version                versão`);
}

try {
  if (comando === "demo") {
    process.stdout.write(relatorioTexto(demo()));
  } else if (comando === "escalar") {
    if (!args[1]) { console.error("uso: ara215 escalar <arquivo.json>"); process.exit(2); }
    const entrada = JSON.parse(readFileSync(args[1], "utf-8")) as Entrada;
    process.stdout.write(relatorioTexto(analisar(entrada)));
  } else if (comando === "grafico") {
    const saida = args[1] ?? "assets/grafico.svg";
    const svg = graficoSvg(demo());
    if (saida === "-") process.stdout.write(svg);
    else { writeFileSync(saida, svg); console.log(`gráfico escrito em ${saida}`); }
  } else if (comando === "serve") {
    servir();
  } else if (comando === "--version" || comando === "-V") {
    console.log("ara215 1.0.0");
  } else {
    uso();
  }
} catch (e) {
  console.error("erro:", e instanceof Error ? e.message : e);
  process.exit(1);
}
