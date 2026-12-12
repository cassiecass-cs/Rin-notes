/**
 * @file main.ts
 * @author Cassie Cass
 * @license GPL-3.0-or-later
 *
 * Punto de entrada: obtiene los elementos del DOM y conecta los eventos.
 */

import { alternarNegrita } from "./bold.js";
import {alternarCursiva} from "./italic.js";
import { descargarHtml } from "./download.js";
import {inicializarColor} from "./colorText.js";

const m_Archivo = document.getElementById("m-Archivo") as HTMLDivElement | null;
const m_Texto = document.getElementById("m-Texto") as HTMLDivElement | null;

const note_menu = document.getElementById("note-menu") as HTMLDivElement | null;
const archivo_menu = document.getElementById("archivo-menu") as HTMLDivElement | null;


const btn_b = document.getElementById("btn-b") as HTMLButtonElement | null;
const btn_i = document.getElementById("btn-i") as HTMLButtonElement | null;
const inp_color = document.getElementById("btn-color") as HTMLInputElement | null;

const btn_download = document.getElementById("btn-download") as HTMLButtonElement | null;
const editable = document.getElementById("editable") as HTMLDivElement | null;

const chars = document.getElementById("chars") as HTMLSpanElement | null;

m_Archivo?.addEventListener("click",()=>{

if (!m_Archivo || !archivo_menu || !note_menu) {
        console.log("Menu o  opciones no encontradas");
        return;
    }

    archivo_menu.style.display = "flex";
    note_menu.style.display = "none";

});



m_Texto?.addEventListener("click",()=>{

   if (!m_Texto || !archivo_menu  || !note_menu) {
        console.log("Menu o  opciones no encontradas");
        return;
    }

    archivo_menu.style.display = "none";
    note_menu.style.display = "flex";

});


btn_b?.addEventListener("click", () => {
    if (!btn_b || !editable) {
        console.log("Botón b o editor no encontrados");
        return;
    }

    alternarNegrita(editable);
});

btn_i?.addEventListener("click", () => {
    if (!btn_i || !editable) {
        console.log("Botón i o editor no encontrados");
        return;
    }
    alternarCursiva(editable);
});



inp_color?.addEventListener("input", () => {
    if (!inp_color || !editable) {
        console.log("Botón color o editor no encontrados");
        return;
    }
    inicializarColor(editable,inp_color);
});


btn_download?.addEventListener("click", () => {
    if (!btn_download || !editable) {
        console.log("Botón o editor no encontrados");
        return;
    }

    descargarHtml(editable);
});

editable?.addEventListener("input",()=>{

    if (!chars || !editable) {
        console.log("span chars o editor no encontrados");
        return;
    }

    const textSize = editable.textContent.length;
    chars.textContent = `${textSize} caracteres.`;

});