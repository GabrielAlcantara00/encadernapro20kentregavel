(() => {
  "use strict";

  const data = window.catalogo;
  const site = "EncadernaPro20k";
  const main = document.getElementById("conteudo");
  const header = document.getElementById("topo");
  const footer = document.getElementById("rodape");
  const secoes = [
    ["acervo", "Acervo"],
    ["colecoes", "Coleções"],
    ["extras", "Extras"],
    ["bonus", "Bônus"],
    ["packs", "Packs"]
  ];
  const grupos = ["acervo", "extras", "bonus", "packs"];
  const itens = grupos.flatMap((grupo) => data[grupo].map((item) => ({ ...item, grupo })));
  const itemPorId = new Map(itens.map((item) => [item.id, item]));
  const colecaoPorId = new Map(data.colecoes.map((item) => [item.id, item]));
  const filtroPorId = new Map(data.filtros.map((filtro) => [filtro.id, filtro.nome]));
  const numero = new Intl.NumberFormat("pt-BR");
  const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const icones = {
    busca: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.3 4.3"/>',
    seta: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    voltar: '<path d="M20 12H5m6 6-6-6 6-6"/>',
    subir: '<path d="M12 20V5m-6 6 6-6 6 6"/>',
    abrir: '<path d="M14 4h6v6m0-6-9 9m8 0v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6"/>',
    pasta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    cadeado: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    brilho: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
    folha: '<path d="M4 20c1-9 6-14 16-15-1 9-6 14-15 14m0 0 8-7"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    coracao: '<path d="M12 20s-8-5-9.5-9C.9 7.3 3.5 4 7 4c2 0 3.6 1 5 3 1.4-2 3-3 5-3 3.5 0 6.1 3.3 4.5 7C20 15 12 20 12 20Z"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    livro: '<rect x="6" y="3" width="14" height="18" rx="2"/><path d="M3 6.5h5m-5 5.5h5m-5 5.5h5m4-7.5h4m-4 4h4"/>'
  };

  const icon = (name) => `<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icones[name]}</svg>`;
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const normalizar = (value) => String(value).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const arquivos = (qtd) => qtd ? `${numero.format(qtd)} ${qtd === 1 ? "arquivo" : "arquivos"}` : "";
  const rotaColecao = (id) => `#/colecao/${encodeURIComponent(id)}`;
  const rotaItem = (item) => ["acervo", "extras"].includes(item.grupo)
    ? `#/categoria/${item.id}` : `#/abrir/${item.id}`;
  const marca = () => `<a class="marca" href="#/" aria-label="${site}, início">
    <img src="img/marca/encadernapro.svg" alt="" width="36" height="36">
    <span>EncadernaPro<span class="marca-destaque">20k</span></span>
  </a>`;
  const imagem = (path, eager = false) => `<img src="${escape(path)}" alt="" decoding="async"${eager ? "" : ' loading="lazy"'}>`;
  const seloNovidade = (col) => col.novidade ? `<span class="selo-novidade">${icon("brilho")} Novidade</span>` : "";
  const miniatura = (item, eager = false) => item.capa
    ? imagem(item.capa, eager)
    : `<span class="azulejo ${escape(item.cor || "")}">${icon(item.icone || "livro")}</span>`;
  const voltar = (href = "#/", texto = "Voltar à biblioteca") => `<a class="voltar" href="${href}">${icon("voltar")} ${texto}</a>`;

  function moldura(ativo) {
    header.innerHTML = `<div class="largura topo-in">${marca()}
      <nav class="navegacao" aria-label="Seções da biblioteca">
        ${secoes.map(([id, nome]) => `<a href="#/inicio/${id}"${id === ativo ? ' aria-current="location"' : ""}>${nome}</a>`).join("")}
      </nav>
      <a class="atalho-busca" href="#/busca" aria-label="Buscar na biblioteca" title="Buscar na biblioteca">${icon("busca")}</a>
    </div>`;
  }

  footer.innerHTML = `<div class="largura rodape-in">${marca()}<a class="voltar" href="#/">Voltar ao início ${icon("subir")}</a></div>`;

  function busca(termo = "") {
    return `<form class="busca" role="search">
      ${icon("busca")}
      <input name="q" type="search" value="${escape(termo)}" placeholder="Busque agendas, capas, temas…" aria-label="Buscar na biblioteca" required>
      <button type="submit">Buscar</button>
    </form>`;
  }

  function cabecalho(titulo, descricao, tag = "") {
    return `<div class="secao-cab">
      ${tag ? `<span class="rotulo">${escape(tag)}</span>` : ""}
      <h2>${escape(titulo)}</h2>${descricao ? `<p>${escape(descricao)}</p>` : ""}
    </div>`;
  }

  function filtros(base, ativo) {
    return `<nav class="filtros" aria-label="Filtrar por tema">
      ${[{ id: "", nome: "Todas" }, ...data.filtros].map(({ id, nome }) => `<a href="${base}${id ? `/${id}` : ""}"${id === ativo ? ' aria-current="page"' : ""}>${escape(nome)}</a>`).join("")}
    </nav>`;
  }

  function cartaoItem(item) {
    const compra = item.grupo === "packs" && item.checkout;
    const detalhe = item.aberto ? arquivos(item.qtd) || "Acessar" : `R$ ${item.preco} · Pack pago`;
    return `<a class="cartao cartao-item" href="${escape(compra || rotaItem(item))}"${compra ? ' target="_blank" rel="noopener noreferrer"' : ""}>
      <div class="capa-item">${miniatura(item)}</div>
      <div class="cartao-corpo">
        <h3>${escape(item.nome)}</h3>
        ${item.sub ? `<p>${escape(item.sub)}</p>` : ""}
        <span class="cartao-rodape${compra ? " cartao-compra" : ""}"><span>${escape(detalhe)}</span>${compra ? `<span class="acao">Comprar ${icon("abrir")}</span>` : `<span class="cartao-seta">${icon(item.aberto ? "seta" : "cadeado")}</span>`}</span>
      </div>
    </a>`;
  }

  function linkPasta(link, label, nome = "") {
    if (!link) return '<span class="indisponivel">Indisponível</span>';
    const externo = /^https?:\/\//.test(link);
    return `<a class="acao" href="${escape(link)}"${externo ? ' target="_blank" rel="noopener noreferrer"' : ""}${nome ? ` aria-label="${escape(`${label} — ${nome}`)}"` : ""}>${escape(label)} ${icon(externo ? "abrir" : "seta")}</a>`;
  }

  function acoesPasta(pasta, label, nome = "", compacto = false) {
    if (!pasta?.formatos?.length) return linkPasta(pasta?.link, label, nome);
    return `<div class="acoes-pasta">${pasta.formatos.map((formato) =>
      linkPasta(formato.link, compacto ? formato.nome : `${label} ${formato.nome}`, nome)
    ).join("")}</div>`;
  }

  function cartaoColecao(col, categoria) {
    const rota = rotaColecao(col.id);
    const pasta = categoria ? col[categoria.grupo][categoria.id] : null;
    const detalhes = [col.paleta, arquivos(pasta?.qtd)].filter(Boolean).join(" · ");
    const acoes = pasta?.modelos
      ? linkPasta(`${rota}/${categoria.id}`, `${pasta.modelos.length} modelos`, `${categoria.nome} · ${col.motivo}`)
      : categoria ? acoesPasta(pasta, "Baixar", `${categoria.nome} · ${col.motivo} · ${col.paleta}`, true) : "";
    return `<article class="cartao cartao-colecao${col.novidade ? " colecao-novidade" : ""}">
      <a class="capa-colecao" href="${rota}" aria-label="${escape(`Ver coleção ${col.motivo} · ${col.paleta}`)}">${imagem(col.mini)}</a>
      <div class="cartao-corpo">
        ${seloNovidade(col)}
        <h3><a href="${rota}">${escape(col.motivo)}</a></h3>
        <p>${escape(detalhes)}</p>
        ${acoes}
      </div>
    </article>`;
  }

  function grade(items, render, classe = "") {
    return items.length
      ? `<div class="grade ${classe}">${items.map(render).join("")}</div>`
      : '<p class="vazio">Nenhuma coleção encontrada neste tema.</p>';
  }

  function inicio() {
    const cartoes = (grupo) => grade(itens.filter((item) => item.grupo === grupo), cartaoItem, grupo === "extras" || grupo === "bonus" ? "grade-cinco" : "");
    return `
      <section class="hero" aria-labelledby="titulo-inicio">
        <div class="hero-foto" aria-hidden="true"><img src="img/marca/banner-mesa.webp" srcset="img/marca/banner-mesa-p.webp 900w, img/marca/banner-mesa.webp 1800w" sizes="(max-width: 700px) 900px, 1800px" alt="" fetchpriority="high" width="1800" height="686"></div>
        <div class="hero-conteudo">
          <span class="rotulo">Biblioteca de encadernação</span>
          <h1 id="titulo-inicio">O que vamos <em>encadernar</em> hoje?</h1>
          <p>Agendas, planners, capas e miolos prontos para imprimir.</p>
          ${busca()}
        </div>
      </section>
      <section class="secao" id="acervo">
        ${cabecalho("Seu acervo 2027", `${arquivos(data.total)} prontos para imprimir`, "Acervo")}
        ${cartoes("acervo")}
      </section>
      <section class="secao" id="colecoes">
        <div class="secao-linha">${cabecalho("Escolha pelo tema", `${numero.format(data.colecoes.length)} coleções com agendas, capas, planners e cadernos no mesmo tema`, "Coleções")}
          <a class="botao-contorno" href="#/colecoes">Ver todas as coleções ${icon("seta")}</a>
        </div>
        ${filtros("#/colecoes", "")}
        ${grade(data.colecoes.slice(0, 10), (col) => cartaoColecao(col), "grade-colecoes grade-cinco")}
      </section>
      <section class="secao" id="extras">
        ${cabecalho("Categorias extras", "")}
        ${cartoes("extras")}
      </section>
      <section class="secao" id="bonus">
        ${cabecalho("Bônus", "")}
        ${cartoes("bonus")}
      </section>
      <section class="secao" id="packs">
        ${cabecalho("Packs extras", "")}
        ${cartoes("packs")}
      </section>`;
  }

  function capa(item) {
    const detalhes = [item.sub, arquivos(item.qtd)].filter(Boolean).join(" · ");
    return `<div class="capa-pagina"><div class="capa-pagina-img">${miniatura(item, true)}</div>
      <div><h1>${escape(item.nome)}</h1>${detalhes ? `<p>${escape(detalhes)}</p>` : ""}</div>
    </div>`;
  }

  function categoria(item, filtro) {
    const lista = data.colecoes.filter((col) => col[item.grupo][item.id] && (!filtro || col.tags.includes(filtro)));
    return `${voltar(`#/inicio/${item.grupo}`)}${capa(item)}
      ${filtros(rotaItem(item), filtro)}
      <p class="quantidade">${numero.format(lista.length)} ${lista.length === 1 ? "coleção" : "coleções"}</p>
      ${grade(lista, (col) => cartaoColecao(col, item), "grade-colecoes")}`;
  }

  function colecoes(filtro) {
    const lista = data.colecoes.filter((col) => !filtro || col.tags.includes(filtro));
    return `${voltar("#/inicio/colecoes")}<div class="pagina-cab">
      <h1>${escape(filtroPorId.get(filtro) || "Todas as coleções")}</h1>
      <p>${numero.format(lista.length)} ${lista.length === 1 ? "coleção" : "coleções"}</p>
    </div>${filtros("#/colecoes", filtro)}${grade(lista, (col) => cartaoColecao(col), "grade-colecoes")}`;
  }

  function linhaPasta(pasta) {
    const detalhe = [pasta.sub, arquivos(pasta.qtd)].filter(Boolean).join(" · ");
    const label = pasta.interno ? "Abrir" : pasta.video ? "Assistir" : pasta.acao || "Baixar";
    const ancora = pasta.ancora ? ` id="modelos-${escape(pasta.ancora)}"` : "";
    return `<li${ancora} class="pasta${pasta.formatos?.length ? " pasta-com-formatos" : ""}">
      <span class="pasta-icone">${icon(pasta.link || pasta.formatos?.some((formato) => formato.link) ? "pasta" : "cadeado")}</span>
      <div class="pasta-info"><h3>${escape(pasta.nome)}</h3>${detalhe ? `<p>${escape(detalhe)}</p>` : ""}</div>
      ${acoesPasta(pasta, label, pasta.nome)}
    </li>`;
  }

  function listaPastas(pastas) {
    return `<ul class="pastas">${pastas.map(linhaPasta).join("")}</ul>`;
  }

  function colecao(col) {
    const pastas = (grupo) => itens.filter((item) => item.grupo === grupo && col[grupo][item.id])
      .flatMap((item) => {
        const pasta = col[grupo][item.id];
        if (!pasta.modelos) return [{ nome: item.nome, ...pasta }];
        return pasta.modelos.map((modelo, i) => i === 0 ? { ...modelo, ancora: item.id } : modelo);
      });
    const extras = pastas("extras");
    return `${voltar("#/colecoes", "Todas as coleções")}
      <div class="capa-pagina capa-pagina-colecao"><div class="capa-pagina-img">${imagem(col.mini, true)}</div>
        <div>${seloNovidade(col)}<span class="rotulo">${escape(col.id)}</span><h1>${escape(col.motivo)}</h1><p>${escape(col.paleta)}</p>
          ${col.descricao ? `<p>${escape(col.descricao)}</p>` : ""}
          ${col.link ? `<div class="colecao-acoes">${linkPasta(col.link, "Abrir coleção completa", col.motivo)}</div>` : ""}
        </div>
      </div>
      ${col.inicio?.length ? `<section class="secao secao-pastas">${cabecalho("Comece por aqui", "")}${listaPastas(col.inicio)}</section>` : ""}
      <section class="secao secao-pastas">${cabecalho("Acervo", "")}${listaPastas(pastas("acervo"))}</section>
      ${extras.length ? `<section class="secao secao-pastas">${cabecalho("Extras da coleção", "")}${listaPastas(extras)}</section>` : ""}
      ${col.metodo?.length ? `<section class="secao secao-pastas">${cabecalho(col.tituloMetodo || "Ficha e mockup", "")}${listaPastas(col.metodo.map((pasta) => ({ ...pasta, acao: "Abrir" })))}</section>` : ""}`;
  }

  function detalhe(item) {
    if (item.grupo === "packs" && item.checkout) {
      return `${voltar("#/inicio/packs")}${capa(item)}
        <div class="colecao-acoes">${linkPasta(item.checkout, `Comprar por R$ ${item.preco}`, item.nome)}</div>`;
    }
    return `${voltar(`#/inicio/${item.grupo}`)}${capa(item)}
      ${item.aberto ? "" : '<p class="vazio">Os arquivos deste pack pago não estão disponíveis neste catálogo.</p>'}
      ${listaPastas(item.pastas || [])}`;
  }

  function resultados(q) {
    const palavras = normalizar(q).trim().split(/\s+/).filter(Boolean);
    const contem = (partes) => {
      const texto = normalizar(partes.filter(Boolean).join(" "));
      return palavras.every((palavra) => texto.includes(palavra));
    };
    const resultadosItens = palavras.length ? itens.filter((item) => contem([item.nome, item.sub, ...(item.pastas || []).map((pasta) => pasta.nome)])) : [];
    const resultadosCols = palavras.length ? data.colecoes.filter((col) => contem([col.id, col.nome, col.motivo, col.paleta, ...col.tags.map((tag) => filtroPorId.get(tag))])) : [];
    const total = resultadosItens.length + resultadosCols.length;
    return `${voltar()}<div class="pagina-cab"><h1>Buscar na biblioteca</h1></div>${busca(q)}
      ${palavras.length ? `<p class="quantidade">${numero.format(total)} ${total === 1 ? "resultado" : "resultados"} para “${escape(q)}”</p>` : ""}
      ${resultadosItens.length ? grade(resultadosItens, cartaoItem) : ""}
      ${resultadosCols.length ? `<div class="resultados-colecoes">${grade(resultadosCols, (col) => cartaoColecao(col), "grade-colecoes")}</div>` : ""}
      ${palavras.length && !total ? '<p class="vazio">Tente buscar pelo tipo de arquivo, pelo nome da coleção ou pela cor.</p>' : ""}`;
  }

  function calculadora() {
    const campo = (nome, label, valor = 0, max = "") => `<label>${label}
      <input name="${nome}" type="number" min="0" step="0.01" value="${valor}"${max ? ` max="${max}"` : ""} required>
    </label>`;
    return `${voltar("#/abrir/calculadora", "Voltar ao bônus")}
      <div class="pagina-cab"><h1>Calculadora de Preço da Papeleira</h1><p>Calcule o preço de venda por unidade.</p></div>
      <form class="calculadora">
        <div class="calculadora-campos">
          ${campo("materiais", "Materiais e embalagem (R$)")}
          ${campo("tempo", "Tempo por unidade (horas)")}
          ${campo("hora", "Valor da hora de trabalho (R$)")}
          ${campo("outros", "Outros custos por unidade (R$)")}
          ${campo("taxa", "Taxas sobre a venda (%)", 0, 99.99)}
          ${campo("margem", "Margem de lucro desejada (%)", 30, 99.99)}
        </div>
        <button class="acao" type="submit">Calcular</button>
        <output aria-live="polite"></output>
      </form>`;
  }

  function calcular(form) {
    const campos = form.elements;
    const output = form.querySelector("output");
    const custo = campos.materiais.valueAsNumber + campos.tempo.valueAsNumber * campos.hora.valueAsNumber + campos.outros.valueAsNumber;
    const taxa = campos.taxa.valueAsNumber / 100;
    const margem = campos.margem.valueAsNumber / 100;
    if (taxa + margem >= 1) {
      output.textContent = "A soma das taxas e da margem precisa ficar abaixo de 100%.";
      return;
    }
    const preco = (percentual) => reais.format(Math.ceil(custo / (1 - percentual) * 100 - 1e-8) / 100);
    output.innerHTML = `<div><span>Preço mínimo</span><strong>${preco(taxa)}</strong></div>
      <div><span>Preço com margem</span><strong>${preco(taxa + margem)}</strong></div>`;
  }

  function navegar() {
    let partes;
    try {
      partes = location.hash.slice(2).split("/").map(decodeURIComponent);
    } catch {
      partes = [];
    }
    const [pagina, id = "", tema = ""] = partes;
    const item = itemPorId.get(id);
    const col = colecaoPorId.get(id);
    let titulo = "";
    let secao = "";
    let html;
    switch (pagina) {
      case "categoria":
        if (!item || !["acervo", "extras"].includes(item.grupo)) break;
        titulo = item.nome;
        secao = item.grupo;
        html = categoria(item, filtroPorId.has(tema) ? tema : "");
        break;
      case "colecoes":
        titulo = filtroPorId.get(id) || "Coleções";
        secao = "colecoes";
        html = colecoes(filtroPorId.has(id) ? id : "");
        break;
      case "colecao":
        if (!col) break;
        titulo = col.motivo;
        secao = "colecoes";
        html = colecao(col);
        break;
      case "abrir":
        if (!item || !["bonus", "packs"].includes(item.grupo)) break;
        titulo = item.nome;
        secao = item.grupo;
        html = detalhe(item);
        break;
      case "busca":
        titulo = "Busca";
        html = resultados(id);
        break;
      case "calculadora":
        titulo = "Calculadora de preço";
        secao = "bonus";
        html = calculadora();
        break;
      case "inicio":
        secao = secoes.some(([chave]) => chave === id) ? id : "";
        break;
    }
    moldura(secao);
    if (html || main.dataset.pagina !== "inicio") {
      main.innerHTML = html || inicio();
      main.dataset.pagina = html ? "interna" : "inicio";
    }
    document.title = titulo ? `${titulo} · ${site}` : site;
    const modelos = pagina === "colecao" && tema && document.getElementById(`modelos-${tema}`);
    if (modelos) modelos.scrollIntoView();
    else if (!html && secao) document.getElementById(secao).scrollIntoView();
    else window.scrollTo(0, 0);
  }

  document.querySelector(".pular").addEventListener("click", (event) => {
    event.preventDefault();
    main.focus();
    main.scrollIntoView();
  });
  main.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    if (form.matches(".busca")) {
      const termo = new FormData(form).get("q").trim();
      if (termo) location.hash = `#/busca/${encodeURIComponent(termo)}`;
    }
    if (form.matches(".calculadora")) calcular(form);
  });
  window.addEventListener("hashchange", navegar);
  navegar();
})();
