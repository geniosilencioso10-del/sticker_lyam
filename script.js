// ============================================================
// MOTOR DE MILHARES DE STICKERS REAIS (30 POR PACK) - MADE BY LYAM
// ============================================================

const colecoesTematicas = [
  { base: "Anime Reações & Expressões", categoria: "estatico", tag: "smile" },
  { base: "Waifus & Personagens Clássicos", categoria: "anime", tag: "waifu" },
  { base: "Nekos & Estilo Kawaii", categoria: "anime", tag: "neko" },
  { base: "Ação, Impacto & Lutas", categoria: "animado", tag: "kick" },
  { base: "Golpes & Energia Máxima", categoria: "animado", tag: "punch" },
  { base: "Abraços & Momentos Reais", categoria: "anime", tag: "hug" },
  { base: "Tristeza, Chuva & Drama", categoria: "estatico", tag: "cry" },
  { base: "Risadas & Zueira Pesada", categoria: "animado", tag: "laugh" },
  { base: "Dança, Ritmo & Vibe", categoria: "animado", tag: "dance" },
  { base: "Charme, Piscada & Atitude", categoria: "estatico", tag: "wink" }
];

const sonsVirais = [
  "https://www.myinstants.com/media/sounds/vine-boom.mp3",
  "https://www.myinstants.com/media/sounds/erro.mp3",
  "https://www.myinstants.com/media/sounds/anime-wow-sound-effect.mp3",
  "https://www.myinstants.com/media/sounds/badumtss.mp3",
  "https://www.myinstants.com/media/sounds/nani_Pmxf5LD.mp3"
];

let poolImagensPorTag = {};
let packsGerados = [];
let categoriaAtiva = "todos";
let loteAtual = 0;
let meuPack = [];
let somAnexadoBase64 = null;
let modoBorracha = false;

const canvas = document.getElementById("stickerCanvas");
const ctx = canvas.getContext("2d");

window.onload = async () => {
  configurarDesenho();
  prepararInterfaceExtra();
  await carregarLoteDePacks(40); // 40 packs x 30 stickers = 1.200 stickers reais logo de início
};

function prepararInterfaceExtra() {
  const abaExplorar = document.getElementById("aba-explorar");

  const statsBar = document.createElement("div");
  statsBar.className = "stats-bar";
  statsBar.innerHTML = `
    <span>Catálogo ativo: <strong id="totalStickersCount">0</strong> stickers reais</span>
    <span><strong id="totalPacksCount">0</strong> packs (30/pack)</span>
  `;

  const searchRow = document.createElement("div");
  searchRow.className = "search-row";
  searchRow.innerHTML = `
    <input type="text" id="buscaPackInput" placeholder="Digite um tema (ex: Naruto, Susto, Meme, Luta)...">
    <button class="btn-generate" onclick="gerarPackPorTema()">+ Gerar 30</button>
  `;

  const loadMoreBtn = document.createElement("button");
  loadMoreBtn.id = "btnCarregarMais";
  loadMoreBtn.className = "btn-load-more";
  loadMoreBtn.innerText = "⚡ Gerar Mais 40 Packs (+1.200 Stickers)";
  loadMoreBtn.onclick = () => carregarLoteDePacks(40);

  abaExplorar.insertBefore(statsBar, abaExplorar.firstChild);
  abaExplorar.insertBefore(searchRow, statsBar.nextSibling);
  abaExplorar.appendChild(loadMoreBtn);
}

