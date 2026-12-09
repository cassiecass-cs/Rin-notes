/**
 * @file bold.ts
 * @author Cassie Cass
 * @license GPL-3.0-or-later
 *
 * Lógica para activar o desactivar la negrita (<b>) en el editor.
 */

let negritaActiva = false;

/**
 * Alterna la negrita sobre el texto seleccionado o en la posición actual del cursor.
 */
export function alternarNegrita(editable: HTMLDivElement): void {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
        return;
    }

    const range = selection.getRangeAt(0);

    // 1. Con texto seleccionado: pone o quita <b>
    if (!selection.isCollapsed) {
        const nodo = range.startContainer;
        const elemento = nodo.nodeType === 1
            ? (nodo as HTMLElement)
            : nodo.parentElement;

        const bExistente = elemento?.closest("b");

        if (bExistente) {
            const padre = bExistente.parentNode;
            if (padre) {
                while (bExistente.firstChild) {
                    padre.insertBefore(bExistente.firstChild, bExistente);
                }
                padre.removeChild(bExistente);
            }
            negritaActiva = false;
        } else {
            const b = document.createElement("b");
            range.surroundContents(b);

            range.setStartAfter(b);
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);
            negritaActiva = true;
        }

        editable.focus();
        return;
    }

    // 2. Sin selección (solo cursor): alterna el modo negrita
    negritaActiva = !negritaActiva;

    if (negritaActiva) {
        const b = document.createElement("b");
        const marcador = document.createTextNode("\u200B");
        b.appendChild(marcador);
        range.insertNode(b);

        const nuevoRange = document.createRange();
        nuevoRange.setStart(marcador, 1);
        nuevoRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(nuevoRange);
    } else {
        const nodo = range.startContainer;
        const elemento = nodo.nodeType === 1
            ? (nodo as HTMLElement)
            : nodo.parentElement;
        const bActual = elemento?.closest("b");

        if (bActual) {
            const nuevoRange = document.createRange();
            nuevoRange.setStartAfter(bActual);
            nuevoRange.collapse(true);
            selection.removeAllRanges();
            selection.addRange(nuevoRange);
        }
    }

    editable.focus();
}