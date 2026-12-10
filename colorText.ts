/**
 * @file color.ts
 * @author Cassie Cass
 * @license GPL-3.0-or-later
 *
 * Lógica para aplicar el color de texto (<span style="color: ...">) en el editor.
 */

let colorActivo: string | null = null;
let ultimoRange: Range | null = null;
let listenersRegistrados = false;

function registrarListenersSeleccion(editable: HTMLDivElement): void {
    if (listenersRegistrados) return;
    listenersRegistrados = true;

    const guardarRango = () => {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return;

        const range = selection.getRangeAt(0);
        if (editable.contains(range.commonAncestorContainer)) {
            ultimoRange = range.cloneRange();
        }
    };

    document.addEventListener("selectionchange", guardarRango);

    const inputColor = document.getElementById("btn-color") as HTMLInputElement | null;
    if (inputColor) {
        inputColor.addEventListener("input", () => {
            aplicarColor(editable, inputColor.value);
        });
    }
}

/**
 * Aplica o actualiza el color del texto seleccionado o prepara el color para el cursor actual.
 */
export function aplicarColor(editable: HTMLDivElement, color: string): void {
    registrarListenersSeleccion(editable);

    colorActivo = color;
    const selection = window.getSelection();

    const rangeActual =
        selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

    const range =
        rangeActual && editable.contains(rangeActual.commonAncestorContainer)
            ? rangeActual
            : ultimoRange && editable.contains(ultimoRange.commonAncestorContainer)
              ? ultimoRange.cloneRange()
              : null;

    if (!range) {
        return;
    }

    // 1. Con texto seleccionado
    if (!range.collapsed) {
        const nodo = range.startContainer;
        const elemento =
            nodo.nodeType === 1 ? (nodo as HTMLElement) : nodo.parentElement;
        const spanExistente = elemento?.closest("span");

        if (spanExistente && editable.contains(spanExistente)) {
            spanExistente.style.color = color;
        } else {
            const span = document.createElement("span");
            span.style.color = color;

            try {
                range.surroundContents(span);
            } catch {
                const fragmento = range.extractContents();
                span.appendChild(fragmento);
                range.insertNode(span);
            }
        }

        const nuevoRange = document.createRange();
        nuevoRange.setStartAfter(
            spanExistente && editable.contains(spanExistente)
                ? spanExistente
                : range.endContainer
        );
        nuevoRange.collapse(true);
        selection?.removeAllRanges();
        selection?.addRange(nuevoRange);
        ultimoRange = nuevoRange.cloneRange();

        editable.focus();
        return;
    }

    // 2. Sin selección (solo cursor)
    const nodo = range.startContainer;
    const elemento =
        nodo.nodeType === 1 ? (nodo as HTMLElement) : nodo.parentElement;
    const spanActual = elemento?.closest("span");

    if (spanActual && editable.contains(spanActual)) {
        spanActual.style.color = color;
        ultimoRange = range.cloneRange();
    } else {
        const span = document.createElement("span");
        span.style.color = color;
        const marcador = document.createTextNode("\u200B");
        span.appendChild(marcador);
        range.insertNode(span);

        const nuevoRange = document.createRange();
        nuevoRange.setStart(marcador, 1);
        nuevoRange.collapse(true);
        selection?.removeAllRanges();
        selection?.addRange(nuevoRange);
        ultimoRange = nuevoRange.cloneRange();
    }

    editable.focus();
}

/**
 * Conecta directamente el input #btn-color con el área editable.
 */
export function inicializarColor(
    editable: HTMLDivElement,
    inputColor: HTMLInputElement | null = document.getElementById("btn-color") as HTMLInputElement | null
): void {
    registrarListenersSeleccion(editable);
    if (!inputColor) return;

    inputColor.addEventListener("input", () => {
        aplicarColor(editable, inputColor.value);
    });
}