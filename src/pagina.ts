// UI: teal escuro com lima, cartões de causas e escala de turnos.
export const PAGINA = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 215 · Voluntariado Conectado</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;color:#ecfdf5;min-height:100vh;
background:radial-gradient(900px 520px at 88% -10%,#134e4a 0,transparent 55%),
radial-gradient(700px 460px at -5% 10%,#36531455 0,transparent 55%),#031a17}
header{padding:26px 32px 4px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
h1{margin:0;font-size:30px;letter-spacing:-.5px}h1 span{color:#a3e635}
.sub{color:#99d5cb;width:100%;margin:2px 0 0}
nav{display:flex;gap:8px;margin-left:auto;flex-wrap:wrap}
nav button{background:#ffffff10;border:1px solid #ffffff26;color:#ccfbf1;border-radius:999px;
padding:8px 18px;font:inherit;cursor:pointer}
nav button.ativo{background:#a3e635;border-color:#a3e635;color:#1a2e05;font-weight:800;
box-shadow:0 0 24px #a3e63555}
main{padding:18px 32px 36px;max-width:1280px;margin:auto}
.resumo{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-bottom:18px}
.grande{font-size:92px;font-weight:850;line-height:.95;letter-spacing:-3px;color:#a3e635}
.vidro{background:linear-gradient(160deg,#ffffff14,#ffffff06);border:1px solid #ffffff22;
border-radius:24px;padding:22px;backdrop-filter:blur(12px)}
.meta{color:#99d5cb;font-size:14px}
.cartoes{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:18px}
.causa{position:relative;overflow:hidden}
.causa::before{content:"";position:absolute;inset:0 0 auto 0;height:6px;
background:linear-gradient(90deg,#2dd4bf,#a3e635)}
.causa.critica::before{background:linear-gradient(90deg,#fb7185,#f59e0b)}
.causa h3{margin:6px 0 2px;font-size:20px}
.chip{display:inline-block;border-radius:999px;padding:2px 11px;font-size:12px;font-weight:700;
background:#a3e63526;color:#bef264}
.chip.crit{background:#fb718526;color:#fda4af}
.anel{float:right;font-size:34px;font-weight:850;color:#5eead4}
.turno{border-top:1px dashed #ffffff22;padding:9px 0;font-size:14px}
.turno b{color:#bef264}
.vaga{display:inline-block;border:1px solid #ffffff2a;border-radius:999px;padding:1px 9px;
margin:2px 2px 0 0;font-size:12.5px;background:#ffffff0d}
.vaga.livre{border-style:dashed;color:#99d5cb}
textarea{width:100%;min-height:110px;background:#04211dcc;color:#ecfdf5;border:1px solid #ffffff2a;
border-radius:14px;padding:12px;font:12px ui-monospace,monospace}
button.acao{background:#a3e635;color:#1a2e05;border:0;border-radius:999px;padding:11px 24px;
font:inherit;font-weight:800;cursor:pointer;box-shadow:0 0 24px #a3e63544}
</style></head><body>
<header><h1>ARA 215 · Voluntariado <span>Conectado</span></h1><nav id="filtros"></nav>
<p class="sub" id="sub">encontrar causas e coordenar voluntários · 127.0.0.1:2150</p></header>
<main>
<section class="vidro resumo">
<div><div class="meta">vagas preenchidas</div><div class="grande" id="total">–</div></div>
<div><p id="resumo" style="font-size:18px;margin:0"></p>
<p class="meta" id="sem"></p></div>
</section>
<section class="cartoes" id="cartoes"></section>
<section class="vidro" style="margin-top:18px"><h2 style="margin-top:0">Escalar seus voluntários</h2>
<p class="meta">Cole um JSON com <code>comunidade</code>, <code>causas</code> (área + turnos com dia/hora/vagas)
e <code>voluntarios</code> (áreas, dias, horas_semana). Um turno por dia, teto de horas respeitado, tudo local.</p>
<textarea id="entrada" aria-label="JSON de causas e voluntários"></textarea>
<p><button class="acao" id="escalar">Montar a escala</button> <span class="meta" id="erro"></span></p></section>
</main>
<script>
let dados=null,filtro='todas';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function desenhar(){
 const lista=dados.causas.filter(c=>filtro==='todas'||c.area===filtro);
 document.getElementById('cartoes').innerHTML=lista.map(c=>
  '<article class="vidro causa'+(c.critica?' critica':'')+'"><span class="anel">'+c.ocupacao_pct+'%</span>'+
  '<h3>'+esc(c.titulo)+'</h3><span class="chip">'+esc(c.area)+'</span> '+
  (c.critica?'<span class="chip crit">crítica · divulgar</span>':'')+
  '<p class="meta">'+c.preenchidas+'/'+c.vagas+' vaga(s) preenchida(s)</p>'+
  c.turnos.map(t=>'<div class="turno"><b>'+t.dia+' '+t.hora+'</b> <span class="meta">('+t.duracao_h+'h · '+t.escalados.length+'/'+t.vagas+')</span><br>'+
   t.escalados.map(n=>'<span class="vaga">'+esc(n)+'</span>').join('')+
   Array.from({length:t.vagas_restantes}).map(()=>'<span class="vaga livre">vaga livre</span>').join('')+
   '</div>').join('')+'</article>').join('')||'<p class="meta">Nenhuma causa nesta área.</p>';}
function mostrar(d){dados=d;
 document.getElementById('total').textContent=d.total_preenchidas+'/'+d.total_vagas;
 document.getElementById('resumo').textContent=d.ocupacao_pct+'% das vagas com gente escalada na '+d.comunidade+'.';
 document.getElementById('sem').textContent=d.sem_alocacao.length?
  'Sem alocação: '+d.sem_alocacao.map(s=>s.nome+' ('+s.motivo+')').join(' · '):'Todo mundo escalado. 🎉';
 document.getElementById('sub').textContent=d.comunidade+' · escala local e determinística · 127.0.0.1:2150';
 const areas=['todas',...new Set(d.causas.map(c=>c.area))];
 document.getElementById('filtros').innerHTML=areas.map(a=>
  '<button data-a="'+esc(a)+'" class="'+(a===filtro?'ativo':'')+'">'+esc(a)+'</button>').join('');
 document.querySelectorAll('#filtros button').forEach(b=>b.onclick=()=>{filtro=b.dataset.a;mostrar(dados)});
 desenhar();}
fetch('/api/demo').then(r=>r.json()).then(mostrar);
document.getElementById('escalar').onclick=async()=>{
 const r=await fetch('/api/escalar',{method:'POST',body:document.getElementById('entrada').value});
 const d=await r.json();
 document.getElementById('erro').textContent=d.erro?('⚠️ '+d.erro):'';
 if(!d.erro){filtro='todas';mostrar(d);}};
</script></body></html>`;
