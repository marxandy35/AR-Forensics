
"use strict";

const ForensicAR = {

    nome: "ForensicAR",

    versao: "0.2.0",

    ambiente: "Desenvolvimento",

    autor: "Marcos André Silva Feitosa",

    instituicao: "Instituto Federal de Brasília",

    metodologia: "Design Science Research",

    inicializar() {

        console.log(
            `[${this.nome}] Sistema inicializado.`
        );

        console.log(
            `[${this.nome}] Versão: ${this.versao}`
        );

        console.log(
            `[${this.nome}] Ambiente: ${this.ambiente}`
        );

        this.atualizarVersao();

        this.verificarContextoSeguro();
    },

    atualizarVersao() {

        const elemento = document.getElementById(
            "versao"
        );

        if (elemento) {
            elemento.textContent = `v${this.versao}`;
        }
    },

    verificarContextoSeguro() {

        if (window.isSecureContext) {

            console.log(
                "[ForensicAR] Contexto seguro disponível."
            );

        } else {

            console.warn(
                "[ForensicAR] Contexto inseguro. " +
                "O acesso à câmera poderá ser bloqueado."
            );
        }
    }
};

document.addEventListener(
    "DOMContentLoaded",
    () => ForensicAR.inicializar()
);
