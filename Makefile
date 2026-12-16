# ARA 215 — Voluntariado Conectado
.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara215 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara215 demo

grafico:
	./bin/ara215 grafico assets/grafico.svg

serve:
	./bin/ara215 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara215 grafico /tmp/ara215-grafico-check.svg
	diff assets/grafico.svg /tmp/ara215-grafico-check.svg
	./bin/ara215 demo > /dev/null
	./bin/ara215 escalar exemplo/causas.json > /dev/null

clean:
	rm -rf node_modules dist
