import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, mascarar, relatorioTexto } from "../src/nucleo.ts";
import { demo, DEMO_ENTRADA } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";

test("demo: totais e ocupação", () => {
  const r = demo();
  assert.equal(r.total_vagas, 34);
  assert.ok(r.total_preenchidas > 0 && r.total_preenchidas <= r.total_vagas);
  assert.equal(r.ocupacao_pct, Math.round((r.total_preenchidas / 34) * 100));
});

test("respeita teto de horas, um turno por dia e vagas", () => {
  const r = demo();
  const entrada = new Map(DEMO_ENTRADA.voluntarios.map((v) => [v.nome, v]));
  for (const h of r.horas_por_voluntario) {
    assert.ok(h.horas <= entrada.get(h.nome)!.horas_semana, `${h.nome} estourou horas`);
  }
  for (const c of r.causas) {
    for (const t of c.turnos) {
      assert.ok(t.escalados.length <= t.vagas);
      assert.equal(new Set(t.escalados).size, t.escalados.length);
      for (const nome of t.escalados) {
        assert.ok(entrada.get(nome)!.areas.includes(c.area), `${nome} fora da área`);
        assert.ok(entrada.get(nome)!.dias.includes(t.dia), `${nome} fora do dia`);
      }
    }
  }
});

test("sem alocação com motivo (área inexistente)", () => {
  const r = demo();
  const heitor = r.sem_alocacao.find((s) => s.nome.startsWith("Heitor"));
  assert.ok(heitor && heitor.motivo.includes("esporte"));
});

test("causa crítica abaixo de 50% e determinismo", () => {
  const r = demo();
  for (const c of r.causas) assert.equal(c.critica, c.ocupacao_pct < 50);
  assert.equal(relatorioTexto(demo()), relatorioTexto(demo()));
  assert.equal(graficoSvg(demo()), graficoSvg(demo()));
  assert.ok(relatorioTexto(r).includes("Voluntariado Conectado"));
});

test("mascaramento e erros descritivos", () => {
  assert.equal(mascarar("link?token=abc123"), "link?token=••••");
  assert.throws(() => analisar({ comunidade: "x", causas: [], voluntarios: [] }), /causa/);
  assert.throws(() => analisar({
    comunidade: "x",
    causas: [{ id: "C", titulo: "t", area: "a", turnos: [{ id: "T", dia: "funday", hora: "09:00", duracao_h: 2, vagas: 1 }] }],
    voluntarios: [{ nome: "V", areas: ["a"], dias: ["seg"], horas_semana: 4 }],
  }), /dia inválido/);
});
