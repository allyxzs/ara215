import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";
import { DEMO_ENTRADA } from "../src/demo.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((ok) => servidor.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => servidor.close());

test("health, demo, página e POST escalar", async () => {
  const health = await (await fetch(`${base}/api/health`)).json() as any;
  assert.deepEqual(health, { ok: true, agente: "ara215", porta: 2150 });
  const demo = await (await fetch(`${base}/api/demo`)).json() as any;
  assert.equal(demo.total_vagas, 34);
  const pagina = await (await fetch(`${base}/`)).text();
  assert.ok(pagina.includes("Voluntariado") && pagina.includes("cartoes"));
  const post = await fetch(`${base}/api/escalar`, {
    method: "POST", body: JSON.stringify(DEMO_ENTRADA),
  });
  assert.equal(post.status, 200);
  const ruim = await fetch(`${base}/api/escalar`, { method: "POST", body: "{quebrado" });
  assert.equal(ruim.status, 400);
});
