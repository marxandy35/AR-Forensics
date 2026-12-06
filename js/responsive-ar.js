
"use strict";

/* ========================================= */
/* FORENSICAR - CONTROLE DE RESPONSIVIDADE    */
/* ========================================= */

const ResponsividadeAR = {

    inicializar() {

        this.ajustarInterface();

        window.addEventListener(
            "resize",
            () => this.ajustarInterface()
        );

        window.addEventListener(
            "orientationchange",
            () => {

                this.ajustarInterface();

                setTimeout(
                    () => this.ajustarInterface(),
                    300
                );

                setTimeout(
                    () => this.ajustarInterface(),
                    800
                );
            }
        );

        if (window.visualViewport) {

            window.visualViewport.addEventListener(
                "resize",
                () => this.ajustarInterface()
            );

            window.visualViewport.addEventListener(
                "scroll",
                () => this.ajustarInterface()
            );
        }

        window.addEventListener(
            "arjs-video-loaded",
            () => this.ajustarInterface()
        );

        console.log(
            "[ForensicAR] Controle de responsividade inicializado."
        );
    },


    ajustarInterface() {

        const viewport = window.visualViewport;

        const largura = viewport
            ? viewport.width
            : window.innerWidth;

        const altura = viewport
            ? viewport.height
            : window.innerHeight;

        document.documentElement.style.setProperty(
            "--largura-tela",
            `${Math.floor(largura)}px`
        );

        document.documentElement.style.setProperty(
            "--altura-tela",
            `${Math.floor(altura)}px`
        );

        const interfaceAR =
            document.getElementById("interface-ar");

        if (interfaceAR) {

            interfaceAR.style.left =
                `${viewport?.offsetLeft || 0}px`;

            interfaceAR.style.top =
                `${viewport?.offsetTop || 0}px`;
        }

        console.log(
            `[ForensicAR] Viewport: ${largura} x ${altura}`
        );
    }

};


document.addEventListener(
    "DOMContentLoaded",
    () => ResponsividadeAR.inicializar()
);
