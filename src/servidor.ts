import { createServer, type Server } from "node:http";
import { analisar, type Entrada } from "./nucleo.ts";
import { demo } from "./demo.ts";
import { PAGINA } from "./pagina.ts";

export const PORTA = 2150;

export function criarServidor(): Server {
  return createServer((req, res) => {
    const rota = (req.url ?? "/").split("?")[0];
    const json = (status: number, corpo: unknown) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(corpo));
    };
    if (req.method === "GET" && rota === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(PAGINA);
    } else if (req.method === "GET" && rota === "/api/health") {
      json(200, { ok: true, agente: "ara215", porta: PORTA });
    } else if (req.method === "GET" && rota === "/api/demo") {
      json(200, demo());
    } else if (req.method === "POST" && rota === "/api/escalar") {
      let corpo = "";
      req.on("data", (p) => { corpo += p; if (corpo.length > 1_000_000) req.destroy(); });
      req.on("end", () => {
        try {
          json(200, analisar(JSON.parse(corpo) as Entrada));
        } catch (e) {
          json(400, { erro: e instanceof Error ? e.message : String(e) });
        }
      });
    } else {
      json(404, { erro: "rota não encontrada" });
    }
  });
}

export function servir(): void {
  criarServidor().listen(PORTA, "127.0.0.1", () => {
    console.log(`🤝 ARA 215 · Voluntariado Conectado em http://127.0.0.1:${PORTA} (só local, Ctrl+C para parar)`);
  });
}
