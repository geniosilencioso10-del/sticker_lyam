// ============================================================
// CATÁLOGO DE 30.000 PACKS (30 STICKERS POR PACK) - FIXO E ESTÁVEL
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
    ["#00e5ff", "#2979ff"]
  ];
  const par = gradientes[(indice + (idPackNum || 0)) % gradientes.length];
  const etiqueta = String(tituloPack || "LYAM").replace(/[<>&"']/g, "").slice(0, 12);

  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'>" +
    "<defs><linearGradient id='g" + indice + "_" + (idPackNum || 0) + "' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0%' stop-color='" + par[0] + "'/>" +
    "<stop offset='100%' stop-color='" + par[1] + "'/>" +
    "</linearGradient></defs>" +
    "<rect width='256' height='256' rx='36' fill='#141926'/>" +
    "<rect x='14' y='14' width='228' height='228' rx='28' fill='none' stroke='url(#g" + indice + "_" + (idPackNum || 0) + ")' stroke-width='4'/>" +
    "<circle cx='128' cy='102' r='44' fill='url(#g" + indice + "_" + (idPackNum || 0) + ")' opacity='0.9'/>" +
    "<text x='128' y='112' font-size='26' font-weight='bold' font-family='sans-serif' fill='#ffffff' text-anchor='middle'>#" + (indice + 1) + "</text>" +
    "<text x='128' y='184' font-size='18' font-weight='bold' font-family='sans-serif' fill='#f5f7ff' text-anchor='middle'>" + etiqueta + "</text>" +
    "<text x='128' y='212' font-size='13' font-family='sans-serif' fill='#9aa3ba' text-anchor='middle'>Made By Lyam</text>" +
    "</svg>";

  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

function montarPoolBase(temaObj, idPackNum) {
  const lista = [];
  for (let i = 0; i < STICKERS_POR_PACK; i++) {
    lista.push(criarFallbackSvg(i, temaObj.base, idPackNum));
  }
  return lista;
}

async function preencherPoolEmSegundoPlano(temaObj) {
  const chave = temaObj.tag;
  if (poolImagensPorTag[chave] && poolImagensPorTag[chave]._apiPronta) return;
  if (!poolImagensPorTag[chave]) {
    poolImagensPorTag[chave] = montarPoolBase(temaObj, 0);
  }
  poolImagensPorTag[chave]._apiPronta = true;

  try {
    const respNekos = await fetch("https://nekos.best/api/v2/" + temaObj.nekosCat + "?amount=20");
    if (respNekos.ok) {
      const dataNekos = await respNekos.json();
      if (dataNekos && Array.isArray(dataNekos.results)) {
        const urls = [];
        dataNekos.results.forEach(function (item) {
          if (item && item.url && urls.indexOf(item.url) === -1) {
            urls.push(item.url);
          }
        });
        if (urls.length > 0) {
          const completo = [];
          for (let i = 0; i < STICKERS_POR_PACK; i++) {
            completo.push(urls[i % urls.length]);
          }
          completo._apiPronta = true;
          poolImagensPorTag[chave] = completo;
        }
      }
    }
  } catch (_) {}
}

function obterDefinicaoPack(indiceGlobal) {
  const tema = colecoesTematicas[indiceGlobal % colecoesTematicas.length];
  const volume = Math.floor(indiceGlobal / colecoesTematicas.length) + 1;
  return {
    id: "pack_" + indiceGlobal,
    indiceGlobal: indiceGlobal,
    titulo: tema.base + " • Pack #" + (indiceGlobal + 1) + " (Vol. " + volume + ")",
    autor: "Made By Lyam",
    categoria: tema.categoria,
    temaObj: tema
  };
}

function construirStickersFixosPack(packInfo, pool) {
  const stickers30 = [];
  const baseOffset = (packInfo.indiceGlobal * 7) % pool.length;
  for (let i = 0; i < STICKERS_POR_PACK; i++) {
    stickers30.push({
      slot: i + 1,
      img: pool[(baseOffset + i) % pool.length],
      som: null
    });
  }
  return stickers30;
}

function renderizarPackAtual(forcarRecarregarApi) {
  const listaContainer = obterContentorPacks();

  let packInfo;
  if (packsCustomizados.length > 0 && indicePackAtual === 0 && categoriaAtiva === "todos") {
    packInfo = packsCustomizados[0];
  } else {
    let passo = indicePackAtual;
    let candidato = obterDefinicaoPack(passo);

    if (categoriaAtiva !== "todos") {
      let tentativas = 0;
      while (candidato.categoria !== categoriaAtiva && tentativas < 200) {
        passo = (passo + 1) % TOTAL_PACKS_CATALOGO;
        candidato = obterDefinicaoPack(passo);
        tentativas++;
      }
      indicePackAtual = passo;
    }
    packInfo = candidato;
  }

  const chave = packInfo.temaObj.tag;
  if (forcarRecarregarApi && poolImagensPorTag[chave]) {
    poolImagensPorTag[chave]._apiPronta = false;
    delete cachePacksFixos[packInfo.id];
  }

  if (!poolImagensPorTag[chave]) {
    poolImagensPorTag[chave] = montarPoolBase(packInfo.temaObj, packInfo.indiceGlobal);
  }

  preencherPoolEmSegundoPlano(packInfo.temaObj);

  if (!cachePacksFixos[packInfo.id]) {
    cachePacksFixos[packInfo.id] = construirStickersFixosPack(packInfo, poolImagensPorTag[chave]);
  }

  const stickers30 = cachePacksFixos[packInfo.id];

  packAtualEmExibicao = {
    id: packInfo.id,
    packName: packInfo.titulo,
    author: packInfo.autor,
    stickers: stickers30
  };

  const indicador = document.getElementById("indicadorPack");
  if (indicador) {
    indicador.innerText = "Pack " + (indicePackAtual + 1) + " / " + TOTAL_PACKS_CATALOGO;
  }

  const miniaturas = stickers30
    .map(function (st, idx) {
      const fallback = criarFallbackSvg(idx, packInfo.titulo, packInfo.indiceGlobal);
      return (
        '<div class="sticker-box">' +
        '<img src="' + st.img + '" alt="Sticker ' + (idx + 1) + '" onerror="this.onerror=null;this.src=\'' + fallback + '\';">' +
        "</div>"
      );
    })
    .join("");

  listaContainer.innerHTML =
    '<div class="pack-card">' +
    '<div class="pack-top">' +
    "<div>" +
    '<div class="pack-title">' + packInfo.titulo + "</div>" +
    '<div class="pack-meta">' + packInfo.autor + " • 30 stickers fixos</div>" +
    "</div>" +
    '<div style="display:flex;gap:6px;">' +
    '<button class="btn-tool" onclick="renderizarPackAtual(true)">🔄</button>' +
    '<button class="btn-whatsapp-send" onclick="exportarPackAtual()">+ WhatsApp</button>' +
    "</div>" +
    "</div>" +
    '<div class="pack-stickers-row">' + miniaturas + "</div>" +
    "</div>";
}

function mudarPack(delta) {
  indicePackAtual = (indicePackAtual + delta + TOTAL_PACKS_CATALOGO) % TOTAL_PACKS_CATALOGO;
  renderizarPackAtual(false);
}

function filtrarPacks(cat, btn) {
  document.querySelectorAll(".cat-chip").forEach(function (c) {
    c.classList.remove("active");
  });
  if (btn) btn.classList.add("active");
  categoriaAtiva = cat;
  indicePackAtual = 0;
  renderizarPackAtual(false);
}

function gerarPackPorTema() {
  const input = document.getElementById("buscaPackInput");
  if (!input) return;
  const termo = input.value.trim();
  if (!termo) return;

  const temaBase = colecoesTematicas[indicePackAtual % colecoesTematicas.length];
  packsCustomizados = [
    {
      id: "custom_" + Date.now(),
      indiceGlobal: Math.floor(Math.random() * TOTAL_PACKS_CATALOGO),
      titulo: termo + " (30 Stickers)",
      autor: "Made By Lyam",
      categoria: temaBase.categoria,
      temaObj: temaBase
    }
  ];

  indicePackAtual = 0;
  categoriaAtiva = "todos";
  input.value = "";
  renderizarPackAtual(false);
}

function exportarPackAtual() {
  if (!packAtualEmExibicao) return;
  const payload = JSON.stringify(packAtualEmExibicao);
  if (window.AndroidBridge && window.AndroidBridge.enviarPackWhatsApp) {
    window.AndroidBridge.enviarPackWhatsApp(payload);
  } else {
    alert('Pack "' + packAtualEmExibicao.packName + '" (Made By Lyam) com 30 stickers pronto!');
  }
}

function mudarAba(aba) {
  document.querySelectorAll(".tab-btn").forEach(function (b) {
    b.classList.remove("active");
  });
  const exp = document.getElementById("aba-explorar");
  const cri = document.getElementById("aba-criar");
  if (exp) exp.classList.add("hidden-section");
  if (cri) cri.classList.add("hidden-section");

  if (aba === "explorar") {
    if (document.querySelectorAll(".tab-btn")[0]) {
      document.querySelectorAll(".tab-btn")[0].classList.add("active");
    }
    if (exp) exp.classList.remove("hidden-section");
  } else {
    if (document.querySelectorAll(".tab-btn")[1]) {
      document.querySelectorAll(".tab-btn")[1].classList.add("active");
    }
    if (cri) cri.classList.remove("hidden-section");
  }
}

const uploadImgEl = document.getElementById("uploadImg");
if (uploadImgEl && ctx) {
  uploadImgEl.addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (event) {
      const img = new Image();
      img.onload = function () {
        ctx.clearRect(0, 0, 512, 512);
        ctx.drawImage(img, 0, 0, 512, 512);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

const uploadSomEl = document.getElementById("uploadSom");
if (uploadSomEl) {
  uploadSomEl.addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) {
      somAnexadoBase64 = null;
      return;
    }
    const reader = new FileReader();
    reader.onload = function (event) {
      somAnexadoBase64 = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function adicionarTexto() {
  if (!ctx) return;
  const texto = document.getElementById("textoSticker").value;
  const cor = document.getElementById("corTexto").value;
  if (!texto) return;
  ctx.font = "bold 48px Poppins, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#000000";
  ctx.strokeText(texto, 256, 450);
  ctx.fillStyle = cor;
  ctx.fillText(texto, 256, 450);
}

function ativarBorracha() {
  modoBorracha = !modoBorracha;
  alert(modoBorracha ? "Borracha ativada!" : "Borracha desativada.");
}

function configurarDesenho() {
  if (!canvas || !ctx) return;
  let apagando = false;
  canvas.addEventListener("touchstart", function () {
    if (modoBorracha) apagando = true;
  });
  canvas.addEventListener("touchend", function () {
    apagando = false;
  });
  canvas.addEventListener("touchmove", function (e) {
    if (!apagando || !modoBorracha) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = (touch.clientX - rect.left) * (512 / rect.width);
    const y = (touch.clientY - rect.top) * (512 / rect.height);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
  });
}

function aplicarBordaBranca() {
  if (!ctx) return;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 492);
}

function limparCanvas() {
  if (!ctx) return;
  ctx.clearRect(0, 0, 512, 512);
}

function baixarStickerWebP() {
  if (!canvas) return;
  const link = document.createElement("a");
  link.download = "sticker-made-by-lyam.webp";
  link.href = canvas.toDataURL("image/webp", 0.85);
  link.click();
}

function salvarNoMeuPack() {
  if (!canvas) return;
  if (meuPack.length >= 30) {
    alert("Limite máximo de 30 stickers por pack atingido!");
    return;
  }
  const webpData = canvas.toDataURL("image/webp", 0.85);
  meuPack.push({ img: webpData, som: somAnexadoBase64 });
  somAnexadoBase64 = null;
  if (document.getElementById("uploadSom")) document.getElementById("uploadSom").value = "";
  atualizarGridMeuPack();
}

function atualizarGridMeuPack() {
  const cont = document.getElementById("contador-stickers");
  const grid = document.getElementById("grid-meu-pack");
  if (cont) cont.innerText = meuPack.length;
  if (grid) {
    grid.innerHTML = meuPack
      .map(function (item, index) {
        return (
          '<div class="sticker-box" onclick="tocarSomMeuPack(' + index + ')">' +
          '<img src="' + item.img + '">' +
          (item.som ? '<span class="sound-indicator">🔊</span>' : "") +
          "</div>"
        );
      })
      .join("");
  }
}

function tocarSomMeuPack(index) {
  const item = meuPack[index];
  if (item && item.som) new Audio(item.som).play();
}

function enviarParaWhatsApp() {
  if (meuPack.length < 3) {
    alert("O WhatsApp exige no mínimo 3 stickers no pack. Crie mais " + (3 - meuPack.length) + "!");
    return;
  }
  const payload = JSON.stringify({
    packName: "Meu Pack Personalizado",
    author: "Made By Lyam",
    stickers: meuPack
  });
  if (window.AndroidBridge && window.AndroidBridge.enviarPackWhatsApp) {
    window.AndroidBridge.enviarPackWhatsApp(payload);
  } else {
    alert("Pack 'Made By Lyam' pronto para envio no App!");
  }
}
