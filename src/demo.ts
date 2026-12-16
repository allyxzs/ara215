import { analisar, type Entrada, type Relatorio } from "./nucleo.ts";

export const DEMO_ENTRADA: Entrada = {
  comunidade: "Rede Solidária Girassol (fictícia)",
  causas: [
    { id: "C1", titulo: "Cozinha comunitária", area: "alimentacao", turnos: [
      { id: "T1", dia: "seg", hora: "09:00", duracao_h: 3, vagas: 4 },
      { id: "T2", dia: "qua", hora: "09:00", duracao_h: 3, vagas: 4 },
      { id: "T3", dia: "sab", hora: "08:00", duracao_h: 4, vagas: 6 },
    ]},
    { id: "C2", titulo: "Reforço escolar no contraturno", area: "educacao", turnos: [
      { id: "T4", dia: "ter", hora: "14:00", duracao_h: 2, vagas: 3 },
      { id: "T5", dia: "qui", hora: "14:00", duracao_h: 2, vagas: 3 },
    ]},
    { id: "C3", titulo: "Horta e compostagem", area: "meio-ambiente", turnos: [
      { id: "T6", dia: "sab", hora: "07:30", duracao_h: 3, vagas: 5 },
      { id: "T7", dia: "dom", hora: "07:30", duracao_h: 3, vagas: 5 },
    ]},
    { id: "C4", titulo: "Acompanhamento de idosos", area: "saude", turnos: [
      { id: "T8", dia: "sex", hora: "15:00", duracao_h: 2, vagas: 4 },
    ]},
  ],
  voluntarios: [
    { nome: "Ana (fictícia)", areas: ["alimentacao", "educacao"], dias: ["seg", "qua", "sab"], horas_semana: 8 },
    { nome: "Bruno (fictício)", areas: ["alimentacao"], dias: ["sab", "dom"], horas_semana: 4 },
    { nome: "Clara (fictícia)", areas: ["educacao"], dias: ["ter", "qui"], horas_semana: 4 },
    { nome: "Diego (fictício)", areas: ["meio-ambiente"], dias: ["sab", "dom"], horas_semana: 6 },
    { nome: "Elisa (fictícia)", areas: ["saude", "alimentacao"], dias: ["sex", "seg"], horas_semana: 5 },
    { nome: "Fábio (fictício)", areas: ["meio-ambiente", "alimentacao"], dias: ["sab"], horas_semana: 3 },
    { nome: "Gabi (fictícia)", areas: ["educacao", "saude"], dias: ["qui", "sex"], horas_semana: 4 },
    { nome: "Heitor (fictício)", areas: ["esporte"], dias: ["sab"], horas_semana: 3 },
  ],
};

export function demo(): Relatorio {
  return analisar(DEMO_ENTRADA);
}
