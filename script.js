// ===== CONFIGURAÇÃO =====
// Preencha os e-mails oficiais antes de publicar. Deixe "" se não tiver.
const ORGAOS = {
  seduc:      { icone: "🏛️", nome: "SEDUC", email: "", info: "Ouvidoria da Secretaria de Educação", quando: "Primeiro canal para qualquer problema da rede estadual." },
  regional:   { icone: "📍", nome: "Regional de Educação", email: "", info: "Gerência da sua região", quando: "Problemas de manutenção, professores e rotina da escola." },
  cae:        { icone: "🍽️", nome: "Conselho de Alimentação Escolar", email: "", info: "Fiscaliza a merenda", quando: "Merenda estragada, insuficiente ou fora do cardápio." },
  tutelar:    { icone: "🧒", nome: "Conselho Tutelar", email: "", info: "Direitos de crianças e adolescentes", quando: "Violência, bullying, abandono ou qualquer violação de direitos." },
  disque100:  { icone: "📞", nome: "Disque 100", email: "", info: "Ligue 100 (gratuito)", quando: "Denúncia de violação de direitos humanos, inclusive anônima." },
  vigilancia: { icone: "💧", nome: "Vigilância Sanitária", email: "", info: "Órgão municipal de saúde", quando: "Banheiro sem condições, água imprópria ou esgoto vazando." },
  bombeiros:  { icone: "🚒", nome: "Corpo de Bombeiros", email: "", info: "Emergência: ligue 193", quando: "Fiação exposta, risco de incêndio ou desabamento." },
  mp:         { icone: "⚖️", nome: "Ministério Público", email: "", info: "Promotoria da Educação", quando: "Quando o problema continua depois de comunicar os outros órgãos." }
};

const CATEGORIAS = {
  estrutura:  { icone: "🏫", nome: "Prédio e estrutura", desc: "Goteira, banheiro, carteiras, quadra", orgaos: ["seduc", "regional"] },
  merenda:    { icone: "🍽️", nome: "Merenda escolar", desc: "Qualidade, falta ou desvio", orgaos: ["seduc", "cae"] },
  professor:  { icone: "📚", nome: "Professores e aulas", desc: "Falta de professor ou aulas", orgaos: ["seduc", "regional"] },
  transporte: { icone: "🚌", nome: "Transporte escolar", desc: "Atrasos, lotação, rotas", orgaos: ["seduc", "regional"] },
  higiene:    { icone: "💧", nome: "Água e higiene", desc: "Água, esgoto e limpeza", orgaos: ["seduc", "vigilancia"] },
  seguranca:  { icone: "🛡️", nome: "Violência e segurança", desc: "Bullying, brigas, invasões", orgaos: ["seduc", "tutelar", "disque100"] },
  eletrica:   { icone: "⚡", nome: "Risco elétrico ou incêndio", desc: "Fiação exposta, sem extintor", orgaos: ["seduc", "bombeiros"] },
  outro:      { icone: "📝", nome: "Outro problema", desc: "Algo que não está na lista", orgaos: ["seduc", "regional"] }
};

const $ = (id) => document.getElementById(id);
const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TOTAL = 4;
let passo = 1, categoria = "";

// ===== MONTAGEM DA PÁGINA =====
Object.entries(CATEGORIAS).forEach(([k, c]) => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "cat tilt"; b.dataset.cat = k; b.setAttribute("aria-pressed", "false");
  b.innerHTML = `<span class="ico">${c.icone}</span><strong>${c.nome}</strong><span class="d">${c.desc}</span>`;
  b.addEventListener("click", () => {
    categoria = k;
    document.querySelectorAll(".cat").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $("erro").hidden = true;
  });
  $("cats").appendChild(b);
});

Object.values(ORGAOS).forEach((o) => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "flip"; b.setAttribute("aria-pressed", "false");
  b.innerHTML = `<span class="interno"><span class="lado frente"><i>${o.icone}</i>${o.nome}</span><span class="lado verso"><strong>${o.info}</strong>${o.quando}</span></span>`;
  b.addEventListener("click", () => b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")));
  $("flips").appendChild(b);
});

// ===== EFEITOS =====
function ativarInclinacao(el) {
  if (reduzido) return;
  el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `perspective(700px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) translateZ(8px)`;
  });
  el.addEventListener("mouseleave", () => (el.style.transform = ""));
}
document.querySelectorAll(".tilt").forEach(ativarInclinacao);

document.addEventListener("click", (e) => {
  const b = e.target.closest(".btn");
  if (!b || reduzido) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height);
  const o = document.createElement("span");
  o.className = "onda";
  o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.appendChild(o);
  setTimeout(() => o.remove(), 600);
});