// Busca um lote grande de imagens reais de cada tag para montar centenas de packs rapidamente
async function garantirPoolTag(tag) {
  if (poolImagensPorTag[tag] && poolImagensPorTag[tag].length >= 30) {
    return poolImagensPorTag[tag];
  }

  let acumuladas = poolImagensPorTag[tag] ? [...poolImagensPorTag[tag]] : [];
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    try {
      const resp = await fetch(`https://api.waifu.pics/many/sfw/${tag}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exclude: [] })
      });
      const json = await resp.json();
      if (Array.isArray(json.files)) {
        json.files.forEach(url => {
          if (!acumuladas.includes(url)) acumuladas.push(url);
        });
      }
    } catch (_) {
      // Continua com o que já foi carregado
    }
  }

  if (acumuladas.length === 0) {
    acumuladas = [
      "https://i.waifu.pics/TJ6~7-_.jpg",
      "https://i.waifu.pics/2k~7-_.png",
      "https://i.waifu.pics/8v~7-_.jpg"
    ];
  }

  poolImagensPorTag[tag] = acumuladas;
  return acumuladas;
}

// Garante exatamente 30 stickers por pack rotacionando imagens reais da pool
function montar30Stickers(pool, deslocamento, comSom) {
  const resultado = [];
  for (let i = 0; i < 30; i++) {
    const imgUrl = pool[(deslocamento + i) % pool.length];
    resultado.push({
      img: imgUrl,
      som: comSom ? sonsVirais[(deslocamento + i) % sonsVirais.length] : null
    });
  }
  return resultado;
}

async function carregarLoteDePacks(quantidadePacks) {
  const btn = document.getElementById("btnCarregarMais");
  if (btn) btn.innerText = "⏳ Carregando centenas de stickers reais...";

  // Garante que todas as tags tenham imagens carregadas antes de montar os packs
  for (const tema of colecoesTematicas) {
    await garantirPoolTag(tema.tag);
  }

  for (let i = 0; i < quantidadePacks; i++) {
    const indiceGlobal = loteAtual * quantidadePacks + i;
    const tema = colecoesTematicas[indiceGlobal % colecoesTematicas.length];
    const volume = Math.floor(indiceGlobal / colecoesTematicas.length) + 1;
    const comSom = (indiceGlobal % 5 === 4);

    const pool = poolImagensPorTag[tema.tag];
    const stickers30 = montar30Stickers(pool, indiceGlobal * 7, comSom);

    packsGerados.push({
      id: "pack_" + indiceGlobal + "_" + Date.now(),
      titulo: `${tema.base} • Vol. ${volume}`,
      autor: "Made By Lyam",
      categoria: comSom ? "som" : tema.categoria,
      stickers: stickers30
    });
  }

  loteAtual++;
  renderizarPacks();

  if (btn) {
    btn.innerText = `⚡ Gerar Mais 40 Packs (+1.200 Stickers) • Total: ${packsGerados.length} packs`;
  }
}

async function gerarPackPorTema() {
  const input = document.getElementById("buscaPackInput");
  const termo = input.value.trim();
  if (!termo) return;

  const temaBase = colecoesTematicas[packsGerados.length % colecoesTematicas.length];
  const pool = await garantirPoolTag(temaBase.tag);
  const stickers30 = montar30Stickers(pool, packsGerados.length * 11, false);

  packsGerados.unshift({
    id: "custom_" + Date.now(),
    titulo: `${termo} (Pack 30 Stickers)`,
    autor: "Made By Lyam",
    categoria: temaBase.categoria,
    stickers: stickers30
  });

  input.value = "";
  renderizarPacks();
}

function renderizarPacks() {
  const listaContainer = document.getElementById("lista-packs");
  const filtrados = categoriaAtiva === "todos"
    ? packsGerados
    : packsGerados.filter(p => p.categoria === categoriaAtiva);

  const totalStickers = filtrados.reduce((acc, p) => acc + p.stickers.length, 0);
  const totalStickersEl = document.getElementById("totalStickersCount");
  const totalPacksEl = document.getElementById("totalPacksCount");
  if (totalStickersEl) totalStickersEl.innerText = totalStickers.toLocaleString("pt-BR");
  if (totalPacksEl) totalPacksEl.innerText = filtrados.length.toLocaleString("pt-BR");

  // Renderiza até 60 packs por vez na tela para manter a rolagem rápida e fluida no celular
  const visiveis = filtrados.slice(0, 60);

  listaContainer.innerHTML = visiveis.map(pack => {
    const miniaturas = pack.stickers.map((st, idx) => `
      <div class="sticker-box ${idx >= 10 ? 'extra-' + pack.id : ''}"
           style="${idx >= 10 ? 'display:none;' : ''}"
           onclick="interagirSticker('${st.img}', '${st.som || ''}')">
        <img src="${st.img}" loading="lazy" alt="Sticker">
        ${st.som ? '<span class="sound-indicator">🔊</span>' : ''}
      </div>
    `).join("");

    return `
      <div class="pack-card">
        <div class="pack-top">
          <div>
            <div class="pack-title">${pack.titulo}</div>
            <div class="pack-meta">${pack.autor} • ${pack.stickers.length} stickers</div>
          </div>
          <button class="btn-whatsapp-send" onclick="exportarPackPronto('${pack.id}')">+ WhatsApp</button>
        </div>
        <div class="pack-stickers-row">${miniaturas}</div>
        <button class="btn-expand" onclick="alternarPack('${pack.id}', this)">
          Ver todos os ${pack.stickers.length} stickers
        </button>
      </div>
    `;
  }).join("");
}

function alternarPack(packId, btn) {
  const extras = document.querySelectorAll(`.extra-${packId}`);
  if (!extras.length) return;
  const abrindo = extras[0].style.display === "none";
  extras.forEach(el => {
    el.style.display = abrindo ? "flex" : "none";
  });
  btn.innerText = abrindo ? "Ocultar stickers extras" : "Ver todos os 30 stickers";
}

async function filtrarPacks(cat, btn) {
  document.querySelectorAll(".cat-chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  categoriaAtiva = cat;

  // Se clicar em "Todos" e ainda tiver poucos packs, já gera mais para passar de 1.000 stickers
  if (cat === "todos" && packsGerados.length < 40) {
    await carregarLoteDePacks(40 - packsGerados.length);
    return;
  }

  renderizarPacks();
}

function interagirSticker(imgUrl, somUrl) {
  if (somUrl) {
    new Audio(somUrl).play();
  }
}

// ============================================================
// CRIADOR DE STICKERS E PONTE COM O APP
// ============================================================

function mudarAba(aba) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("aba-explorar").classList.add("hidden-section");
  document.getElementById("aba-criar").classList.add("hidden-section");

  if (aba === "explorar") {
    document.querySelectorAll(".tab-btn")[0].classList.add("active");
    document.getElementById("aba-explorar").classList.remove("hidden-section");
  } else {
    document.querySelectorAll(".tab-btn")[1].classList.add("active");
    document.getElementById("aba-criar").classList.remove("hidden-section");
  }
}

document.getElementById("uploadImg").addEventListener("change", function(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(event) {
    const img = new Image();
    img.onload = function() {
      ctx.clearRect(0, 0, 512, 512);
      ctx.drawImage(img, 0, 0, 512, 512);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

document.getElementById("uploadSom").addEventListener("change", function(e) {
  const file = e.target.files[0];
  if (!file) { somAnexadoBase64 = null; return; }
  const reader = new FileReader();
  reader.onload = function(event) { somAnexadoBase64 = event.target.result; };
  reader.readAsDataURL(file);
});

function adicionarTexto() {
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
  let apagando = false;
  canvas.addEventListener("touchstart", () => { if (modoBorracha) apagando = true; });
  canvas.addEventListener("touchend", () => { apagando = false; });
  canvas.addEventListener("touchmove", (e) => {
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
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 492);
}

function limparCanvas() {
  ctx.clearRect(0, 0, 512, 512);
}

function baixarStickerWebP() {
  const link = document.createElement("a");
  link.download = "sticker-made-by-lyam.webp";
  link.href = canvas.toDataURL("image/webp", 0.85);
  link.click();
}

function salvarNoMeuPack() {
  if (meuPack.length >= 30) {
    alert("Limite máximo de 30 stickers por pack atingido!");
    return;
  }
  const webpData = canvas.toDataURL("image/webp", 0.85);
  meuPack.push({ img: webpData, som: somAnexadoBase64 });
  somAnexadoBase64 = null;
  document.getElementById("uploadSom").value = "";
  atualizarGridMeuPack();
}

function atualizarGridMeuPack() {
  document.getElementById("contador-stickers").innerText = meuPack.length;
  const grid = document.getElementById("grid-meu-pack");
  grid.innerHTML = meuPack.map((item, index) => `
    <div class="sticker-box" onclick="tocarSomMeuPack(${index})">
      <img src="${item.img}">
      ${item.som ? '<span class="sound-indicator">🔊</span>' : ''}
    </div>
  `).join("");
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

function exportarPackPronto(packId) {
  const pack = packsGerados.find(p => p.id === packId);
  if (!pack) return;
  if (window.AndroidBridge && window.AndroidBridge.enviarPackWhatsApp) {
    window.AndroidBridge.enviarPackWhatsApp(JSON.stringify(pack));
  } else {
    alert("Pack '" + pack.titulo + " (Made By Lyam)' com " + pack.stickers.length + " stickers pronto!");
  }
}
