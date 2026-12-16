<p align="center"><img src="assets/demo.gif" alt="ARA 215 em ação: cartões de causas com escala de turnos" width="820"></p>

<p align="center"><img src="assets/logo.svg" alt="Logo ARA 215" width="120"></p>

# ARA 215 · Voluntariado Conectado

**Encontrar causas e coordenar voluntários — a escala se monta sozinha, as pessoas continuam no centro.**

O ARA 215 casa voluntários com turnos de causas respeitando área de interesse,
dias disponíveis, um turno por dia e o teto de horas semanais de cada pessoa.
O algoritmo é determinístico e distribui em rodadas (quem já pegou um turno espera
a próxima rodada), sinaliza causas críticas com menos de 50% das vagas preenchidas
e lista quem ficou sem alocação — com o motivo, para você chamar para conversar.
Roda 100% local, em TypeScript no Node 22+ sem nenhuma dependência.

## O que faz

- **Escala automática e justa** — rodadas de alocação para o turno compatível mais vazio.
- **Regras respeitadas** — área, dia da semana, um turno por dia, teto de horas/semana.
- **Causas críticas** — abaixo de 50% de ocupação, marcadas para divulgação.
- **Sem alocação com motivo** — área sem causa, dias incompatíveis ou vagas cheias.
- **UI própria** — teal escuro com lima neon, cartões de causas com percentual grande,
  escala de turnos com vagas livres tracejadas e pílulas para filtrar por área.

<p align="center"><img src="assets/print.png" alt="Interface do ARA 215: cartões de causas e turnos" width="820"></p>

## Demo (saída real, determinística e offline)

```text
$ ./bin/ara215 demo
🤝 Voluntariado Conectado — Rede Solidária Girassol (fictícia)
12/34 vaga(s) preenchida(s) (35%)

Cartões de causas e escala de turnos:

🔴 Cozinha comunitária [alimentacao] — 4/14 (29%) · CRÍTICA: precisa de divulgação
    seg 09:00 (3h) — 2/4: Ana (fictícia), Elisa (fictícia)
    qua 09:00 (3h) — 1/4: Ana (fictícia)
    sab 08:00 (4h) — 1/6: Bruno (fictício)

🟢 Reforço escolar no contraturno [educacao] — 3/6 (50%)
    ter 14:00 (2h) — 1/3: Clara (fictícia)
    qui 14:00 (2h) — 2/3: Gabi (fictícia), Clara (fictícia)

🔴 Horta e compostagem [meio-ambiente] — 3/10 (30%) · CRÍTICA: precisa de divulgação
    sab 07:30 (3h) — 2/5: Diego (fictício), Fábio (fictício)
    dom 07:30 (3h) — 1/5: Diego (fictício)

🟢 Acompanhamento de idosos [saude] — 2/4 (50%)
    sex 15:00 (2h) — 2/4: Elisa (fictícia), Gabi (fictícia)

Voluntários sem alocação (chamar para conversar):
  · Heitor (fictício): nenhuma causa nas áreas de interesse (esporte)

Horas por voluntário: Ana (fictícia) 6h/2 turno(s) · Bruno (fictício) 4h/1 turno(s) · Clara (fictícia) 4h/2 turno(s) · Diego (fictício) 6h/2 turno(s) · Elisa (fictícia) 5h/2 turno(s) · Fábio (fictício) 3h/1 turno(s) · Gabi (fictícia) 4h/2 turno(s) · Heitor (fictício) 0h/0 turno(s)```

<p align="center"><img src="assets/grafico.svg" alt="Vagas preenchidas por causa" width="640"></p>

## Como rodar

Pré-requisito: Node 22+ (type stripping nativo; nada é instalado).

```bash
./bin/ara215 demo                        # escala de demonstração fictícia
./bin/ara215 escalar exemplo/causas.json
./bin/ara215 grafico assets/grafico.svg  # ocupação por causa (determinístico)
./bin/ara215 serve                       # UI em http://127.0.0.1:2150
make check                               # testes + gráfico com diff + demo + exemplo
```

Formato de entrada: JSON com `comunidade`, `causas` (`id`, `titulo`, `area`,
`turnos` com `dia` seg..dom, `hora`, `duracao_h`, `vagas`) e `voluntarios`
(`nome`, `areas`, `dias`, `horas_semana`). Veja `exemplo/causas.json`.

## API local (só 127.0.0.1:2150)

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara215","porta":2150}` |
| `GET /api/demo` | escala da demo em JSON |
| `POST /api/escalar` | corpo = JSON de causas+voluntários; devolve a escala completa |

## Testes

```bash
node --test tests/*.test.ts   # totais, tetos/dias/áreas, sem alocação,
                              # causas críticas, determinismo e servidor
```

## Privacidade

Tudo roda na sua máquina: servidor só em `127.0.0.1`, sem CDN, sem telemetria,
sem enviar nomes ou contatos para nuvem nenhuma. Pessoas da demo são fictícias.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
