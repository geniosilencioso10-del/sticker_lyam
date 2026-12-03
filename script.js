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
  const baseDisponivel = todasUrls.length > 0 ? todasUrls : poolTema;

  if (!baseDisponivel || baseDisponivel.length === 0) {
    return montarPoolBase(packInfo.temaObj, packInfo.indiceGlobal);
  }

  const stickers30 = [];
  const passo = (packInfo.indiceGlobal * 13) + 1;
  const inicio = (packInfo.indiceGlobal * 29) % baseDisponivel.length;

  for (let i = 0; i < STICKERS_POR_PACK; i++) {
    const idx = (inicio + i * passo) % baseDisponivel.length;
    stickers30.push({
      slot: i + 1,
      img: baseDisponivel[idx],
      som: null
    });
  }

  return stickers30;
}
