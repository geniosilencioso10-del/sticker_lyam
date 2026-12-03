const TOTAL_PACKS_CATALOGO = 30000;
const STICKERS_POR_PACK = 30;

const colecoesTematicas = [
  { base: "Memes & Reações do Dia", categoria: "estatico", tag: "memes", nekosCat: null, tipoFonte: "gatos_memes", temSom: true },
  { base: "Anime Reações & Expressões", categoria: "anime", tag: "smile", nekosCat: "smile", tipoFonte: "nekos", temSom: true },
  { base: "Ciência, Espaço & Futuro", categoria: "estatico", tag: "space", nekosCat: null, tipoFonte: "picsum", temSom: false },
  { base: "Ação, Impacto & Lutas", categoria: "animado", tag: "kick", nekosCat: "kick", tipoFonte: "nekos", temSom: true },
  { base: "Música, Beats & Vibe", categoria: "animado", tag: "dance", nekosCat: "dance", tipoFonte: "nekos", temSom: true },
  { base: "Natureza, Paisagens & Clima", categoria: "estatico", tag: "nature", nekosCat: null, tipoFonte: "picsum", temSom: false },
  { base: "Waifus & Personagens Clássicos", categoria: "anime", tag: "waifu", nekosCat: "waifu", tipoFonte: "nekos", temSom: false },
  { base: "Risadas & Zueira Pesada", categoria: "animado", tag: "laugh", nekosCat: "laugh", tipoFonte: "nekos", temSom: true },
  { base: "Urbano, Neon & Cyberpunk", categoria: "estatico", tag: "neon", nekosCat: null, tipoFonte: "picsum", temSom: true },
  { base: "Nekos & Estilo Kawaii", categoria: "anime", tag: "neko", nekosCat: "neko", tipoFonte: "nekos", temSom: true }
];

let poolImagensPorTag = {};
let cachePacksFixos = {};
let packsCustomizados = [];
let categoriaAtiva = "todos";
let indicePackAtual = 0;
let packAtualEmExibicao = null;
let statusApiTexto = "Catálogo variado + som ativo";
let buscandoApi = false;

let meuPack = [];
let somAnexadoBase64 = null;
let modoBorracha = false;
let audioCtxLyam = null;

const canvas = document.getElementById("stickerCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

function tocarEfeitoSom(indiceSom) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtxLyam) audioCtxLyam = new AudioContextClass();
    if (audioCtxLyam.state === "suspended") audioCtxLyam.resume();

    const osc = audioCtxLyam.createOscillator();
    const gain = audioCtxLyam.createGain();
    const notas = [523.25, 659.25, 783.99, 440.0, 587.33, 880.0];
    const freq = notas[Math.abs(indiceSom || 0) % notas.length];

    osc.type = indiceSom % 2 === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, audioCtxLyam.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, audioCtxLyam.currentTime + 0.14);

    gain.gain.setValueAtTime(0.16, audioCtxLyam.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtxLyam.currentTime + 0.18);

    osc.connect(gain);
    gain.connect(audioCtxLyam.destination);
    osc.start();
    osc.stop(audioCtxLyam.currentTime + 0.19);
  } catch (e) {}
}

function obterContentorPrincipal() {
  return (
    document.getElementById("aba-explorar") ||
    document.querySelector(".container") ||
    document.body
  );
}

