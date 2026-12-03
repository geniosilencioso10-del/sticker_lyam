document.addEventListener("DOMContentLoaded", function () {
  var alvo = document.getElementById("lista-packs") || document.body;
  alvo.innerHTML = "";

  var caixa = document.createElement("div");
  caixa.style.padding = "12px";
  caixa.style.color = "#ffffff";
  caixa.style.background = "#181d2b";
  caixa.style.borderRadius = "12px";
  caixa.style.margin = "10px";

  var btn = document.createElement("button");
  btn.textContent = "Testar clique";
  btn.style.padding = "10px 16px";
  btn.style.marginBottom = "10px";

  var status = document.createElement("div");
  status.textContent = "Página carregada. Toque no botão para testar.";

  btn.onclick = function () {
    status.textContent = "Botão respondeu! (" + new Date().toLocaleTimeString() + ")";
  };

  caixa.appendChild(btn);
  caixa.appendChild(status);
  alvo.appendChild(caixa);
});
