/**
 * @file color.ts
 * @author Cassie Cass
 * @license GPL-3.0-or-later
 *
 * Lógica para aplicar el color de texto (<span style="color: ...">) en el editor.
 */

const editoresRegistrados = new WeakSet<HTMLDivElement>();
const inputsRegistrados = new WeakSet<HTMLInputElement>();
const ultimosRangos = new WeakMap<HTMLDivElement, Range>();

function esRangoDentroDe(range: Range, editable: HTMLDivElement): boolean {
    return (
        editable.contains(range.commonAncestorContainer) &&
        editable.contains(range.startContainer) &&
        editable.contains(range.endContainer)
    );
}

function guardarRangoSiValido(editable: HTMLDivElement): void {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (esRangoDentroDe(range, editable)) {
        ultimosRangos.set(editable, range.cloneRange());
    }
}

function establecerSeleccion(range: Range, editable: HTMLDivElement): void {
    const selection = window.getSelection();
    editable.focus();
    if (!selection) return;

    selection.removeAllRanges();
    selection.addRange(range);
    ultimosRangos.set(editable, range.cloneRange());
}

/**
 * Divide un span existente en la posición del cursor si hay texto antes o después,
 * para no alterar el color del texto ya escrito.
 */
function aislarCursorEnSpan(range: Range, spanActual: HTMLElement): Range {
    const antesRange = document.createRange();
    antesRange.selectNodeContents(spanActual);
    antesRange.setEnd(range.startContainer, range.startOffset);

    const despuesRange = document.createRange();
    despuesRange.selectNodeContents(spanActual);
    despuesRange.setStart(range.startContainer, range.startOffset);

    const contenidoDespues = despuesRange.extractContents();
    const tieneContenidoDespues =
        (contenidoDespues.textContent ?? "").replace(/\u200B/g, "").length > 0 ||
        contenidoDespues.childElementCount > 0;

    let puntoInsercion: Node = spanActual;
    let offsetInsercion = Array.from(spanActual.parentNode?.childNodes ?? []).indexOf(spanActual) + 1;

    if (tieneContenidoDespues && spanActual.parentNode) {
        const spanDerecha = spanActual.cloneNode(false) as HTMLElement;
        spanDerecha.appendChild(contenidoDespues);
        spanActual.parentNode.insertBefore(spanDerecha, spanActual.nextSibling);
    }

    const tieneContenidoAntes =
        (spanActual.textContent ?? "").replace(/\u200B/g, "").length > 0 ||
        spanActual.childElementCount > 0;

    if (!tieneContenidoAntes && spanActual.parentNode) {
        offsetInsercion = Array.from(spanActual.parentNode.childNodes).indexOf(spanActual);
        puntoInsercion = spanActual.parentNode;
        spanActual.remove();
    } else if (spanActual.parentNode) {
        puntoInsercion = spanActual.parentNode;
    }

    const nuevoPunto = document.createRange();
    nuevoPunto.setStart(puntoInsercion, Math.max(0, offsetInsercion));
    nuevoPunto.collapse(true);
    return nuevoPunto;
}

function registrarListenersSeleccion(editable: HTMLDivElement): void {
    if (editoresRegistrados.has(editable)) return;
    editoresRegistrados.add(editable);

    document.addEventListener("selectionchange", () => {
        guardarRangoSiValido(editable);
    });

    editable.addEventListener("beforeinput", () => {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0 || !selection.isCollapsed) return;

        const range = selection.getRangeAt(0);
        const nodo = range.startContainer;
        if (nodo.nodeType === Node.TEXT_NODE && nodo.textContent === "\u200B") {
            nodo.textContent = "";
            const limpio = document.createRange();
            limpio.setStart(nodo, 0);
            limpio.collapse(true);
            selection.removeAllRanges();
            selection.addRange(limpio);
        }
    });
}

/**
 * Aplica el color únicamente al texto seleccionado o prepara el cursor para escribir en ese color.
 */
export function aplicarColor(editable: HTMLDivElement, color: string): void {
    registrarListenersSeleccion(editable);

    const selection = window.getSelection();
    const rangeActual =
        selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

    const guardado = ultimosRangos.get(editable);
    let range =
        rangeActual && esRangoDentroDe(rangeActual, editable)
            ? rangeActual.cloneRange()
            : guardado && esRangoDentroDe(guardado, editable)
              ? guardado.cloneRange()
              : null;

    if (!range) {
        range = document.createRange();
        range.selectNodeContents(editable);
        range.collapse(false);
    }

    // 1. Con texto seleccionado: pintar SOLO el fragmento seleccionado
    if (!range.collapsed) {
        const fragmento = range.extractContents();

        // Quitar estilos de color previos dentro del fragmento para evitar anidación redundante
        fragmento.querySelectorAll<HTMLElement>("span[style]").forEach((el) => {
            el.style.removeProperty("color");
            if (!el.getAttribute("style")?.trim()) {
                const parent = el.parentNode;
                while (el.firstChild) parent?.insertBefore(el.firstChild, el);
                el.remove();
            }
        });

        const span = document.createElement("span");
        span.style.color = color;
        span.appendChild(fragmento);

        range.insertNode(span);
        editable.normalize();

        const seleccionFinal = document.createRange();
        seleccionFinal.selectNodeContents(span);
        establecerSeleccion(seleccionFinal, editable);
        return;
    }

    // 2. Sin selección (solo cursor): aislar punto actual y crear span para el nuevo color
    const nodo = range.startContainer;
    const elemento =
        nodo.nodeType === Node.ELEMENT_NODE
            ? (nodo as HTMLElement)
            : nodo.parentElement;
    const spanActual = elemento?.closest("span");

    if (spanActual && editable.contains(spanActual) && spanActual !== editable) {
        range = aislarCursorEnSpan(range, spanActual);
    }

    const spanNuevo = document.createElement("span");
    spanNuevo.style.color = color;

    const marcador = document.createTextNode("\u200B");
    spanNuevo.appendChild(marcador);
    range.insertNode(spanNuevo);

    const cursorEnSpan = document.createRange();
    cursorEnSpan.setStart(marcador, 1);
    cursorEnSpan.collapse(true);
    establecerSeleccion(cursorEnSpan, editable);
}

/**
 * Conecta el input de color con el área editable sin duplicar listeners.
 */
export function inicializarColor(
    editable: HTMLDivElement,
    inputColor: HTMLInputElement | null = document.getElementById(
        "btn-color"
    ) as HTMLInputElement | null
): void {
    registrarListenersSeleccion(editable);
    if (!inputColor || inputsRegistrados.has(inputColor)) return;
    inputsRegistrados.add(inputColor);

    const aplicarDesdeInput = () => {
        aplicarColor(editable, inputColor.value);
    };

    inputColor.addEventListener("input", aplicarDesdeInput);
    inputColor.addEventListener("change", aplicarDesdeInput);
}
