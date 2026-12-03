const packsData = [
  {
    id: 1,
    titulo: "Memes & Reações",
    autor: "Made By Lyam",
    categoria: "estatico",
    stickers: [
      { img: "https://em-content.zobj.net/source/apple/391/melting-face_1fae0.png", som: null },
      { img: "https://em-content.zobj.net/source/apple/391/skull_1f480.png", som: null },
      { img: "https://em-content.zobj.net/source/apple/391/clown-face_1f921.png", som: null },
      { img: "https://em-content.zobj.net/source/apple/391/moyai_1f5ff.png", som: null }
    ]
  },
  {
    id: 2,
    titulo: "Efeitos Sonoros Virais 🔊",
    autor: "Made By Lyam",
    categoria: "som",
    stickers: [
      { img: "https://em-content.zobj.net/source/apple/391/loudspeaker_1f4e2.png", som: "https://www.myinstants.com/media/sounds/vine-boom.mp3" },
      { img: "https://em-content.zobj.net/source/apple/391/police-car-light_1f6a8.png", som: "https://www.myinstants.com/media/sounds/erro.mp3" },
      { img: "https://em-content.zobj.net/source/apple/391/drum_1f941.png", som: "https://www.myinstants.com/media/sounds/badumtss.mp3" },
      { img: "https://em-content.zobj.net/source/apple/391/fire_1f525.png", som: "https://www.myinstants.com/media/sounds/anime-wow-sound-effect.mp3" }
    ]
  },
  {
    id: 3,
    titulo: "Anime & Aura",
    autor: "Made By Lyam",
    categoria: "anime",
    stickers: [
      { img: "https://em-content.zobj.net/source/apple/391/high-voltage_26a1.png", som: null },
      { img: "https://em-content.zobj.net/source/apple/391/japanese-ogre_1f479.png", som: null },
      { img: "https://em-content.zobj.net/source/apple/391/crossed-swords_2694-fe0f.png", som: null },
      { img: "https://em-content.zobj.net/source/apple/391/crown_1f451.png", som: null }
    ]
  }
];

let meuPack = [];
let somAnexadoBase64 = null;
let modoBorracha = false;
const canvas = document.getElementById("stickerCanvas");
const ctx = canvas.getContext("2d");

window.onload = () => {
  renderizarPacks(packsData);
  configurarDesenho();
};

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

function renderizarPacks(lista) {
  const container = document.getElementById("lista-packs");
  container.innerHTML = "";

  lista.forEach(pack => {
    const stickersHTML = pack.stickers.map(st => `
      <div class="sticker-box" onclick="interagirSticker('${st.img}', '${st.som || ''}')">
        <img src="${st.img}" alt="Sticker">
        ${st.som ? '<span class="sound-indicator">🔊</span>' : ''}
      </div>
    `).join("");

    container.innerHTML += `
      <div class="pack-card">
        <div class="pack-top">
          <div>
            <div class="pack-title">${pack.titulo}</div>
            <span class="pack-author">${pack.autor}</span>
          </div>
          <button class="btn-whatsapp-send" onclick="exportarPackPronto(${pack.id})">+ WhatsApp</button>
        </div>
        <div class="pack-stickers-row">
          ${stickersHTML}
        </div>
      </div>
    `;
  });
}

function filtrarPacks(cat, btn) {
  document.querySelectorAll(".cat-chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");

  if (cat === "todos") {
    renderizarPacks(packsData);
  } else {
    const filtrados = packsData.filter(p => p.categoria === cat);
    renderizarPacks(filtrados);
  }
}

function interagirSticker(imgUrl, somUrl) {
  if (somUrl) {
    const audio = new Audio(somUrl);
    audio.play();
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
  if (!file) {
    somAnexadoBase64 = null;
    return;
  }
  const reader = new FileReader();
  reader.onload = function(event) {
    somAnexadoBase64 = event.target.result;
  };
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
  alert(modoBorracha ? "Borracha ativada! Passe o dedo na imagem para apagar o fundo." : "Borracha desativada.");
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
  meuPack.push({
    img: webpData,
    som: somAnexadoBase64
  });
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
  if (item && item.som) {
    new Audio(item.som).play();
  }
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
    alert("Pack 'Made By Lyam' pronto! Instale o APK oficial para enviar direto ao WhatsApp.");
  }
}

function exportarPackPronto(packId) {
  const pack = packsData.find(p => p.id === packId);
  if (window.AndroidBridge && window.AndroidBridge.enviarPackWhatsApp) {
    window.AndroidBridge.enviarPackWhatsApp(JSON.stringify(pack));
  } else {
    alert("Pack '" + pack.titulo + " (Made By Lyam)' pronto para envio no App!");
  }
}

