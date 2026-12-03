// ============================================================
// CATÁLOGO DE 30.000 PACKS (30 STICKERS POR PACK) - FIXO E VARIADO
// ============================================================

const TOTAL_PACKS_CATALOGO = 30000; // 30.000 packs no catálogo
const STICKERS_POR_PACK = 30;       // 30 stickers por pack

const colecoesTematicas = [
  { base: "Anime Reações & Expressões", categoria: "estatico", tag: "smile", nekosCat: "smile" },
  { base: "Waifus & Personagens Clássicos", categoria: "anime", tag: "waifu", nekosCat: "waifu" },
  { base: "Nekos & Estilo Kawaii", categoria: "anime", tag: "neko", nekosCat: "neko" },
  { base: "Ação, Impacto & Lutas", categoria: "animado", tag: "kick", nekosCat: "kick" },
  { base: "Golpes & Energia Máxima", categoria: "animado", tag: "punch", nekosCat: "punch" },
  { base: "Abraços & Momentos Reais", categoria: "anime", tag: "hug", nekosCat: "hug" },
  { base: "Tristeza, Chuva & Drama", categoria: "estatico", tag: "cry", nekosCat: "cry" },
  { base: "Risadas & Zueira Pesada", categoria: "animado", tag: "laugh", nekosCat: "laugh" },
  { base: "Dança, Ritmo & Vibe", categoria: "animado", tag: "dance", nekosCat: "dance" },
  { base: "Charme, Piscada & Atitude", categoria: "estatico", tag: "wink", nekosCat: "wink" }
];

let poolImagensPorTag = {};
let cachePacksFixos = {};
let packsCustomizados = [];
let categoriaAtiva = "todos";
let indicePackAtual = 0;
let packAtualEmExibicao = null;

let meuPack = [];
let somAnexadoBase64 = null;
let modoBorracha = false;

const canvas = document.getElementById("stickerCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

document.addEventListener("DOMContentLoaded", function () {
  configurarDesenho();
  prepararInterface();
  renderizarPackAtual(false);
});

function obterContentorPrincipal() {
  return (
    document.getElementById("aba-explorar") ||
    document.querySelector(".container") ||
    document.body
  );
}

function obterContentorPacks() {
  let el = document.getElementById("lista-packs");
  if (!el) {
    el = document.createElement("div");
    el.id = "lista-packs";
    obterContentorPrincipal().appendChild(el);
  }
  return el;
}

function prepararInterface() {
  const base = obterContentorPrincipal();
  const lista = obterContentorPacks();

  if (!document.getElementById("statsBarLyam")) {
    const statsBar = document.createElement("div");
    statsBar.id = "statsBarLyam";
    statsBar.className = "stats-bar";
    statsBar.innerHTML =
      "<span>Catálogo: <strong>30.000</strong> packs</span><span><strong>30</strong> stickers / pack</span>";
    base.insertBefore(statsBar, base.firstChild);
  }

  if (!document.getElementById("searchRowLyam")) {
    const searchRow = document.createElement("div");
    searchRow.id = "searchRowLyam";
    searchRow.className = "search-row";
    searchRow.innerHTML =
      '<input type="text" id="buscaPackInput" placeholder="Tema (ex: Naruto, Susto, Meme)..."><button class="btn-generate" onclick="gerarPackPorTema()">+ Pack 30</button>';
    base.insertBefore(searchRow, lista);
  }

  if (!document.getElementById("pagerBarLyam")) {
    const pagerBar = document.createElement("div");
    pagerBar.id = "pagerBarLyam";
    pagerBar.className = "pager-bar";
    pagerBar.innerHTML =
      '<button class="btn-nav" onclick="mudarPack(-1)">⬅️ Anterior</button><div class="pager-info" id="indicadorPack">Pack 1 / 30000</div><button class="btn-nav" onclick="mudarPack(1)">Próximo ➡️</button>';
    base.insertBefore(pagerBar, lista);
  }
}

function criarFallbackSvg(indice, tituloPack, idPackNum) {
  const gradientes = [
    ["#7c4dff", "#3d5afe"],
    ["#00e676", "#00b0ff"],
    ["#ff4081", "#7c4dff"],
    ["#ff9100", "#ff3d00"],
    ["#00e5ff", "#
