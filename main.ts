
const btn_download = document.getElementById("btn-download") as HTMLButtonElement || null;
const editable = document.getElementById("editable") as HTMLDivElement || null;

btn_download.addEventListener("click",()=>{

    if(btn_download == null && editable == null){
        console.log("Bóton o editor no encontrados");
        return;
    }
    
    const texto = editable.textContent;

    const blob = new Blob([texto],{type:'text/plain;charset=utf-8'});
    
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");

    const date = new Date().toISOString();
    const fechaSegura = date.replace(/:/g,"-");

    enlace.href = url;
    enlace.download = `archivo-${fechaSegura}.txt`;
    document.body.appendChild(enlace)
    enlace.click();

    document.body.removeChild(enlace);
    URL.revokeObjectURL(url);

});