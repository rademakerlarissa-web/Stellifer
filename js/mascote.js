(function () {
    "use strict";

    // Recorte na folha e posição do corpo em cada pose. A âncora mantém a
    // fadinha no mesmo lugar quando as asas mudam de tamanho ou de ângulo.
    const quadros = [
        { x: 100, y: 0, largura: 420, altura: 620, corpoX: 352, corpoY: 325 },
        { x: 615, y: 48, largura: 615, altura: 572, corpoX: 949, corpoY: 325 },
        { x: 100, y: 636, largura: 420, altura: 576, corpoX: 352, corpoY: 916 },
        { x: 642, y: 636, largura: 536, altura: 576, corpoX: 949, corpoY: 916 },
        { x: 0, y: 0, largura: 1235, altura: 1274, corpoX: 617, corpoY: 582 },
        { x: 118, y: 4, largura: 422, altura: 633, corpoX: 357, corpoY: 449 },
        { x: 682, y: 4, largura: 422, altura: 633, corpoX: 919, corpoY: 449 },
        { x: 122, y: 639, largura: 422, altura: 622, corpoX: 357, corpoY: 1074 },
        { x: 184, y: 0, largura: 604, altura: 880, corpoX: 500, corpoY: 630 },
        { x: 996, y: 0, largura: 604, altura: 880, corpoX: 1312, corpoY: 630 },
        { x: 0, y: 0, largura: 1235, altura: 1274, corpoX: 617, corpoY: 810 },
        { x: 0, y: 0, largura: 1536, altura: 1024, corpoX: 876, corpoY: 964 }
    ];
    // Pontos de apoio locais nas células de 362 × 362 do fadinho.
    const apoiosFadinho = [
        [217, 190], [217, 190], [217, 190], [217, 190],
        [188, 181], [206, 252], [204, 252], [203, 252],
        [190, 272], [190, 272], [190, 272], [179, 328]
    ];
    const chavePersonagem = "stellifer-personagem-mascote";
    let personagem = "fadinha";
    try {
        if (localStorage.getItem(chavePersonagem) === "fadinho") {
            personagem = "fadinho";
        }
    } catch {
        // A escolha ainda funciona nesta página com o armazenamento indisponível.
    }
    const quadroCocegas = 4;
    const quadroLendo = 5;
    const quadroVirandoPagina = 6;
    const quadroSusto = 7;
    const quadroBalanco = 8;
    const quadroAchou = 10;
    const quadroCuriosa = 11;
    const esperaLeitura = 15000;
    const duracaoPouso = 1250;
    const intervaloPagina = 5000;
    const tempoVirarPagina = 1100;
    const tempoCocegas = 1500;
    const plataformas = ".obra-card, .work-card, .stat-card, .conquista-card, .anotacao, .painel, .perfil-grande";
    const seletorCards = ".obra-card, .work-card, .stat-card, .conquista-card";
    const seletorRaminhos = ".m-raminho";
    const batidas = [0, 1, 2, 1, 3];
    const tempoQuadro = 78;
    const duracaoPiscada = 155;
    const pausaVooMin = 12000;
    const pausaVooMax = 18000;
    const tempoOlhar = 10000;
    const falas = [
        "Hi-hi! Quer ler comigo?",
        "Hi-hi! Você me encontrou!",
        "Hehe! Tem uma história boa por aqui?"
    ];
    const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
    const telaPequena = window.matchMedia("(max-width: 600px)");

    const raiz = document.createElement("div");
    raiz.id = "mascote";

    const sprite = document.createElement("div");
    sprite.className = "m-sprite";
    sprite.setAttribute("aria-hidden", "true");
    const cabeca = document.createElement("div");
    cabeca.className = "m-cabeca";
    const palpebras = [document.createElement("span"), document.createElement("span")];
    for (const palpebra of palpebras) {
        palpebra.className = "m-palpebra";
        cabeca.appendChild(palpebra);
    }
    sprite.appendChild(cabeca);
    raiz.appendChild(sprite);
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "m-interagir";
    botao.setAttribute("aria-label", "Cumprimentar a fadinha");
    raiz.appendChild(botao);

    const balao = document.createElement("div");
    balao.className = "m-balao";
    balao.setAttribute("role", "status");
    raiz.appendChild(balao);
    document.body.appendChild(raiz);

    const trocarMascote = document.createElement("button");
    trocarMascote.type = "button";
    trocarMascote.className = "m-trocar-mascote";
    document.body.appendChild(trocarMascote);

    const raminhos = document.createElement("div");
    raminhos.className = "m-raminhos";
    raminhos.setAttribute("aria-hidden", "true");
    for (const [formato, alturaAssento] of [["flores", 0.43], ["bifurcado", 0.26], ["curvo", 0.46]]) {
        const ramo = document.createElement("div");
        ramo.className = "m-raminho";
        ramo.dataset.formato = formato;
        ramo.dataset.alturaAssento = alturaAssento;
        raminhos.appendChild(ramo);
    }
    document.body.appendChild(raminhos);

    const topoPagina = document.querySelector(":is(.pagina-diario, .m-ramo-direita) .pagina-topo");
    if (topoPagina) {
        const posicionarPrimeiroRamo = function () {
            const fimDoTopo = topoPagina.getBoundingClientRect().bottom;
            const inicioDosRamos = raminhos.getBoundingClientRect().top;
            raminhos.style.setProperty("--m-ramo-apos-topo", (fimDoTopo - inicioDosRamos + 16) + "px");
        };
        posicionarPrimeiroRamo();
        const observarTopo = new ResizeObserver(posicionarPrimeiroRamo);
        observarTopo.observe(topoPagina);
        window.addEventListener("resize", posicionarPrimeiroRamo);
    }

    let x;
    let y;
    let direcao = -1;
    let trajeto;
    let animacao;
    let leituraEstatica;
    let quadroAtual;
    let escalaAtual;
    let ponteiro;
    let olhar = 0;
    let ultimoQuadroOlhar;
    let piscarEm = performance.now() + sortear(2000, 3000);
    let seguindoPonteiro = false;
    let reacaoAte = 0;
    let quadroReacao = quadroCocegas;
    let fecharBalao;
    let encerrarPose;
    let ultimaFala = -1;
    let lerDepoisDe = performance.now() + esperaLeitura;
    let pausaDepoisDe = lerDepoisDe - sortear(5600, 8200);
    let pouso;
    let assento;
    let esconderijo;
    let esconderDepoisDe = performance.now() + sortear(32000, 57000);
    let guia;

    function sortear(min, max) {
        return min + Math.random() * (max - min);
    }

    function limites() {
        const margemX = Math.min(telaPequena.matches ? 54 : 70, window.innerWidth / 2);
        const margemY = Math.min(60, window.innerHeight / 2);
        return {
            esquerda: margemX,
            direita: window.innerWidth - margemX,
            topo: Math.max(margemY, window.innerHeight * 0.30),
            base: Math.min(window.innerHeight - margemY, window.innerHeight * 0.84)
        };
    }

    function desenhar(indice, deslocamentoY = 0, pirueta = 0) {
        const personagemVisivel = guia ? "fadinha" : personagem;
        const fadinho = personagemVisivel === "fadinho";
        const cocegas = indice === quadroCocegas;
        const achou = indice === quadroAchou;
        const curiosa = indice === quadroCuriosa;
        const retrato = cocegas || achou;
        const balanco = indice >= quadroBalanco && indice < quadroAchou;
        const leitura = indice >= quadroLendo && indice < quadroBalanco;
        const escalaPose = curiosa
            ? (fadinho ? 1.3 : 0.35)
            : balanco ? 0.72
                : fadinho ? 1.6
                    : retrato ? 0.45
                        : leitura ? 0.93 : 1;
        const escala = (telaPequena.matches ? 0.133 : 0.165) * escalaPose;
        if (quadroAtual !== indice || escalaAtual !== escala) {
            const origemX = (indice % 4) * 362;
            const origemY = Math.floor(indice / 4) * 362;
            const [apoioX, apoioY] = apoiosFadinho[indice];
            const q = fadinho ? {
                x: origemX, y: origemY, largura: 362, altura: 362,
                corpoX: origemX + apoioX, corpoY: origemY + apoioY
            } : quadros[indice];
            sprite.style.width = q.largura * escala + "px";
            sprite.style.height = q.altura * escala + "px";
            const pose = curiosa ? "curiosa" : achou ? "achou" : cocegas ? "cocegas" : balanco ? "balanco" : leitura ? "leitura" : "voo";
            sprite.dataset.pose = pose;
            sprite.dataset.personagem = personagemVisivel;
            raiz.dataset.pose = pose;
            const larguraImagem = fadinho ? 1448 : retrato || curiosa ? q.largura : balanco ? 1774 : 1247;
            const alturaImagem = fadinho ? 1086 : retrato || curiosa ? q.altura : balanco ? 887 : 1261;
            sprite.style.backgroundSize = larguraImagem * escala + "px " + alturaImagem * escala + "px";
            sprite.style.backgroundPosition = -q.x * escala + "px " + -q.y * escala + "px";
            sprite.style.setProperty("--m-ancora-x", (q.x - q.corpoX) * escala + "px");
            sprite.style.setProperty("--m-ancora-y", (q.y - q.corpoY) * escala + "px");
            if (curiosa || balanco || indice < quadroCocegas) {
                alinharCabeca(q, escala, fadinho, curiosa, balanco);
            }
            quadroAtual = indice;
            escalaAtual = escala;
        }

        raiz.style.setProperty("--m-direcao", retrato ? 1 : direcao);
        raiz.style.setProperty("--m-pirueta", pirueta + "deg");
        raiz.style.transform = "translate3d(" + x + "px," + (y + deslocamentoY) + "px,0)";
        atualizarPiscada(curiosa || balanco || indice < quadroCocegas);
    }

    function alinharCabeca(q, escala, fadinho, curiosa, balanco) {
        // Centro e raios incluem o cabelo. O pivô do pescoço é independente do recorte.
        const [cx, cy, rx, ry, pescocoX, pescocoY, olhos] = fadinho
            ? curiosa ? [223, 116, 100, 100, 231, 191, [[226, 143, 22, 22], [262, 132, 18, 20]]]
                : balanco ? [174, 94, 97, 94, 188, 159, [[198, 109, 21, 22], [231, 105, 16, 19]]]
                    : [210, 105, 94, 87, 225, 163, [[237, 121, 22, 23], [270, 114, 16, 19]]]
            : curiosa ? [982, 322, 382, 318, 1028, 557, [[1072, 422, 77, 73], [1172, 398, 53, 66]]]
                : balanco ? [q.corpoX - q.x - 12, 210, 247, 233, q.corpoX - q.x + 16, 379,
                    [[q.corpoX - q.x - 28, 302, 65, 60], [q.corpoX - q.x + 58, 293, 59, 56]]]
                    : [q.corpoX - q.x, q.corpoY - q.y - 160, 147, 133, q.corpoX - q.x + 35, q.corpoY - q.y - 55,
                        [[q.corpoX - q.x + 35, q.corpoY - q.y - 127, 38, 39],
                            [q.corpoX - q.x + 73, q.corpoY - q.y - 138, 25, 37]]];
        sprite.style.setProperty("--m-rosto-x", cx * escala + "px");
        sprite.style.setProperty("--m-rosto-y", cy * escala + "px");
        sprite.style.setProperty("--m-rosto-largura", rx * escala + "px");
        sprite.style.setProperty("--m-rosto-altura", ry * escala + "px");
        sprite.style.setProperty("--m-pescoco-x", pescocoX * escala + "px");
        sprite.style.setProperty("--m-pescoco-y", pescocoY * escala + "px");
        palpebras.forEach(function (palpebra, i) {
            const [olhoX, olhoY, largura, altura] = olhos[i];
            palpebra.style.left = (olhoX - largura / 2) * escala + "px";
            palpebra.style.top = (olhoY - altura / 2) * escala + "px";
            palpebra.style.width = largura * escala + "px";
            palpebra.style.height = altura * escala + "px";
        });
    }

    function atualizarPiscada(poseComOlhos) {
        const tempo = performance.now();
        const decorrido = tempo - piscarEm;
        if (decorrido >= duracaoPiscada) {
            piscarEm = tempo + sortear(2000, 3000);
        }
        const piscando = poseComOlhos && !movimentoReduzido.matches &&
            decorrido >= 0 && decorrido < duracaoPiscada;
        sprite.classList.toggle("m-piscando", piscando);
        if (piscando) {
            sprite.style.setProperty("--m-piscar", Math.sin(Math.PI * decorrido / duracaoPiscada).toFixed(3));
        }
    }

    function planejarVoo(tempo) {
        const { esquerda, direita, topo, base } = limites();
        const largura = direita - esquerda;
        const alvoX = x > esquerda + largura / 2
            ? sortear(esquerda, esquerda + largura * 0.37)
            : sortear(direita - largura * 0.37, direita);
        const alvoY = sortear(topo, base);

        seguindoPonteiro = false;
        const distancia = Math.hypot(alvoX - x, alvoY - y);
        trajeto = {
            xInicial: x, yInicial: y, alvoX, alvoY,
            direcao: alvoX < x ? -1 : 1,
            partida: tempo + sortear(pausaVooMin, pausaVooMax),
            duracao: Math.max(1900, distancia / 0.15),
            arco: sortear(9, 23),
            pirueta: distancia > 90,
            observar: Math.random() < 0.55
        };
    }

    function acompanharPonteiro(tempo, sentada = false) {
        const emPausa = sentada || tempo < trajeto.partida;
        const dx = ponteiro ? ponteiro.x - x : 0;
        const dy = ponteiro ? ponteiro.y - y : 0;
        const alcance = seguindoPonteiro ? 560 : 420;
        seguindoPonteiro = Boolean(emPausa && (sentada || trajeto.observar) && ponteiro &&
            tempo - ponteiro.tempo < tempoOlhar && Math.hypot(dx, dy) < alcance);

        let alvo = 0;
        if (seguindoPonteiro) {
            // A faixa ao redor do corpo evita viradas repetidas quando o mouse cruza o centro.
            if (!sentada && Math.abs(dx) > 35) {
                direcao = Math.sign(dx);
            }
            const inclinacao = sentada ? dx * 0.045 : dx * direcao * 0.022 + dy * 0.035;
            alvo = Math.max(-7, Math.min(7, inclinacao));
        } else if (!emPausa) {
            direcao = trajeto.direcao;
        }

        const intervalo = Math.min(34, tempo - (ultimoQuadroOlhar ?? tempo - 16));
        ultimoQuadroOlhar = tempo;
        olhar += (alvo - olhar) * (1 - Math.exp(-intervalo / 155));
        sprite.style.setProperty("--m-olhar", olhar.toFixed(2) + "deg");
        sprite.classList.toggle("m-movendo-cabeca", Math.abs(olhar) > 0.35);
    }

    function pontoNoApoio(elemento) {
        if (!elemento?.isConnected) {
            return null;
        }
        const r = elemento.getBoundingClientRect();
        if (elemento.matches(seletorRaminhos)) {
            return {
                x: r.left + r.width / 2,
                y: r.top + r.height * Number(elemento.dataset.alturaAssento)
            };
        }
        const { direita } = limites();
        return { x: Math.min(r.right - 42, direita), y: r.top + 4 };
    }

    function posicaoApoio(elemento) {
        const ponto = pontoNoApoio(elemento);
        if (!ponto) {
            return null;
        }
        const r = elemento.getBoundingClientRect();
        if (elemento.matches(seletorRaminhos)) {
            const assentoY = ponto.y;
            const assentoX = ponto.x;
            if (assentoY < 125 || assentoY > window.innerHeight - 50 ||
                assentoX < 36 || assentoX > window.innerWidth - 36) {
                return null;
            }
            return ponto;
        }
        const { esquerda, direita } = limites();
        const pontoX = ponto.x;
        if (r.top < 125 || r.top > window.innerHeight - 65 ||
            r.width < 92 || r.height < 30 || pontoX < Math.max(r.left + 36, esquerda)) {
            return null;
        }
        // Confere a faixa interna da borda para excluir cards cobertos ou recortados.
        const superficie = document.elementsFromPoint(pontoX, r.top + 6)
            .find(alvo => !raiz.contains(alvo));
        if (!superficie || !elemento.contains(superficie)) {
            return null;
        }
        return ponto;
    }

    function buscarPouso(tempo) {
        const encontrar = function (seletor) {
            return Array.from(document.querySelectorAll(seletor)).find(posicaoApoio);
        };
        const card = lerDepoisDe - tempo > duracaoPouso + 1500 && Math.random() < 0.5
            ? encontrar(seletorCards) : null;
        const ramo = encontrar(seletorRaminhos);
        const elemento = card || (Math.random() < 0.5 && ramo) ||
            encontrar(".carousel-container") || encontrar(plataformas) || ramo;
        if (!elemento) {
            return false;
        }
        pouso = { elemento, inicio: tempo, origemX: x, origemY: y, curiosa: Boolean(card) };
        return true;
    }

    function abandonarLeitura(tempo) {
        pouso = null;
        assento = null;
        raiz.hidden = false;
        lerDepoisDe = tempo + esperaLeitura;
        pausaDepoisDe = lerDepoisDe - sortear(5600, 8200);
        planejarVoo(tempo);
    }

    function atualizarLeitura(tempo) {
        const apoio = assento || pouso;
        if (!apoio) {
            return false;
        }
        if (assento) {
            if (!assento.elemento.isConnected) {
                abandonarLeitura(tempo);
                return false;
            }
            raiz.hidden = false;
            const ponto = pontoNoApoio(assento.elemento);
            x = ponto.x;
            y = ponto.y;
            if (assento.leituraDesde != null) {
                const decorrido = tempo - assento.leituraDesde;
                const virando = decorrido >= intervaloPagina && decorrido % intervaloPagina < tempoVirarPagina;
                desenhar(virando ? quadroVirandoPagina : quadroLendo);
                return true;
            }
            if (tempo < lerDepoisDe) {
                const batida = movimentoReduzido.matches ? 0 : Math.floor((tempo - assento.inicio) / 520) % 2;
                if (!movimentoReduzido.matches) {
                    acompanharPonteiro(tempo, true);
                }
                desenhar(assento.curiosa ? quadroCuriosa : quadroBalanco + batida);
                return true;
            }

            assento.leituraDesde = tempo;
            desenhar(quadroLendo);
            return true;
        }

        const ponto = posicaoApoio(apoio.elemento);
        if (!ponto) {
            abandonarLeitura(tempo);
            return false;
        }

        if (pouso) {
            const progresso = movimentoReduzido.matches ? 1 : Math.min(1, (tempo - pouso.inicio) / duracaoPouso);
            const suave = progresso * progresso * (3 - 2 * progresso);
            x = pouso.origemX + (ponto.x - pouso.origemX) * suave;
            y = pouso.origemY + (ponto.y - pouso.origemY) * suave;
            if (progresso < 1) {
                direcao = ponto.x < pouso.origemX ? -1 : 1;
                desenhar(batidas[Math.floor(tempo / tempoQuadro) % batidas.length], -Math.sin(progresso * Math.PI) * 18);
                return true;
            }
            assento = {
                elemento: pouso.elemento, inicio: tempo,
                leituraDesde: null, curiosa: pouso.curiosa
            };
            pouso = null;
        }

        x = ponto.x;
        y = ponto.y;
        if (tempo < lerDepoisDe) {
            const batida = movimentoReduzido.matches ? 0 : Math.floor((tempo - assento.inicio) / 520) % 2;
            if (!movimentoReduzido.matches) {
                acompanharPonteiro(tempo, true);
            }
            desenhar(assento.curiosa ? quadroCuriosa : quadroBalanco + batida);
            return true;
        }

        assento.leituraDesde = tempo;
        desenhar(quadroLendo);
        return true;
    }

    function configurarEsconderijo(tempo) {
        esconderDepoisDe = tempo + sortear(45000, 90000);
        if (document.activeElement === botao) {
            return;
        }
        const altura = window.innerHeight;
        const rolagem = window.scrollY;
        const fim = document.documentElement.scrollHeight - 55;
        const acima = rolagem - 55 >= 120 ? Math.max(120, rolagem - altura * 0.45) : null;
        const abaixo = rolagem + altura + 55 <= fim ? Math.min(fim, rolagem + altura * 1.45) : null;
        const opcoes = [acima, abaixo].filter(ponto => ponto !== null);
        if (!opcoes.length) {
            return;
        }
        const destino = opcoes[Math.floor(Math.random() * opcoes.length)];
        const apoio = Array.from(document.querySelectorAll(plataformas + ", .carousel-container, " + seletorRaminhos))
            .map(elemento => ({ elemento, r: elemento.getBoundingClientRect() }))
            .filter(({ elemento, r }) => (elemento.matches(seletorRaminhos) || (r.width >= 92 && r.height >= 30)) &&
                r.top + rolagem >= 120 && r.top + rolagem <= fim &&
                (destino > rolagem ? r.top >= altura + 55 : r.top <= -55))
            .sort((a, b) => Math.abs(a.r.top + rolagem - destino) - Math.abs(b.r.top + rolagem - destino))[0];
        const modos = ["voo", "balanco", "leitura"];
        esconderijo = {
            yDocumento: apoio ? apoio.r.top + rolagem : destino,
            elemento: apoio?.elemento, inicio: tempo, origemX: x, origemY: y,
            abaixo: destino > rolagem, modo: apoio ? modos[Math.floor(Math.random() * modos.length)] : "voo"
        };
        pouso = null;
        assento = null;
        balao.textContent = "";
    }

    function verificarEsconderijo(tempo) {
        if (!esconderijo && assento?.leituraDesde == null && tempo >= esconderDepoisDe && tempo >= reacaoAte) {
            configurarEsconderijo(tempo);
        }
        if (!esconderijo) {
            return false;
        }

        const procura = esconderijo;
        const progresso = movimentoReduzido.matches ? 1 : Math.min(1, (tempo - procura.inicio) / 800);
        if (progresso < 1) {
            const saida = procura.abaixo ? window.innerHeight + 70 : -70;
            x = procura.origemX;
            y = procura.origemY + (saida - procura.origemY) * progresso;
            desenhar(batidas[Math.floor(tempo / tempoQuadro) % batidas.length]);
            return true;
        }

        const borda = procura.elemento && posicaoApoio(procura.elemento);
        const ponto = procura.elemento?.isConnected
            ? procura.elemento.getBoundingClientRect().top
            : procura.yDocumento - window.scrollY;
        if (procura.yDocumento > document.documentElement.scrollHeight - 35) {
            reiniciarEsconderijo(tempo);
            return false;
        }
        if (ponto < 105 || ponto > window.innerHeight - 40) {
            raiz.hidden = true;
            return true;
        }

        reiniciarEsconderijo(tempo);
        x = borda ? borda.x : limites().direita;
        y = borda ? borda.y : ponto;
        reacaoAte = tempo + tempoCocegas;
        quadroReacao = quadroAchou;
        mostrarFala("Hi-hi! Você me achou!");
        planejarVoo(reacaoAte);
        lerDepoisDe = reacaoAte + (procura.modo === "leitura" ? 0 : esperaLeitura);
        pausaDepoisDe = lerDepoisDe;
        if (borda && procura.modo !== "voo") {
            assento = {
                elemento: procura.elemento, inicio: reacaoAte, leituraDesde: null
            };
        }
        desenhar(quadroAchou);
        return true;
    }

    function reiniciarEsconderijo(tempo) {
        esconderijo = null;
        raiz.hidden = false;
        esconderDepoisDe = tempo + sortear(45000, 90000);
        abandonarLeitura(tempo);
    }

    function verificarLeitura(tempo) {
        if (!assento && !pouso && tempo >= pausaDepoisDe) {
            pausaDepoisDe = buscarPouso(tempo) ? Infinity : tempo + 1000;
        }
        return atualizarLeitura(tempo);
    }

    function voar(tempo) {
        if (guia) {
            const progresso = Math.min(1, Math.max(0, (tempo - guia.inicio) / 850));
            const suave = progresso * progresso * (3 - 2 * progresso);
            x = guia.origemX + (guia.destinoX - guia.origemX) * suave;
            y = guia.origemY + (guia.destinoY - guia.origemY) * suave;
            const quadro = batidas[Math.floor(tempo / tempoQuadro) % batidas.length];
            desenhar(quadro, -Math.sin(Math.PI * progresso) * 18);
            animacao = requestAnimationFrame(voar);
            return;
        }
        if (verificarEsconderijo(tempo)) {
            animacao = requestAnimationFrame(voar);
            return;
        }
        if (tempo < reacaoAte) {
            const decorrido = tempoCocegas - (reacaoAte - tempo);
            const salto = Math.abs(Math.sin(decorrido / 110)) * 7 * Math.max(0, 1 - decorrido / 900);
            desenhar(quadroReacao, -salto);
            animacao = requestAnimationFrame(voar);
            return;
        }
        if (verificarLeitura(tempo)) {
            animacao = requestAnimationFrame(voar);
            return;
        }

        const progresso = Math.min(1, Math.max(0, (tempo - trajeto.partida) / trajeto.duracao));
        const suave = progresso * progresso * (3 - 2 * progresso);
        x = trajeto.xInicial + (trajeto.alvoX - trajeto.xInicial) * suave;
        y = trajeto.yInicial + (trajeto.alvoY - trajeto.yInicial) * suave;

        const arco = Math.sin(progresso * Math.PI) * trajeto.arco;
        const flutuar = Math.sin(tempo / 510) * 4;
        const quadro = batidas[Math.floor(tempo / tempoQuadro) % batidas.length];
        acompanharPonteiro(tempo);
        let pirueta = 0;
        if (trajeto.pirueta) {
            const duracaoGiro = Math.min(1000, trajeto.duracao * 0.44);
            const giro = (tempo - trajeto.partida - trajeto.duracao * 0.32) / duracaoGiro;
            if (giro > 0 && giro < 1) {
                pirueta = direcao * 360 * giro * giro * (3 - 2 * giro);
            }
        }
        desenhar(quadro, flutuar - arco, pirueta);

        if (progresso === 1) {
            planejarVoo(tempo);
        }
        animacao = requestAnimationFrame(voar);
    }

    function mostrarFala(texto) {
        balao.textContent = texto;
        clearTimeout(fecharBalao);
        fecharBalao = setTimeout(function () { balao.textContent = ""; }, 4200);
    }

    function cumprimentar() {
        if (esconderijo || guia) {
            return;
        }
        const tempo = performance.now();
        const surpresa = assento?.leituraDesde != null;
        const opcoes = falas.length - (ultimaFala >= 0 ? 1 : 0);
        const sorteada = Math.floor(Math.random() * opcoes);
        ultimaFala = ultimaFala >= 0 && sorteada >= ultimaFala ? sorteada + 1 : sorteada;
        mostrarFala(surpresa ? "Ah! Você me assustou! Eu estava lendo…" : falas[ultimaFala]);

        quadroReacao = surpresa ? quadroSusto : quadroCocegas;
        reacaoAte = tempo + tempoCocegas;
        if (assento || pouso) {
            abandonarLeitura(reacaoAte);
        } else {
            planejarVoo(reacaoAte);
        }
        desenhar(quadroReacao);
        if (movimentoReduzido.matches) {
            clearTimeout(encerrarPose);
            encerrarPose = setTimeout(function () { desenhar(3); }, tempoCocegas);
        }
    }

    function reiniciar() {
        cancelAnimationFrame(animacao);
        clearInterval(leituraEstatica);
        clearTimeout(encerrarPose);
        reacaoAte = 0;
        olhar = 0;
        ultimoQuadroOlhar = undefined;
        piscarEm = performance.now() + sortear(2000, 3000);
        seguindoPonteiro = false;
        sprite.classList.remove("m-movendo-cabeca");
        sprite.style.setProperty("--m-olhar", "0deg");
        const { esquerda, direita, topo, base } = limites();
        x = Math.max(esquerda, Math.min(direita, x ?? direita));
        y = Math.max(topo, Math.min(base, y ?? base));
        if (guia) {
            x = guia.destinoX;
            y = guia.destinoY;
            desenhar(3);
        } else if (!assento || !atualizarLeitura(performance.now())) {
            desenhar(3);
        }

        if (document.hidden) {
            return;
        }
        if (movimentoReduzido.matches) {
            leituraEstatica = setInterval(function () {
                const tempo = performance.now();
                if (!guia && !verificarEsconderijo(tempo) && tempo >= reacaoAte && !verificarLeitura(tempo) && quadroAtual !== 3) {
                    desenhar(3);
                }
            }, 500);
        } else {
            planejarVoo(performance.now());
            animacao = requestAnimationFrame(voar);
        }
    }

    window.StelliferGuia = {
        levarAte(destinoX, destinoY) {
            raiz.hidden = false;
            reacaoAte = 0;
            balao.textContent = "";
            sprite.classList.remove("m-movendo-cabeca");
            sprite.style.setProperty("--m-olhar", "0deg");
            botao.disabled = true;
            trocarMascote.disabled = true;
            direcao = destinoX >= x ? 1 : -1;
            guia = { origemX: x, origemY: y, destinoX, destinoY, inicio: performance.now() };
            if (movimentoReduzido.matches) {
                x = destinoX;
                y = destinoY;
            }
            desenhar(3);
        },
        encerrar() {
            guia = null;
            botao.disabled = false;
            trocarMascote.disabled = false;
            reiniciarEsconderijo(performance.now());
            reiniciar();
        }
    };

    function atualizarSeletor() {
        const fadinho = personagem === "fadinho";
        trocarMascote.textContent = fadinho ? "Usar a fadinha" : "Usar o fadinho";
        botao.setAttribute("aria-label", fadinho ? "Cumprimentar o fadinho" : "Cumprimentar a fadinha");
    }

    trocarMascote.addEventListener("click", function () {
        personagem = personagem === "fadinha" ? "fadinho" : "fadinha";
        try {
            localStorage.setItem(chavePersonagem, personagem);
        } catch {
            // A escolha atual já foi aplicada.
        }
        atualizarSeletor();
        desenhar(quadroAtual ?? 3);
    });
    atualizarSeletor();
    botao.addEventListener("click", cumprimentar);
    window.addEventListener("resize", reiniciar);
    window.addEventListener("scroll", function () {
        if (assento && !esconderijo && !guia) {
            atualizarLeitura(performance.now());
        }
    }, { passive: true });
    window.addEventListener("hashchange", function () { reiniciarEsconderijo(performance.now()); });
    window.addEventListener("pointermove", function (evento) {
        if (evento.pointerType !== "touch") {
            ponteiro = { x: evento.clientX, y: evento.clientY, tempo: performance.now() };
        }
    }, { passive: true });
    window.addEventListener("blur", function () { ponteiro = null; });
    document.addEventListener("visibilitychange", reiniciar);
    movimentoReduzido.addEventListener("change", reiniciar);
    reiniciar();
})();
