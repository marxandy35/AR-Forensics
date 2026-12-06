
"use strict";

const modulos = {

    identificacao: {

        titulo: "Identificação do dispositivo",

        descricao:
            "Orientação para avaliação inicial " +
            "e identificação de equipamentos " +
            "que possam conter evidências digitais."
    },

    memoria: {

        titulo: "Memória RAM",

        descricao:
            "Orientação para avaliação da necessidade " +
            "de preservação e aquisição de dados voláteis."
    },

    criptografia: {

        titulo: "Criptografia",

        descricao:
            "Orientação para identificação de volumes " +
            "criptografados e avaliação dos cuidados " +
            "necessários à preservação das evidências."
    },

    armazenamento: {

        titulo: "Armazenamento",

        descricao:
            "Orientação para aquisição e preservação " +
            "de mídias de armazenamento digital."
    }
};

document.addEventListener("DOMContentLoaded", () => {

    const parametros = new URLSearchParams(
        window.location.search
    );

    const moduloSelecionado = parametros.get("modulo");

    const titulo = document.getElementById(
        "titulo-modulo"
    );

    const descricao = document.getElementById(
        "descricao-modulo"
    );

    const lista = document.getElementById(
        "lista-modulos"
    );

    if (
        moduloSelecionado &&
        Object.prototype.hasOwnProperty.call(
            modulos,
            moduloSelecionado
        )
    ) {

        const modulo = modulos[moduloSelecionado];

        titulo.textContent = modulo.titulo;

        descricao.textContent = modulo.descricao;

        lista.hidden = true;

    } else {

        titulo.textContent = "Módulos forenses";

        descricao.textContent =
            "Selecione o procedimento desejado.";

        lista.hidden = false;
    }

});
