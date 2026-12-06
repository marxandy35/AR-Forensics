
"use strict";

const Checklist = {

    dados: null,

    moduloAtual: null,

    respostas: {},

    elementos: {},

    async inicializar() {

        this.elementos = {

            carregamento:
                document.getElementById("mensagem-carregamento"),

            erro:
                document.getElementById("erro"),

            mensagemErro:
                document.getElementById("mensagem-erro"),

            selecao:
                document.getElementById("selecao-modulos"),

            listaModulos:
                document.getElementById("lista-modulos"),

            area:
                document.getElementById("area-checklist"),

            numero:
                document.getElementById("numero-modulo"),

            titulo:
                document.getElementById("titulo-modulo"),

            descricao:
                document.getElementById("descricao-modulo"),

            alerta:
                document.getElementById("texto-alerta"),

            procedimentos:
                document.getElementById("lista-procedimentos"),

            barra:
                document.getElementById("barra-progresso"),

            percentual:
                document.getElementById("percentual"),

            progresso:
                document.getElementById("texto-progresso"),

            resultado:
                document.getElementById("resultado-checklist"),

            tituloResultado:
                document.getElementById("titulo-resultado"),

            textoResultado:
                document.getElementById("texto-resultado")
        };

        document.getElementById("botao-tentar")
            .addEventListener("click", () => {
                window.location.reload();
            });

        document.getElementById("reiniciar-checklist")
            .addEventListener("click", () => {
                this.reiniciar();
            });

        await this.carregarDados();
    },

    async carregarDados() {

        try {

            const resposta = await fetch(
                "data/procedimentos.json",
                { cache: "no-cache" }
            );

            if (!resposta.ok) {

                throw new Error(
                    `Erro HTTP ${resposta.status}`
                );
            }

            this.dados = await resposta.json();

            if (
                !this.dados.modulos ||
                typeof this.dados.modulos !== "object"
            ) {

                throw new Error(
                    "Base de procedimentos inválida."
                );
            }

            this.elementos.carregamento.hidden = true;

            this.selecionarModulo();

        } catch (erro) {

            console.error("[ForensicAR]", erro);

            this.elementos.carregamento.hidden = true;

            this.elementos.erro.hidden = false;

            this.elementos.mensagemErro.textContent =
                "Não foi possível carregar a base de " +
                `procedimentos: ${erro.message}`;
        }
    },

    selecionarModulo() {

        const parametros = new URLSearchParams(
            window.location.search
        );

        const id = parametros.get("modulo");

        if (
            id &&
            Object.prototype.hasOwnProperty.call(
                this.dados.modulos,
                id
            )
        ) {

            this.moduloAtual = this.dados.modulos[id];

            this.prepararRespostas();

            this.renderizarModulo();

        } else {

            this.renderizarListaModulos();
        }
    },

    prepararRespostas() {

        this.respostas = {};

        this.moduloAtual.procedimentos.forEach(item => {

            this.respostas[item.id] = {

                estado: "pendente",

                justificativa: ""
            };
        });
    },

    renderizarListaModulos() {

        this.elementos.selecao.hidden = false;

        this.elementos.listaModulos.replaceChildren();

        Object.entries(this.dados.modulos)
            .forEach(([id, modulo]) => {

                const link = document.createElement("a");

                link.className = "modulo";

                link.href =
                    `checklist.html?modulo=${encodeURIComponent(id)}`;

                const numero =
                    document.createElement("div");

                numero.className = "modulo-icone";

                numero.textContent = modulo.numero;

                const conteudo =
                    document.createElement("div");

                conteudo.className = "modulo-texto";

                const titulo =
                    document.createElement("h3");

                titulo.textContent = modulo.titulo;

                const descricao =
                    document.createElement("p");

                descricao.textContent =
                    `${modulo.procedimentos.length} procedimentos`;

                conteudo.append(titulo, descricao);

                link.append(numero, conteudo);

                this.elementos.listaModulos.append(link);
            });
    },

    renderizarModulo() {

        const modulo = this.moduloAtual;

        this.elementos.area.hidden = false;

        this.elementos.numero.textContent =
            `MÓDULO ${modulo.numero}`;

        this.elementos.titulo.textContent =
            modulo.titulo;

        this.elementos.titulo.style.color =
            modulo.cor;

        this.elementos.descricao.textContent =
            modulo.descricao;

        this.elementos.alerta.textContent =
            modulo.alerta;

        this.elementos.procedimentos.replaceChildren();

        modulo.procedimentos.forEach(item => {

            const cartao = this.criarProcedimento(item);

            this.elementos.procedimentos.append(cartao);
        });

        this.atualizarProgresso();
    },

    criarProcedimento(item) {

        const resposta = this.respostas[item.id];

        const cartao = document.createElement("article");

        cartao.className = "procedimento";

        cartao.dataset.estado = resposta.estado;

        // Cabeçalho do procedimento

        const cabecalho = document.createElement("div");

        cabecalho.className = "procedimento-cabecalho";

        const identificador = document.createElement("span");

        identificador.className = "procedimento-id";

        identificador.textContent = item.id;

        const criticidade = document.createElement("span");

        criticidade.className =
            `criticidade ${item.criticidade}`;

        criticidade.textContent =
            item.criticidade === "alta"
                ? "CRÍTICO"
                : "PROCEDIMENTO";

        cabecalho.append(identificador, criticidade);

        // Conteúdo técnico

        const titulo = document.createElement("h3");

        titulo.textContent = item.titulo;

        const orientacao = document.createElement("p");

        orientacao.textContent = item.orientacao;

        const referencia = document.createElement("div");

        referencia.className = "referencia";

        referencia.textContent =
            `Referência: ${item.referencia}`;

        // Estado de execução

        const label = document.createElement("label");

        label.className = "estado-label";

        label.htmlFor = `estado-${item.id}`;

        label.textContent = "Situação do procedimento";

        const seletor = document.createElement("select");

        seletor.id = `estado-${item.id}`;

        seletor.className = "estado-procedimento";

        const estados = {

            pendente: "Pendente",

            realizado: "Realizado",

            na: "Não aplicável",

            impedimento: "Impedimento"
        };

        Object.entries(estados).forEach(([valor, texto]) => {

            const opcao = document.createElement("option");

            opcao.value = valor;

            opcao.textContent = texto;

            seletor.append(opcao);
        });

        seletor.value = resposta.estado;

        // Campo de justificativa

        const areaJustificativa =
            document.createElement("div");

        areaJustificativa.className = "justificativa";

        const labelJustificativa =
            document.createElement("label");

        labelJustificativa.htmlFor =
            `justificativa-${item.id}`;

        labelJustificativa.textContent =
            "Justificativa obrigatória";

        const campo = document.createElement("textarea");

        campo.id = `justificativa-${item.id}`;

        campo.placeholder =
            "Descreva genericamente a razão, sem dados sigilosos.";

        campo.maxLength = 1000;

        campo.value = resposta.justificativa;

        const aviso = document.createElement("span");

        aviso.className = "aviso-pendente";

        aviso.textContent =
            "Informe uma justificativa para validar este estado.";

        aviso.hidden = true;

        campo.setAttribute(
            "aria-describedby",
            `aviso-${item.id}`
        );

        aviso.id = `aviso-${item.id}`;

        areaJustificativa.append(
            labelJustificativa,
            campo,
            aviso
        );

        // Atualiza a exigência de justificativa

        const atualizarJustificativa = () => {

            const exigeJustificativa =

                resposta.estado === "na" ||

                resposta.estado === "impedimento";

            areaJustificativa.hidden =
                !exigeJustificativa;

            campo.required =
                exigeJustificativa;

            aviso.hidden =

                !exigeJustificativa ||

                resposta.justificativa.trim().length > 0;

            campo.setAttribute(
                "aria-invalid",
                String(!aviso.hidden)
            );
        };

        // Eventos

        seletor.addEventListener("change", () => {

            resposta.estado = seletor.value;

            cartao.dataset.estado =
                resposta.estado;

            if (
                resposta.estado === "realizado" ||
                resposta.estado === "pendente"
            ) {
                resposta.justificativa = "";
                campo.value = "";
            }

            atualizarJustificativa();

            this.atualizarProgresso();
        });

        campo.addEventListener("input", () => {

            resposta.justificativa =
                campo.value;

            atualizarJustificativa();

            this.atualizarProgresso();
        });

        atualizarJustificativa();

        cartao.append(

            cabecalho,

            titulo,

            orientacao,

            referencia,

            label,

            seletor,

            areaJustificativa
        );

        return cartao;
    },

    calcularProgresso() {

        const respostas = Object.values(
            this.respostas
        );

        const totais = {

            realizado: 0,

            na: 0,

            impedimento: 0,

            pendente: 0
        };

        respostas.forEach(resposta => {

            const exigeJustificativa =

                resposta.estado === "na" ||

                resposta.estado === "impedimento";

            if (
                exigeJustificativa &&
                !resposta.justificativa.trim()
            ) {

                totais.pendente++;

                return;
            }

            totais[resposta.estado]++;
        });

        const total = respostas.length;

        const avaliados =

            totais.realizado +

            totais.na +

            totais.impedimento;

        const percentual = total > 0

            ? Math.round(avaliados / total * 100)

            : 0;

        return {

            total,

            avaliados,

            percentual,

            ...totais
        };
    },

    atualizarProgresso() {

        const resumo = this.calcularProgresso();

        this.elementos.barra.value =
            resumo.percentual;

        this.elementos.percentual.textContent =
            `${resumo.percentual}%`;

        this.elementos.progresso.textContent =
            `${resumo.avaliados} de ${resumo.total} avaliados`;

        document.getElementById("total-realizado")
            .textContent = resumo.realizado;

        document.getElementById("total-na")
            .textContent = resumo.na;

        document.getElementById("total-impedimento")
            .textContent = resumo.impedimento;

        document.getElementById("total-pendente")
            .textContent = resumo.pendente;

        this.exibirResultado(resumo);
    },

    exibirResultado(resumo) {

        const resultado = this.elementos.resultado;

        const possuiImpedimento =
            resumo.impedimento > 0;

        if (
            resumo.pendente > 0 ||
            resumo.total === 0
        ) {

            resultado.hidden = true;

            return;
        }

        resultado.hidden = false;

        if (possuiImpedimento) {

            resultado.dataset.resultado = "impedimento";

            this.elementos.tituloResultado.textContent =
                "Avaliação concluída com impedimentos";

            this.elementos.textoResultado.textContent =

                "Existem procedimentos não realizados. " +

                "Avalie as limitações antes de prosseguir.";

        } else {

            resultado.dataset.resultado = "concluido";

            this.elementos.tituloResultado.textContent =
                "Checklist avaliado";

            this.elementos.textoResultado.textContent =

                `${resumo.realizado} procedimentos realizados e ` +

                `${resumo.na} classificados como não aplicáveis. ` +

                "Este registro não comprova, por si só, " +

                "a integridade ou a conformidade da coleta.";
        }
    },

    reiniciar() {

        const confirmado = window.confirm(

            "Deseja reiniciar o checklist? " +

            "Todas as marcações e justificativas serão perdidas."
        );

        if (!confirmado) {

            return;
        }

        this.prepararRespostas();

        this.renderizarModulo();

        window.scrollTo({

            top: 0,

            behavior: "smooth"
        });
    }

};

document.addEventListener(
    "DOMContentLoaded",
    () => Checklist.inicializar()
);
