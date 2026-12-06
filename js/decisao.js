
"use strict";

const MotorDecisao = {

    dados: null,

    respostas: {},

    elementos: {},

    async inicializar() {

        this.elementos = {

            formulario:
                document.getElementById("formulario-decisao"),

            perguntas:
                document.getElementById("perguntas"),

            carregamento:
                document.getElementById("carregamento"),

            erro:
                document.getElementById("erro"),

            mensagemErro:
                document.getElementById("mensagem-erro"),

            resultado:
                document.getElementById("resultado"),

            painelResultado:
                document.getElementById("painel-resultado"),

            tituloResultado:
                document.getElementById("titulo-resultado"),

            descricaoResultado:
                document.getElementById("descricao-resultado"),

            areaAlertas:
                document.getElementById("area-alertas"),

            listaAlertas:
                document.getElementById("lista-alertas"),

            areaRecomendacoes:
                document.getElementById("area-recomendacoes"),

            listaRecomendacoes:
                document.getElementById("lista-recomendacoes"),

            listaRegras:
                document.getElementById("lista-regras")
        };

        this.elementos.formulario.addEventListener(
            "submit",
            evento => {

                evento.preventDefault();

                this.avaliar();
            }
        );

        this.elementos.formulario.addEventListener(
            "reset",
            () => {

                this.respostas = {};

                this.elementos.resultado.hidden = true;

                queueMicrotask(() => {

                    this.atualizarPerguntas();
                });
            }
        );

        this.elementos.formulario.addEventListener(
            "change",
            () => {

                this.coletarRespostas();

                this.atualizarPerguntas();

                this.elementos.resultado.hidden = true;
            }
        );

        document.getElementById("tentar-novamente")
            .addEventListener("click", () => {

                window.location.reload();
            });

        await this.carregarDados();
    },


    async carregarDados() {

        try {

            const resposta = await fetch(

                "data/regras_decisao.json",

                { cache: "no-cache" }
            );

            if (!resposta.ok) {

                throw new Error(
                    `HTTP ${resposta.status}`
                );
            }

            this.dados = await resposta.json();

            if (

                !Array.isArray(this.dados.perguntas) ||

                !Array.isArray(this.dados.regras) ||

                this.dados.perguntas.length === 0 ||

                this.dados.regras.length === 0

            ) {

                throw new Error(
                    "Base de regras inválida."
                );
            }

            this.renderizarPerguntas();

            this.atualizarPerguntas();

            this.elementos.formulario.hidden = false;

            console.log(

                `[ForensicAR] ${this.dados.regras.length} regras carregadas.`

            );

        } catch (erro) {

            console.error("[ForensicAR]", erro);

            this.elementos.erro.hidden = false;

            this.elementos.mensagemErro.textContent =
                erro.message;

        } finally {

            this.elementos.carregamento.hidden = true;
        }
    },


    renderizarPerguntas() {

        this.elementos.perguntas.replaceChildren();

        this.dados.perguntas.forEach((pergunta, indice) => {

            const campo =
                document.createElement("fieldset");

            campo.className = "pergunta";

            campo.dataset.pergunta = pergunta.id;

            const titulo =
                document.createElement("legend");

            titulo.textContent =
                `${indice + 1}. ${pergunta.titulo}`;

            const descricao =
                document.createElement("p");

            descricao.className = "descricao-pergunta";

            descricao.textContent = pergunta.descricao;

            campo.append(titulo, descricao);

            pergunta.opcoes.forEach(opcao => {

                const label =
                    document.createElement("label");

                label.className = "opcao";

                const input =
                    document.createElement("input");

                input.type = "radio";

                input.name = pergunta.id;

                input.value = opcao.valor;

                input.required = true;

                const texto =
                    document.createElement("span");

                texto.textContent = opcao.texto;

                label.append(input, texto);

                campo.append(label);
            });

            this.elementos.perguntas.append(campo);
        });
    },


    coletarRespostas() {

        const formulario = new FormData(
            this.elementos.formulario
        );

        this.respostas =
            Object.fromEntries(formulario.entries());
    },


    verificarCondicoes(condicoes = {}) {

        return Object.entries(condicoes)
            .every(([campo, valores]) => {

                return valores.includes(
                    this.respostas[campo]
                );
            });
    },


    atualizarPerguntas() {

        this.dados.perguntas.forEach(pergunta => {

            const campo = this.elementos.perguntas
                .querySelector(

                    `[data-pergunta="${pergunta.id}"]`
                );

            const visivel =

                !pergunta.condicao ||

                this.verificarCondicoes(
                    pergunta.condicao
                );

            campo.hidden = !visivel;

            campo.disabled = !visivel;

            campo.querySelectorAll("input")
                .forEach(input => {

                    input.required = visivel;

                    if (!visivel) {

                        input.checked = false;
                    }
                });

            if (!visivel) {

                delete this.respostas[pergunta.id];
            }
        });

        this.coletarRespostas();
    },


    avaliar() {

        this.coletarRespostas();

        const regrasAplicadas = this.dados.regras
            .filter(regra => {

                return this.verificarCondicoes(
                    regra.condicoes
                );
            });

        const bloqueios = regrasAplicadas
            .filter(regra => regra.tipo === "bloqueio")
            .sort((a, b) => b.prioridade - a.prioridade);

        const alertas = regrasAplicadas
            .filter(regra => regra.tipo === "alerta")
            .sort((a, b) => b.prioridade - a.prioridade);

        const recomendacoes = regrasAplicadas
            .filter(regra => regra.tipo === "recomendacao")
            .sort((a, b) => a.prioridade - b.prioridade);

        const bloqueado = bloqueios.length > 0;

        this.renderizarResultado({

            bloqueado,

            bloqueios,

            alertas,

            recomendacoes: bloqueado
                ? []
                : this.agruparRecomendacoes(recomendacoes),

            regrasAplicadas
        });

        console.log(
            "[ForensicAR] Avaliação concluída."
        );
    },


    agruparRecomendacoes(regras) {

        const modulos = new Map();

        regras.forEach(regra => {

            if (!modulos.has(regra.modulo)) {

                modulos.set(regra.modulo, {

                    modulo: regra.modulo,

                    titulo: regra.titulo,

                    prioridade: regra.prioridade,

                    justificativas: []
                });
            }

            modulos.get(regra.modulo)
                .justificativas.push({

                    id: regra.id,

                    mensagem: regra.mensagem,

                    referencia: regra.referencia
                });
        });

        return Array.from(modulos.values())
            .sort((a, b) => {

                return a.prioridade - b.prioridade;
            });
    },


    renderizarResultado(resultado) {

        this.elementos.resultado.hidden = false;

        this.elementos.painelResultado.dataset.estado =

            resultado.bloqueado

                ? "bloqueado"

                : "orientado";

        this.elementos.tituloResultado.textContent =

            resultado.bloqueado

                ? "Intervenção não recomendada"

                : "Avaliação contextual concluída";

        this.elementos.descricaoResultado.textContent =

            resultado.bloqueado

                ? "Existem condições que exigem esclarecimento ou avaliação especializada antes de prosseguir."

                : "Avalie os módulos recomendados. A decisão sobre a intervenção permanece sob responsabilidade do profissional autorizado.";

        this.renderizarAlertas([

            ...resultado.bloqueios,

            ...resultado.alertas
        ]);

        this.renderizarRecomendacoes(
            resultado.recomendacoes
        );

        this.renderizarRegras(

            resultado.regrasAplicadas,

            resultado.bloqueado
        );

        this.elementos.resultado.scrollIntoView({

            behavior: "smooth",

            block: "start"
        });
    },


    renderizarAlertas(regras) {

        this.elementos.listaAlertas.replaceChildren();

        this.elementos.areaAlertas.hidden =
            regras.length === 0;

        regras.forEach(regra => {

            const cartao =
                document.createElement("article");

            cartao.className =

                `alerta-regra ${regra.tipo}`;

            const titulo =
                document.createElement("h3");

            titulo.textContent =
                `${regra.id} — ${regra.titulo}`;

            const mensagem =
                document.createElement("p");

            mensagem.textContent = regra.mensagem;

            const referencia =
                document.createElement("small");

            referencia.className = "referencia-regra";

            referencia.textContent = regra.referencia;

            cartao.append(

                titulo,

                mensagem,

                referencia
            );

            this.elementos.listaAlertas.append(cartao);
        });
    },


    renderizarRecomendacoes(modulos) {

        this.elementos.listaRecomendacoes
            .replaceChildren();

        this.elementos.areaRecomendacoes.hidden =
            modulos.length === 0;

        modulos.forEach((modulo, indice) => {

            const cartao =
                document.createElement("article");

            cartao.className = "recomendacao";

            const ordem =
                document.createElement("span");

            ordem.className = "ordem-modulo";

            ordem.textContent =
                `ETAPA SUGERIDA ${indice + 1}`;

            const titulo =
                document.createElement("h3");

            titulo.textContent = modulo.titulo;

            cartao.append(ordem, titulo);

            modulo.justificativas
                .forEach(justificativa => {

                    const mensagem =
                        document.createElement("p");

                    mensagem.textContent =
                        justificativa.mensagem;

                    const referencia =
                        document.createElement("small");

                    referencia.className =
                        "referencia-regra";

                    referencia.textContent =
                        `${justificativa.id} — ${justificativa.referencia}`;

                    cartao.append(
                        mensagem,
                        referencia
                    );
                });

            const link =
                document.createElement("a");

            link.className = "botao-principal";

            link.href =

                `checklist.html?modulo=${encodeURIComponent(modulo.modulo)}`;

            link.textContent = "Abrir checklist";

            cartao.append(link);

            this.elementos.listaRecomendacoes
                .append(cartao);
        });
    },


    renderizarRegras(regras, bloqueado) {

        this.elementos.listaRegras.replaceChildren();

        regras.forEach(regra => {

            const item =
                document.createElement("div");

            item.className = "regra-aplicada";

            const titulo =
                document.createElement("strong");

            titulo.textContent =

                `${regra.id} — ${regra.titulo}`;

            const descricao =
                document.createElement("p");

            descricao.textContent = regra.mensagem;

            const referencia =
                document.createElement("small");

            referencia.textContent = regra.referencia;

            item.append(
                titulo,
                descricao,
                referencia
            );

            if (

                bloqueado &&

                regra.tipo === "recomendacao"

            ) {

                const aviso =
                    document.createElement("p");

                aviso.textContent =

                    "Recomendação suspensa devido a uma condição de bloqueio.";

                item.append(aviso);
            }

            this.elementos.listaRegras.append(item);
        });
    }

};

document.addEventListener(

    "DOMContentLoaded",

    () => MotorDecisao.inicializar()

);
