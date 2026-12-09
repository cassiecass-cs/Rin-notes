/**
 * @file download.ts
 * @author Cassie Cass
 * @license GPL-3.0-or-later
 *
 * Lógica para exportar y descargar el contenido del editor como archivo HTML.
 */

/**
 * Genera y descarga un archivo .html con el contenido actual del editor.
 */
export function descargarHtml(editable: HTMLDivElement): void {
    const contenidoLimpio = editable.innerHTML.replace(/\u200B/g, "");

    const htmlCompleto = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Documento</title>
</head>
<body>
${contenidoLimpio}
</body>
</html>`;

    const blob = new Blob([htmlCompleto], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");

    const date = new Date().toISOString();
    const fechaSegura = date.replace(/:/g, "-");

    enlace.href = url;
    enlace.download = `archivo-${fechaSegura}.html`;

    document.body.appendChild(enlace);
    enlace.click();

    document.body.removeChild(enlace);
    URL.revokeObjectURL(url);
}