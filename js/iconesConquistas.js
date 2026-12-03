(function () {
    "use strict";

    const artes = new Map(window.StelliferDef.CONQUISTAS.map(function (conquista) {
        return [conquista.nome, conquista.arte];
    }));

    window.criarIconeConquista = function (conquista) {
        const icone = document.createElement("span");
        icone.setAttribute("aria-hidden", "true");

        const arte = artes.get(conquista.nome);
        if (arte === undefined) {
            icone.textContent = conquista.icone || "";
            return icone;
        }

        const coluna = arte % 8;
        const linha = Math.floor(arte / 8);
        icone.className = "arte-conquista";
        icone.style.backgroundPosition = (coluna * 100 / 7) + "% " + (linha * 20) + "%";
        return icone;
    };
})();
