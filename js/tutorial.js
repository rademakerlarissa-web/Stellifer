(function () {
    "use strict";

    const guia = window.StelliferGuia;
    let chave;
    try {
        const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
        if (!guia || !usuario?.id_usuario || !usuario.nome_usuario) {
            return;
        }
        chave = "stellifer-tutorial:" + usuario.nome_usuario.toLowerCase();
        if (localStorage.getItem(chave) !== "pendente") {
            return;
        }
    } catch {
        return;
    }

    const etapas = [
        {
            alvo: ".welcome .add-button",
            titulo: "Guarde sua primeira história",
            texto: "Oi! Eu sou a fadinha do Stellifer. Use Adicionar obra para guardar um livro, filme, série ou outra história no seu diário."
        },
        {
            alvo: ".welcome .add-button",
            titulo: "Vídeos nas obras",
            texto: "Quer guardar um trailer ou outro vídeo? Ao adicionar ou editar uma obra, vá até Vídeos, cole o link do YouTube, clique em Adicionar vídeo e depois em Salvar."
        },
        {
            alvo: 'header nav a[href="diario.html"]',
            titulo: "Meu Diário",
            texto: "No Meu Diário, busque suas obras por título ou autor e filtre por tipo ou status. Abra uma obra para atualizar o status ou vá em Minhas Anotações para guardar suas impressões."
        },
        {
            alvo: ".rating-card",
            titulo: "Suas estatísticas",
            texto: "Na página inicial, os gráficos mostram suas notas e sua atividade conforme você preenche o diário."
        },
        {
            alvo: 'header nav a[href="conquistas.html"]',
            titulo: "Conquistas e perfil",
            texto: "Em Conquistas, você acompanha os marcos que desbloqueou. No Perfil, pode editar seus dados. Pronto! Nos vemos pelo site."
        }
    ];

    const painel = document.createElement("section");
    painel.className = "m-tutorial";
    painel.setAttribute("role", "dialog");
    painel.setAttribute("aria-labelledby", "m-tutorial-titulo");
    painel.innerHTML = '<div class="m-tutorial-conteudo" aria-live="polite">' +
        '<p class="m-tutorial-etapa"></p><h2 id="m-tutorial-titulo"></h2><p class="m-tutorial-texto"></p>' +
        '</div><div class="m-tutorial-acoes">' +
        '<button type="button" class="m-tutorial-pular">Pular tutorial</button>' +
        '<button type="button" class="m-tutorial-proximo">Próximo</button></div>';
    document.body.appendChild(painel);

    const progresso = painel.querySelector(".m-tutorial-etapa");
    const titulo = painel.querySelector("h2");
    const texto = painel.querySelector(".m-tutorial-texto");
    const proximo = painel.querySelector(".m-tutorial-proximo");
    let indice = 0;
    let destaque;

    function posicionarFadinha() {
        const r = destaque?.getBoundingClientRect();
        const largura = window.innerWidth;
        const altura = window.innerHeight;
        const margem = Math.min(62, largura / 2);
        const acimaPainel = Math.max(72, painel.getBoundingClientRect().top - 50);
        const abaixoCabecalho = Math.min(acimaPainel,
            Math.max(72, (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) + 55));
        const aoLado = r && r.right + 62 < largura ? r.right + 52 : r ? r.left - 52 : largura - margem;
        const pertoDoAlvo = r ? r.top + Math.min(r.height / 2, 56) : acimaPainel;
        guia.levarAte(
            Math.max(margem, Math.min(largura - margem, aoLado)),
            Math.max(abaixoCabecalho, Math.min(altura - 50, acimaPainel, pertoDoAlvo))
        );
    }

    function mostrarEtapa() {
        destaque?.classList.remove("m-tutorial-destaque");
        const etapa = etapas[indice];
        const alvo = document.querySelector(etapa.alvo);
        destaque = alvo?.getClientRects().length ? alvo : null;
        destaque?.classList.add("m-tutorial-destaque");
        if (destaque && !destaque.closest("header")) {
            destaque.scrollIntoView({ block: "center", behavior: "instant" });
        }

        progresso.textContent = (indice + 1) + " de " + etapas.length;
        titulo.textContent = etapa.titulo;
        texto.textContent = etapa.texto;
        proximo.textContent = indice === etapas.length - 1 ? "Concluir" : "Próximo";
        posicionarFadinha();
    }

    function encerrar() {
        destaque?.classList.remove("m-tutorial-destaque");
        document.removeEventListener("keydown", aoPressionarTecla);
        window.removeEventListener("resize", posicionarFadinha);
        painel.remove();
        guia.encerrar();
        try {
            localStorage.removeItem(chave);
        } catch {
            // O tour já foi encerrado nesta página.
        }
        document.querySelector(".welcome .add-button")?.focus({ preventScroll: true });
    }

    function aoPressionarTecla(evento) {
        if (evento.key === "Escape") {
            encerrar();
        }
    }

    painel.querySelector(".m-tutorial-pular").addEventListener("click", encerrar);
    proximo.addEventListener("click", function () {
        indice += 1;
        if (indice < etapas.length) {
            mostrarEtapa();
        } else {
            encerrar();
        }
    });
    document.addEventListener("keydown", aoPressionarTecla);
    window.addEventListener("resize", posicionarFadinha);
    mostrarEtapa();
    proximo.focus({ preventScroll: true });
})();
