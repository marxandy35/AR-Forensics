
"use strict";

const ForensicAR = {

    nome: "ForensicAR",

    versao: "0.6.0",

    ambiente: "Desenvolvimento",

    autor: "Marcos André Silva Feitosa",

    instituicao: "Instituto Federal de Brasília",

    campus: "Brasília",

    curso: "Tecnologia em Sistemas para Internet",

    metodologia: "Design Science Research",

    modulos: 4,

    procedimentos: 32,

    marcadores: 4,

    modelos3D: 4,

    regrasDecisao: 14,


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

        console.log(

            `[${this.nome}] Módulos: ${this.modulos}`

        );

        console.log(

            `[${this.nome}] Procedimentos: ${this.procedimentos}`

        );

        console.log(

            `[${this.nome}] Marcadores: ${this.marcadores}`

        );

        console.log(

            `[${this.nome}] Modelos 3D: ${this.modelos3D}`

        );

        console.log(

            `[${this.nome}] Regras de decisão: ${this.regrasDecisao}`

        );

        this.atualizarVersao();

        this.verificarContextoSeguro();
    },


    atualizarVersao() {

        const elemento = document.getElementById(

            "versao"

        );

        if (elemento) {

            elemento.textContent =

                `v${this.versao}`;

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
