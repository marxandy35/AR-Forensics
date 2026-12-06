
const marcador = document.getElementById("marcador-hiro");
const status = document.getElementById("status");

marcador.addEventListener("markerFound", function () {
    console.log("[ForensicAR] Marcador identificado.");

    status.textContent = "Marcador identificado!";
    status.style.color = "#00ff88";
});

marcador.addEventListener("markerLost", function () {
    console.log("[ForensicAR] Marcador perdido.");

    status.textContent = "Aguardando marcador...";
    status.style.color = "#ffffff";
});
