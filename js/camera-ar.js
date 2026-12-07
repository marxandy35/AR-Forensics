
"use strict";

/* ============================================= */
/* FORENSICAR - CONTROLE DA CAMERA AR             */
/* Revisao 0.5.1.4                              */
/* ============================================= */

const CameraAR = {

    video: null,

    cena: null,

    inicializado: false,

    observador: null,

    quadro: null,

    trackConfigurada: null,

    modoDiagnostico: false,

    enquadramentoProporcional: true,


    /* ========================================= */
    /* INICIALIZACAO                             */
    /* ========================================= */

    inicializar() {

        if (this.inicializado) {

            return;

        }

        this.inicializado = true;

        this.cena = document.getElementById(
            "cena-ar"
        );

        const parametros = new URLSearchParams(
            window.location.search
        );

        this.modoDiagnostico =

            parametros.get("diagnostico") === "1";

        this.enquadramentoProporcional =

            parametros.get("enquadramento") !== "original";

        this.configurarDiagnostico();

        this.registrarEventosModelos();

        this.localizarVideo();

        this.observador = new MutationObserver(() => {

            this.localizarVideo();

        });

        this.observador.observe(document.body, {

            childList: true,

            subtree: true

        });

        window.addEventListener("resize", () => {

            this.agendarAjuste();

        });

        window.addEventListener("orientationchange", () => {

            this.agendarAjuste();

            setTimeout(() => {

                this.agendarAjuste();

            }, 300);

            setTimeout(() => {

                this.agendarAjuste();

            }, 800);

        });

        if (window.visualViewport) {

            window.visualViewport.addEventListener(

                "resize",

                () => this.agendarAjuste()

            );

            window.visualViewport.addEventListener(

                "scroll",

                () => this.agendarAjuste()

            );

        }

        window.addEventListener(

            "arjs-video-loaded",

            () => {

                this.localizarVideo();

                this.agendarAjuste();

            }

        );

        console.log(

            "[ForensicAR] Controle da câmera inicializado."

        );

    },


    /* ========================================= */
    /* LOCALIZACAO DO VIDEO                      */
    /* ========================================= */

    localizarVideo() {

        const video = document.querySelector(
            "#arjs-video"
        );

        if (!video || video === this.video) {

            return;

        }

        this.video = video;

        this.trackConfigurada = null;

        this.video.setAttribute(
            "playsinline",
            ""
        );

        this.video.muted = true;

        this.video.addEventListener(

            "loadedmetadata",

            () => {

                this.diagnosticarCamera();

                this.normalizarZoom();

                this.agendarAjuste();

            }

        );

        this.video.addEventListener(

            "playing",

            () => {

                this.normalizarZoom();

                this.agendarAjuste();

            }

        );

        this.video.addEventListener(

            "resize",

            () => {

                this.agendarAjuste();

            }

        );

        this.video.addEventListener(

            "error",

            evento => {

                console.error(

                    "[ForensicAR] Erro no vídeo.",

                    evento

                );

            }

        );

        if (this.video.readyState >= 1) {

            this.diagnosticarCamera();

            this.normalizarZoom();

            this.agendarAjuste();

        }

        console.log(

            "[ForensicAR] Vídeo AR.js localizado."

        );

    },


    /* ========================================= */
    /* AJUSTE DO ZOOM DA CAMERA                   */
    /* ========================================= */

    async normalizarZoom() {

        try {

            if (!this.video?.srcObject) {

                return;

            }

            const track = this.video.srcObject

                .getVideoTracks()[0];

            if (!track) {

                return;

            }

            if (this.trackConfigurada === track) {

                return;

            }

            this.trackConfigurada = track;

            const capacidades = track.getCapabilities

                ? track.getCapabilities()

                : {};

            if (!capacidades.zoom) {

                console.log(

                    "[ForensicAR] Controle de zoom indisponível."

                );

                return;

            }

            const zoomMinimo =

                capacidades.zoom.min;

            const zoomMaximo =

                capacidades.zoom.max;

            /*
             * Solicita zoom de 1x, respeitando
             * os limites informados pela câmera.
             */

            const zoom = Math.min(

                zoomMaximo,

                Math.max(1, zoomMinimo)

            );

            await track.applyConstraints({

                advanced: [

                    { zoom: zoom }

                ]

            });

            const configuracao = track.getSettings();

            console.log(

                "[ForensicAR] Ajuste de zoom:",

                {

                    solicitado: zoom,

                    aplicado: configuracao.zoom,

                    minimo: zoomMinimo,

                    maximo: zoomMaximo

                }

            );

            this.agendarAjuste();

        } catch (erro) {

            console.warn(

                "[ForensicAR] Não foi possível ajustar o zoom.",

                erro

            );

        }

    },


    /* ========================================= */
    /* AGENDAMENTO DO REDIMENSIONAMENTO          */
    /* ========================================= */

    agendarAjuste() {

        if (this.quadro !== null) {

            cancelAnimationFrame(this.quadro);

        }

        this.quadro = requestAnimationFrame(() => {

            this.quadro = null;

            this.ajustarEnquadramento();

        });

    },


    /* ========================================= */
    /* ENQUADRAMENTO PROPORCIONAL                */
    /* ========================================= */

    ajustarEnquadramento() {

        const raiz = document.documentElement;

        /*
         * Permite comparar o enquadramento
         * proporcional com o original do AR.js.
         */

        if (!this.enquadramentoProporcional) {

            raiz.classList.remove(

                "camera-ajustada"

            );

            return;

        }

        if (

            !this.video ||

            !this.video.videoWidth ||

            !this.video.videoHeight

        ) {

            return;

        }

        const viewport = window.visualViewport;

        const larguraTela = viewport

            ? viewport.width

            : window.innerWidth;

        const alturaTela = viewport

            ? viewport.height

            : window.innerHeight;

        const deslocamentoX = viewport

            ? viewport.offsetLeft

            : 0;

        const deslocamentoY = viewport

            ? viewport.offsetTop

            : 0;

        const larguraVideo =

            this.video.videoWidth;

        const alturaVideo =

            this.video.videoHeight;

        if (

            larguraTela <= 0 ||

            alturaTela <= 0

        ) {

            return;

        }

        /*
         * Seleciona a menor proporção para
         * apresentar a imagem inteira.
         *
         * Evita ampliar o vídeo apenas para
         * preencher toda a tela.
         */

        const escala = Math.min(

            larguraTela / larguraVideo,

            alturaTela / alturaVideo

        );

        const largura = Math.round(

            larguraVideo * escala

        );

        const altura = Math.round(

            alturaVideo * escala

        );

        /*
         * Centralização da imagem dentro
         * da área visível do navegador.
         */

        const esquerda = Math.round(

            deslocamentoX +

            (larguraTela - largura) / 2

        );

        const topo = Math.round(

            deslocamentoY +

            (alturaTela - altura) / 2

        );

        raiz.style.setProperty(

            "--camera-largura",

            `${largura}px`

        );

        raiz.style.setProperty(

            "--camera-altura",

            `${altura}px`

        );

        raiz.style.setProperty(

            "--camera-esquerda",

            `${esquerda}px`

        );

        raiz.style.setProperty(

            "--camera-topo",

            `${topo}px`

        );

        raiz.classList.add(

            "camera-ajustada"

        );

        if (this.modoDiagnostico) {

            console.log(

                "[ForensicAR] Enquadramento:",

                {

                    larguraTela,

                    alturaTela,

                    larguraVideo,

                    alturaVideo,

                    largura,

                    altura,

                    esquerda,

                    topo

                }

            );

        }

    },


    /* ========================================= */
    /* CONFIGURACAO DO MODO DIAGNOSTICO          */
    /* ========================================= */

    configurarDiagnostico() {

        const cubo = document.getElementById(

            "teste-renderizacao"

        );

        if (cubo) {

            cubo.setAttribute(

                "visible",

                this.modoDiagnostico

            );

        }

        if (this.modoDiagnostico) {

            console.log(

                "[ForensicAR] Modo diagnóstico ativado."

            );

        }

    },


    /* ========================================= */
    /* EVENTOS DOS MODELOS TRIDIMENSIONAIS        */
    /* ========================================= */

    registrarEventosModelos() {

        const modelos = document.querySelectorAll(

            "[gltf-model]"

        );

        modelos.forEach(modelo => {

            modelo.addEventListener(

                "model-loaded",

                evento => {

                    console.log(

                        "[ForensicAR] Modelo carregado:",

                        modelo.id,

                        evento.detail.format

                    );

                }

            );

            modelo.addEventListener(

                "model-error",

                evento => {

                    console.error(

                        "[ForensicAR] Erro no modelo:",

                        modelo.id,

                        evento.detail

                    );

                }

            );

            /*
             * Verifica também modelos que possam
             * ter sido carregados antes do registro
             * dos eventos.
             */

            if (

                typeof modelo.getObject3D === "function" &&

                modelo.getObject3D("mesh")

            ) {

                console.log(

                    "[ForensicAR] Modelo já disponível:",

                    modelo.id

                );

            }

        });

        const marcadores = document.querySelectorAll(

            "a-marker"

        );

        marcadores.forEach(marcador => {

            marcador.addEventListener(

                "markerFound",

                () => {

                    this.diagnosticarMarcador(marcador);

                }

            );

            marcador.addEventListener(

                "markerLost",

                () => {

                    if (this.modoDiagnostico) {

                        console.log(

                            "[ForensicAR] Marcador perdido:",

                            marcador.id

                        );

                    }

                }

            );

        });

    },


    /* ========================================= */
    /* DIAGNOSTICO DO MARCADOR                   */
    /* ========================================= */

    diagnosticarMarcador(marcador) {

        const modelo = marcador.querySelector(

            "[gltf-model]"

        );

        const malha = modelo

            ?.getObject3D("mesh");

        console.log(

            "[ForensicAR] Diagnóstico do marcador:",

            {

                marcador: marcador.id,

                modelo: modelo?.id,

                modeloCarregado: Boolean(malha),

                marcadorVisivel:

                    marcador.object3D?.visible,

                modeloVisivel:

                    modelo?.object3D?.visible

            }

        );

    },


    /* ========================================= */
    /* DIAGNOSTICO DA CAMERA                     */
    /* ========================================= */

    diagnosticarCamera() {

        const track = this.video?.srcObject

            ?.getVideoTracks()[0];

        const configuracao = track

            ?.getSettings();

        console.log(

            "[ForensicAR] Diagnóstico da câmera:",

            {

                larguraVideo:

                    this.video?.videoWidth,

                alturaVideo:

                    this.video?.videoHeight,

                configuracao

            }

        );

    }

};


/* ============================================= */
/* INICIALIZACAO AUTOMATICA                       */
/* ============================================= */

document.addEventListener(

    "DOMContentLoaded",

    () => CameraAR.inicializar()

);
