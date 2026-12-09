/**
 * @file main.ts
 * @author Cassie Cass
 * @license GPL-3.0-or-later
 *
 * Punto de entrada: obtiene los elementos del DOM y conecta los eventos.
 */

import { alternarNegrita } from "./bold.js";
import { descargarHtml } from "./download.js";

const btn_b = document.getElementById("btn-b") as HTMLButtonElement | null;
const btn_download = document.getElementById("btn-download") as HTMLButtonElement | null;
const editable = document.getElementById("editable") as HTMLDivElement | null;

btn_b?.addEventListener("click", () => {
    if (!btn_b || !editable) {
        console.log("Botón o editor no encontrados");
        return;
    }

    alternarNegrita(editable);
});

btn_download?.addEventListener("click", () => {
    if (!btn_download || !editable) {
        console.log("Botón o editor no encontrados");
        return;
    }

    descargarHtml(editable);
});