/**
 * @file italic.ts
 * @author Cassie Cass
 * @license GPL-3.0-or-later
 *
 * Lógica para activar o desactivar la cursiva (<i>) en el editor.
 */

let cursivaActiva = false;

/**
 * Alterna la cursiva sobre el texto seleccionado o en la posición actual del cursor.
 */
export function alternarCursiva(editable: HTMLDivElement): void {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
        return;
    }

    const range = selection.getRangeAt(0);

    // 1. Con texto seleccionado: pone o quita <i>
    if (!selection.isCollapsed) {
        const nodo = range.startContainer;
        const elemento = nodo.nodeType === 1
            ? (nodo as HTMLElement)
            : nodo.parentElement;

        const iExistente = elemento?.closest("i");

        if (iExistente) {
            const padre = iExistente.parentNode;
            if (padre) {
                while (iExistente.firstChild) {
                    padre.insertBefore(iExistente.firstChild, iExistente);
                }
                padre.removeChild(iExistente);
            }
            cursivaActiva = false;
        } else {
            const i = document.createElement("i");
            range.surroundContents(i);

            range.setStartAfter(i);
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);
            cursivaActiva = true;
        }

        editable.focus();
        return;
    }

    // 2. Sin selección (solo cursor): alterna el modo cursiva
    cursivaActiva = !cursivaActiva;

    if (cursivaActiva) {
        const i = document.createElement("i");
        const marcador = document.createTextNode("\u200B");
        i.appendChild(marcador);
        range.insertNode(i);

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
        const iActual = elemento?.closest("i");

        if (iActual) {
            const nuevoRange = document.createRange();
            nuevoRange.setStartAfter(iActual);
            nuevoRange.collapse(true);
            selection.removeAllRanges();
            selection.addRange(nuevoRange);
        }
    }

    editable.focus();
}