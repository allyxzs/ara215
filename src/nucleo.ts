// Núcleo do Voluntariado Conectado: casa voluntários com turnos de
// causas respeitando área de interesse, disponibilidade e teto de
// horas semanais. Determinístico e 100% local.

export interface TurnoEntrada {
  id: string; dia: string; hora: string; duracao_h: number; vagas: number;
}
export interface CausaEntrada {
  id: string; titulo: string; area: string; turnos: TurnoEntrada[];
}
export interface VoluntarioEntrada {
  nome: string; areas: string[]; dias: string[]; horas_semana: number; contato?: string;
}
export interface Entrada {
  comunidade: string; causas: CausaEntrada[]; voluntarios: VoluntarioEntrada[];
}
export interface TurnoEscalado extends TurnoEntrada {
  escalados: string[]; vagas_restantes: number; ocupacao_pct: number;
}
export interface CausaEscalada {
  id: string; titulo: string; area: string; turnos: TurnoEscalado[];
  vagas: number; preenchidas: number; ocupacao_pct: number; critica: boolean;
}
export interface Relatorio {
  comunidade: string; causas: CausaEscalada[];
  total_vagas: number; total_preenchidas: number; ocupacao_pct: number;
  sem_alocacao: { nome: string; motivo: string }[];
  horas_por_voluntario: { nome: string; horas: number; turnos: number }[];
}

export function mascarar(texto: string): string {
  return texto.replace(/(token|senha|secret|api_key|chave)=[^\s&]+/gi, "$1=••••");
}

const DIAS = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"];

export function analisar(entrada: Entrada): Relatorio {
  if (!entrada.causas?.length) throw new Error("informe ao menos uma causa");
  if (!entrada.voluntarios?.length) throw new Error("informe ao menos um voluntário");
  for (const c of entrada.causas) {
    if (!c.turnos?.length) throw new Error(`causa ${c.id} sem turnos`);
    for (const t of c.turnos) {
      if (!DIAS.includes(t.dia)) throw new Error(`turno ${t.id}: dia inválido "${t.dia}" (use seg..dom)`);
      if (t.vagas < 0) throw new Error(`turno ${t.id}: vagas negativas`);
    }
  }
  // Estado mutável da escala (cópias, entrada intacta).
  const causas: CausaEscalada[] = entrada.causas.map((c) => ({
    id: c.id, titulo: c.titulo, area: c.area,
    turnos: c.turnos.map((t) => ({ ...t, escalados: [], vagas_restantes: t.vagas, ocupacao_pct: 0 })),
    vagas: 0, preenchidas: 0, ocupacao_pct: 0, critica: false,
  }));
  const horas = new Map<string, { horas: number; turnos: number; diasUsados: Set<string> }>();
  for (const v of entrada.voluntarios) horas.set(v.nome, { horas: 0, turnos: 0, diasUsados: new Set() });

  // Rodadas: em cada rodada, cada voluntário (ordem da entrada) pega o
  // turno compatível mais vazio. Repete até ninguém mais encaixar —
  // distribui em vez de concentrar nos primeiros.
  let mudou = true;
  while (mudou) {
    mudou = false;
    for (const v of entrada.voluntarios) {
      const estado = horas.get(v.nome)!;
      let melhor: { causa: CausaEscalada; turno: TurnoEscalado } | null = null;
      for (const causa of causas) {
        if (!v.areas.includes(causa.area)) continue;
        for (const turno of causa.turnos) {
          if (turno.vagas_restantes <= 0) continue;
          if (!v.dias.includes(turno.dia)) continue;
          if (estado.diasUsados.has(turno.dia)) continue; // um turno por dia
          if (estado.horas + turno.duracao_h > v.horas_semana) continue;
          if (turno.escalados.includes(v.nome)) continue;
          const ocup = turno.vagas === 0 ? 100 : (turno.escalados.length / turno.vagas) * 100;
          const ocupMelhor = melhor === null || melhor.turno.vagas === 0 ? 101
            : (melhor.turno.escalados.length / melhor.turno.vagas) * 100;
          if (melhor === null || ocup < ocupMelhor) melhor = { causa, turno };
        }
      }
      if (melhor) {
        melhor.turno.escalados.push(v.nome);
        melhor.turno.vagas_restantes -= 1;
        estado.horas += melhor.turno.duracao_h;
        estado.turnos += 1;
        estado.diasUsados.add(melhor.turno.dia);
        mudou = true;
      }
    }
  }

  let totalVagas = 0, totalPreenchidas = 0;
  for (const causa of causas) {
    for (const t of causa.turnos) {
      t.ocupacao_pct = t.vagas === 0 ? 100 : Math.round((t.escalados.length / t.vagas) * 100);
      causa.vagas += t.vagas;
      causa.preenchidas += t.escalados.length;
    }
    causa.ocupacao_pct = causa.vagas === 0 ? 100 : Math.round((causa.preenchidas / causa.vagas) * 100);
    causa.critica = causa.ocupacao_pct < 50;
    totalVagas += causa.vagas;
    totalPreenchidas += causa.preenchidas;
  }

  const semAlocacao = entrada.voluntarios
    .filter((v) => horas.get(v.nome)!.turnos === 0)
    .map((v) => {
      const areasExistem = causas.some((c) => v.areas.includes(c.area));
      const motivo = !areasExistem
        ? `nenhuma causa nas áreas de interesse (${v.areas.join(", ")})`
        : "sem turno compatível com dias/horas informados (ou vagas cheias)";
      return { nome: v.nome, motivo };
    });

  return {
    comunidade: entrada.comunidade || "comunidade sem nome",
    causas,
    total_vagas: totalVagas,
    total_preenchidas: totalPreenchidas,
    ocupacao_pct: totalVagas === 0 ? 100 : Math.round((totalPreenchidas / totalVagas) * 100),
    sem_alocacao: semAlocacao,
    horas_por_voluntario: entrada.voluntarios.map((v) => ({
      nome: v.nome, horas: horas.get(v.nome)!.horas, turnos: horas.get(v.nome)!.turnos,
    })),
  };
}

export function relatorioTexto(r: Relatorio): string {
  const linhas: string[] = [
    `🤝 Voluntariado Conectado — ${r.comunidade}`,
    `${r.total_preenchidas}/${r.total_vagas} vaga(s) preenchida(s) (${r.ocupacao_pct}%)`,
    "",
    "Cartões de causas e escala de turnos:",
  ];
  for (const c of r.causas) {
    linhas.push("", `${c.critica ? "🔴" : "🟢"} ${c.titulo} [${c.area}] — ${c.preenchidas}/${c.vagas} (${c.ocupacao_pct}%)${c.critica ? " · CRÍTICA: precisa de divulgação" : ""}`);
    for (const t of c.turnos) {
      linhas.push(`    ${t.dia} ${t.hora} (${t.duracao_h}h) — ${t.escalados.length}/${t.vagas}: ${t.escalados.join(", ") || "ninguém ainda"}`);
    }
  }
  if (r.sem_alocacao.length) {
    linhas.push("", "Voluntários sem alocação (chamar para conversar):");
    for (const s of r.sem_alocacao) linhas.push(`  · ${s.nome}: ${s.motivo}`);
  }
  linhas.push("", "Horas por voluntário: " +
    r.horas_por_voluntario.map((h) => `${h.nome} ${h.horas}h/${h.turnos} turno(s)`).join(" · "));
  return linhas.join("\n") + "\n";
}