function obterContentorPacks() {
  const principal = obterContentorPrincipal();
  if (principal && principal.classList && principal.classList.contains("hidden-section")) {
    principal.classList.remove("hidden-section");
  }
  let el = document.getElementById("lista-packs");
  if (!el) {
    el = document.createElement("div");
    el.id = "lista-packs";
    principal.appendChild(el);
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

    const inp = document.createElement("input");
    inp.type = "text";
    inp.id = "buscaPackInput";
    inp.placeholder = "Tema (ex: Memes, Espaço, Anime)...";

    const btn = document.createElement("button");
    btn.className = "btn-generate";
    btn.textContent = "+ Pack 30";
    btn.onclick = gerarPackPorTema;

    searchRow.appendChild(inp);
    searchRow.appendChild(btn);
    base.insertBefore(searchRow, lista);
  }

  if (!document.getElementById("pagerBarLyam")) {
    const pagerBar = document.createElement("div");
    pagerBar.id = "pagerBarLyam";
    pagerBar.className = "pager-bar";

    const btnPrev = document.createElement("button");
    btnPrev.className = "btn-nav";
    btnPrev.textContent = "⬅️ Anterior";
    btnPrev.onclick = function () {
      mudarPack(-1);
    };

    const info = document.createElement("div");
    info.id = "indicadorPack";
    info.className = "pager-info";
    info.textContent = "Pack 1 / 30000";

    const btnNext = document.createElement("button");
    btnNext.className = "btn-nav";
    btnNext.textContent = "Próximo ➡️";
    btnNext.onclick = function () {
      mudarPack(1);
    };

    pagerBar.appendChild(btnPrev);
    pagerBar.appendChild(info);
    pagerBar.appendChild(btnNext);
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
  const gid = "g" + indice + "_" + (idPackNum || 0);
  const rotacao = ((indice * 37) + (idPackNum || 0) * 19) % 360;

  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'>" +
    "<defs><linearGradient id='" + gid + "' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0%' stop-color='" + par[0] + "'/>" +
    "<stop offset='100%' stop-color='" + par[1] + "'/>" +
    "</linearGradient></defs>" +
    "<rect width='256' height='256' rx='36' fill='#141926'/>" +
    "<rect x='16' y='16' width='224' height='224' rx='28' fill='none' stroke='url(#" + gid + ")' stroke-width='5'/>" +
    "<g transform='translate(128,128) rotate(" + rotacao + ")'>" +
    "<polygon points='0,-54 47,-27 47,27 0,54 -47,27 -47,-27' fill='url(#" + gid + ")' opacity='0.9'/>" +
    "<circle cx='0' cy='0' r='18' fill='#141926'/>" +
    "</g>" +
    "</svg>";

  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

function gerarUrlsVariadasPorTema(temaObj, idPackNum) {
  const urls = [];
  const baseSeed = (idPackNum || 0) * 100;

  if (temaObj.tipoFonte === "gatos_memes") {
    for (let i = 0; i < STICKERS_POR_PACK; i++) {
      urls.push("https://cataas.com/cat?width=300&height=300&s=" + (baseSeed + i));
    }
    return urls;
  }

  if (temaObj.tipoFonte === "picsum") {
    for (let i = 0; i < STICKERS_POR_PACK; i++) {
      urls.push("https://picsum.photos/seed/" + encodeURIComponent(temaObj.tag + "_" + (baseSeed + i)) + "/300/300");
    }
    return urls;
  }

  return montarPoolBase(temaObj, idPackNum);
}

function montarPoolBase(temaObj, idPackNum) {
  const lista = [];
  for (let i = 0; i < STICKERS_POR_PACK; i++) {
    lista.push(criarFallbackSvg(i, temaObj.base, idPackNum));
  }
  return lista;
}

async function carregarImagensReaisDaApi(temaObj, idPackNum) {
  const tag = temaObj.tag;

  if (temaObj.tipoFonte === "gatos_memes" || temaObj.tipoFonte === "picsum") {
    poolImagensPorTag[tag] = gerarUrlsVariadasPorTema(temaObj, idPackNum);
    statusApiTexto = "Stickers variados + som";
    renderizarPackAtual();
    return;
  }

  if (!temaObj.nekosCat || typeof fetch !== "function") return;

  try {
    const resp = await fetch("https://nekos.best/api/v2/" + encodeURIComponent(temaObj.nekosCat) + "?amount=20");
    if (!resp.ok) return;
    const data = await resp.json();
    if (!data || !Array.isArray(data.results)) return;

    const urls = data.results
      .map(function (item) {
        return item && item.url ? item.url : null;
      })
      .filter(function (u) {
        return typeof u === "string" && u.startsWith("http");
      });

    if (urls.length > 0) {
      poolImagensPorTag[tag] = urls;
      delete cachePacksFixos["pack_" + idPackNum];
      statusApiTexto = "Stickers carregados + som";
      renderizarPackAtual();
    }
  } catch (e) {
    poolImagensPorTag[tag] = gerarUrlsVariadasPorTema(temaObj, idPackNum);
    statusApiTexto = "Modo alternativo + som";
  }
}

async function iniciarCatalogoReal() {
  if (buscandoApi) return;
  buscandoApi = true;

  for (let i = 0; i < colecoesTematicas.length; i++) {
    await carregarImagensReaisDaApi(colecoesTematicas[i], i);
  }

  buscandoApi = false;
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

function montarPoolCombinado(packInfo) {
  const todasUrls = [];
  Object.keys(poolImagensPorTag).forEach(function (chave) {
    const lista = poolImagensPorTag[chave];
    if (Array.isArray(lista)) {
      lista.forEach(function (url) {
        if (typeof url === "string" && url.indexOf("data:image/svg+xml") !== 0 && todasUrls.indexOf(url) === -1) {
          todasUrls.push(url);
        }
      });
    }
  });

  const poolTema = poolImagensPorTag[packInfo.temaObj.tag] || [];
  const urlsReaisTema = poolTema.filter(function (u) {
    return typeof u === "string" && u.indexOf("data:image/svg+xml") !== 0;
  });

  let baseDisponivel = urlsReaisTema.length >= STICKERS_POR_PACK
    ? urlsReaisTema
    : urlsReaisTema.concat(todasUrls);

  if (!baseDisponivel || baseDisponivel.length === 0) {
    baseDisponivel = gerarUrlsVariadasPorTema(packInfo.temaObj, packInfo.indiceGlobal);
  }

  const stickers30 = [];
  for (let i = 0; i < STICKERS_POR_PACK; i++) {
    const idx = (packInfo.indiceGlobal * 7 + i) % baseDisponivel.length;
    const comSom = packInfo.temaObj.temSom || (i % 3 === 0);
    stickers30.push({
      slot: i + 1,
      img: baseDisponivel[idx],
      som: comSom ? "synth_" + ((packInfo.indiceGlobal + i) % 6) : null
    });
  }

  return stickers30;
}

function renderizarPackAtual() {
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
  if (!poolImagensPorTag[chave]) {
    poolImagensPorTag[chave] = gerarUrlsVariadasPorTema(packInfo.temaObj, packInfo.indiceGlobal);
    carregarImagensReaisDaApi(packInfo.temaObj, packInfo.indiceGlobal);
  }

  if (!cachePacksFixos[packInfo.id]) {
    cachePacksFixos[packInfo.id] = montarPoolCombinado(packInfo);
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
    indicador.textContent = "Pack " + (indicePackAtual + 1) + " / " + TOTAL_PACKS_CATALOGO;
  }

  listaContainer.innerHTML = "";

  const card = document.createElement("div");
  card.className = "pack-card";
  card.style.display = "block";
  card.style.minHeight = "160px";

  const top = document.createElement("div");
  top.className = "pack-top";

  const infoBox = document.createElement("div");
  const titleEl = document.createElement("div");
  titleEl.className = "pack-title";
  titleEl.textContent = packInfo.titulo;

  const metaEl = document.createElement("div");
  metaEl.className = "pack-meta";
  metaEl.textContent = packInfo.autor + " • 30 stickers • " + statusApiTexto;

  infoBox.appendChild(titleEl);
  infoBox.appendChild(metaEl);

  const actionsBox = document.createElement("div");
  actionsBox.style.display = "flex";
  actionsBox.style.gap = "6px";

  const btnReload = document.createElement("button");
  btnReload.className = "btn-tool";
  btnReload.textContent = "🔄";
  btnReload.onclick = function () {
    delete cachePacksFixos[packInfo.id];
    poolImagensPorTag[chave] = gerarUrlsVariadasPorTema(packInfo.temaObj, packInfo.indiceGlobal + Date.now() % 97);
    renderizarPackAtual();
  };

  const btnWa = document.createElement("button");
  btnWa.className = "btn-whatsapp-send";
  btnWa.textContent = "+ WhatsApp";
  btnWa.onclick = exportarPackAtual;

  actionsBox.appendChild(btnReload);
  actionsBox.appendChild(btnWa);

  top.appendChild(infoBox);
  top.appendChild(actionsBox);
  card.appendChild(top);

  const row = document.createElement("div");
  row.className = "pack-stickers-row";
  row.style.display = "grid";
  row.style.gridTemplateColumns = "repeat(5, minmax(0, 1fr))";
  row.style.gap = "8px";
  row.style.marginTop = "12px";

  stickers30.forEach(function (st, idx) {
    const box = document.createElement("div");
    box.className = "sticker-box";
    box.style.minHeight = "64px";
    box.style.display = "flex";
    box.style.alignItems = "center";
    box.style.justifyContent = "center";
    box.style.cursor = "pointer";

    box.onclick = function () {
      if (st.som) {
        tocarEfeitoSom(idx + packInfo.indiceGlobal);
      }
    };

    const img = document.createElement("img");
    const fallback = criarFallbackSvg(idx, packInfo.titulo, packInfo.indiceGlobal);
    img.alt = "";
    img.src = st.img || fallback;
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "cover";
    img.style.display = "block";
    img.onerror = function () {
      this.onerror = null;
      this.src = fallback;
    };

    box.appendChild(img);

    if (st.som) {
      const badgeSom = document.createElement("span");
      badgeSom.textContent = "🔊";
      badgeSom.style.cssText =
        "position:absolute;right:4px;bottom:4px;font-size:11px;background:rgba(0,0,0,0.65);border-radius:6px;padding:1px 4px;";
      box.appendChild(badgeSom);
    }

    row.appendChild(box);
  });

  card.appendChild(row);
  listaContainer.appendChild(card);
}

function mudarPack(delta) {
  indicePackAtual = (indicePackAtual + delta + TOTAL_PACKS_CATALOGO) % TOTAL_PACKS_CATALOGO;
  renderizarPackAtual();
}

function filtrarPacks(cat, btn) {
  document.querySelectorAll(".cat-chip").forEach(function (c) {
    c.classList.remove("active");
  });
  if (btn) btn.classList.add("active");
  categoriaAtiva = cat;
  indicePackAtual = 0;
  renderizarPackAtual();
}

function gerarPackPorTema() {
  const input = document.getElementById("buscaPackInput");
  if (!input) return;
  const termo = input.value.trim();
  if (!termo) return;

  const temaBase = colecoesTematicas[indicePackAtual % colecoesTematicas.length];
  const seedCustom = Math.floor(Math.random() * TOTAL_PACKS_CATALOGO);
  poolImagensPorTag["custom_" + seedCustom] = gerarUrlsVariadasPorTema(
    { tag: "custom_" + seedCustom, tipoFonte: "picsum" },
    seedCustom
  );

  packsCustomizados = [
    {
      id: "custom_" + Date.now(),
      indiceGlobal: seedCustom,
      titulo: termo + " (30 Stickers)",
      autor: "Made By Lyam",
      categoria: temaBase.categoria,
      temaObj: {
        base: termo,
        categoria: temaBase.categoria,
        tag: "custom_" + seedCustom,
        nekosCat: null,
        tipoFonte: "picsum",
        temSom: true
      }
    }
  ];

  indicePackAtual = 0;
  categoriaAtiva = "todos";
  input.value = "";
  renderizarPackAtual();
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

prepararInterface();
renderizarPackAtual();
iniciarCatalogoReal();