// ===== ASSISTENTE =====
function mostrarPasso(n) {
  passo = n;
  document.querySelectorAll(".passo").forEach((p) => (p.hidden = Number(p.dataset.passo) !== n));
  document.querySelectorAll("#etapas li").forEach((li, i) => li.classList.toggle("ativa", i + 1 <= n));
  $("barra").style.width = (n / TOTAL) * 100 + "%";
  $("voltar").hidden = n === 1 || n === TOTAL;
  $("avancar").hidden = n === TOTAL;
  $("avancar").textContent = n === 3 ? "Gerar mensagem" : "Continuar";
  $("novo").hidden = n !== TOTAL;
  $("erro").hidden = true;
}

function validar(n) {
  if (n === 1 && !categoria) return "Escolha o tipo de problema para continuar.";
  if (n === 2 && (!$("escola").value.trim() || !$("cidade").value.trim())) return "Informe o nome da escola e a cidade.";
  if (n === 3 && $("descricao").value.trim().length < 20) return "Explique melhor o problema, com pelo menos 20 caracteres.";
  return "";
}

function dataBR(v) { if (!v) return "não informada"; const [a, m, d] = v.split("-"); return `${d}/${m}/${a}`; }

function gerarReferencia() {
  const d = new Date(), p = (x) => String(x).padStart(2, "0");
  const sufixo = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VE-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${sufixo}`;
}

function montarMensagem(ref) {
  const c = CATEGORIAS[categoria];
  const autor = $("anonimo").checked || !$("nome").value.trim() ? "Aluno(a) da escola (envio sem identificação)" : $("nome").value.trim();
  return [
    "Prezados,", "",
    `Venho comunicar um problema na escola ${$("escola").value.trim()}, em ${$("cidade").value.trim()}.`, "",
    `Tipo de problema: ${c.nome}`,
    `Data da ocorrência: ${dataBR($("data").value)}`,
    $("risco").checked ? "ATENÇÃO: há risco para a saúde ou a segurança dos alunos." : null, "",
    "Descrição:", $("descricao").value.trim(), "",
    "Peço que o caso seja analisado e que me informem as providências tomadas.", "",
    `Código de referência: ${ref}`, "", "Atenciosamente,", autor
  ].filter((l) => l !== null).join("\n");
}

function finalizar() {
  const ref = gerarReferencia();
  const chaves = [...CATEGORIAS[categoria].orgaos, "mp"];
  $("ref").textContent = ref;
  $("orgaos-lista").innerHTML = "";
  chaves.forEach((k) => {
    const o = ORGAOS[k], li = document.createElement("li");
    li.textContent = `${o.icone} ${o.nome}`;
    const s = document.createElement("span");
    s.textContent = o.email ? `${o.info} · ${o.email}` : o.info;
    li.appendChild(s);
    $("orgaos-lista").appendChild(li);
  });
  $("mensagem").value = montarMensagem(ref);
  atualizarLinks(chaves);
  $("status").textContent = "";
}

function atualizarLinks(chaves = CATEGORIAS[categoria].orgaos) {
  const emails = chaves.map((k) => ORGAOS[k].email).filter(Boolean).join(",");
  const assunto = `Problema na escola ${$("escola").value.trim()} – ${CATEGORIAS[categoria].nome}`;
  const texto = $("mensagem").value;
  $("btn-email").href = `mailto:${emails}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(texto)}`;
  $("btn-whats").href = `https://wa.me/?text=${encodeURIComponent(texto)}`;
}

$("avancar").addEventListener("click", () => {
  const erro = validar(passo);
  if (erro) { $("erro").textContent = erro; $("erro").hidden = false; return; }
  if (passo === 3) finalizar();
  mostrarPasso(passo + 1);
  $("relatar").scrollIntoView({ behavior: reduzido ? "auto" : "smooth" });
});
$("voltar").addEventListener("click", () => mostrarPasso(passo - 1));
$("novo").addEventListener("click", () => {
  $("form").reset(); categoria = ""; $("contador").textContent = "0"; $("bloco-nome").hidden = true;
  document.querySelectorAll(".cat").forEach((x) => x.setAttribute("aria-pressed", "false"));
  mostrarPasso(1);
});
$("form").addEventListener("submit", (e) => e.preventDefault());

$("descricao").addEventListener("input", () => ($("contador").textContent = $("descricao").value.length));
$("anonimo").addEventListener("change", () => ($("bloco-nome").hidden = $("anonimo").checked));
$("mensagem").addEventListener("input", () => atualizarLinks([...CATEGORIAS[categoria].orgaos, "mp"]));

$("btn-copiar").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("mensagem").value); }
  catch (_) { $("mensagem").select(); document.execCommand("copy"); }
  $("status").textContent = "Texto copiado.";
});
$("btn-imprimir").addEventListener("click", () => window.print());

mostrarPasso(1);
