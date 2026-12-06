
"use strict";

const MotorAR = {

    moduloAtual: null,

    marcadoresVisiveis: new Set(),

    elementos: {},

    inicializar() {

        this.elementos = {

            status:
                document.getElementById("status"),

            rastreamento:
                document.getElementById("rastreamento"),

            titulo:
                document.getElementById("titulo-modulo"),

            descricao:
                document.getElementById("descricao-modulo"),

            checklist:
                document.getElementById("botao-checklist"),

            limpar:
                document.getElementById("botao-limpar")
        };

        this.registrarMarcadores();

        this.elementos.limpar.addEventListener(
            "click",
            () => this.limparSelecao()
        );

        console.log(
            "[ForensicAR] Motor AR v0.3.0 inicializado."
        );
    },

    registrarMarcadores() {

        const marcadores = document.querySelectorAll(
            "a-marker[data-modulo]"
        );

        marcadores.forEach(marcador => {

            const modulo = marcador.dataset.modulo;

            marcador.addEventListener(
                "markerFound",
                () => this.marcadorEncontrado(modulo)
            );

            marcador.addEventListener(
                "markerLost",
                () => this.marcadorPerdido(modulo)
            );

        });
    },

    marcadorEncontrado(id) {

        if (!MARCADORES[id]) {
            return;
        }

        this.marcadoresVisiveis.add(id);

        this.selecionarModulo(id);

        this.atualizarStatus(
            "Marcador identificado",
            "identificado"
        );

        console.log(
            `[ForensicAR] Marcador encontrado: ${id}`
        );
    },

    marcadorPerdido(id) {

        this.marcadoresVisiveis.delete(id);

        console.log(
            `[ForensicAR] Marcador perdido: ${id}`
        );

        // Outro marcador foi perdido,
        // mas o módulo atual permanece visível.
        if (
            this.moduloAtual &&
            this.marcadoresVisiveis.has(this.moduloAtual)
        ) {
            return;
        }

        // Seleciona outro marcador que ainda esteja visível.
        if (this.marcadoresVisiveis.size > 0) {

            const restantes = [
                ...this.marcadoresVisiveis
            ];

            const ultimo = restantes[
                restantes.length - 1
            ];

            this.selecionarModulo(ultimo);

            this.atualizarStatus(
                "Marcador identificado",
                "identificado"
            );

            return;
        }

        // Preserva as orientações do último módulo.
        if (this.moduloAtual) {

            this.atualizarStatus(
                "Marcador fora do campo de visão",
                "perdido"
            );

        } else {

            this.atualizarStatus(
                "Aguardando marcador...",
                "aguardando"
            );

        }
    },

    selecionarModulo(id) {

        const modulo = MARCADORES[id];

        this.moduloAtual = id;

        this.elementos.titulo.textContent =
            modulo.titulo;

        this.elementos.titulo.style.color =
            modulo.cor;

        this.elementos.descricao.textContent =
            modulo.descricao;

        this.elementos.checklist.href =
            modulo.checklist;

        this.elementos.checklist.hidden = false;

        this.elementos.limpar.hidden = false;
    },

    atualizarStatus(mensagem, estado) {

        this.elementos.status.textContent = mensagem;

        this.elementos.rastreamento.dataset.estado =
            estado;
    },

    limparSelecao() {

        this.moduloAtual = null;

        this.elementos.titulo.textContent =
            "Identifique um dispositivo";

        this.elementos.titulo.style.color = "";

        this.elementos.descricao.textContent =
            "Aponte a câmera para um dos marcadores " +
            "do ForensicAR.";

        this.elementos.checklist.hidden = true;

        this.elementos.checklist.removeAttribute(
            "href"
        );

        this.elementos.limpar.hidden = true;

        const existeMarcadorVisivel =
            this.marcadoresVisiveis.size > 0;

        this.atualizarStatus(

            existeMarcadorVisivel
                ? "Retire o marcador e aponte novamente"
                : "Aguardando marcador...",

            "aguardando"
        );
    }

};

document.addEventListener(
    "DOMContentLoaded",
    () => MotorAR.inicializar()
);
