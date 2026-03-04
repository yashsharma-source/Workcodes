const dropArea = document.getElementById("dropArea");
const input = document.getElementById("zipInput");
const extractBtn = document.getElementById("extractBtn");
const status = document.getElementById("status");
const progressBar = document.getElementById("progressBar");
const progressContainer = document.querySelector(".progress");

let uploadedFile;

dropArea.addEventListener("click", () => input.click());

input.addEventListener("change", () => {
uploadedFile = input.files[0];
extractBtn.classList.remove("hidden");
status.innerText = uploadedFile.name + " uploaded";
});

dropArea.addEventListener("dragover", e => {
e.preventDefault();
dropArea.style.background = "#eef2ff";
});

dropArea.addEventListener("dragleave", () => {
dropArea.style.background = "";
});

dropArea.addEventListener("drop", e => {
e.preventDefault();
uploadedFile = e.dataTransfer.files[0];
extractBtn.classList.remove("hidden");
status.innerText = uploadedFile.name + " uploaded";
});

extractBtn.addEventListener("click", processZip);

async function processZip(){

progressContainer.classList.remove("hidden");
progressBar.style.width="10%";

const zip = await JSZip.loadAsync(uploadedFile);

let outputZip = new JSZip();
let usedNames = {};
let sourceCount=0;
let destCount=0;

const files = Object.keys(zip.files);

for(let i=0;i<files.length;i++){

let filename = files[i];
let entry = zip.files[filename];

if(!entry.dir && filename.toLowerCase().endsWith(".pdf")){

sourceCount++;

let name = filename.split("/").pop();
let base = name.replace(".pdf","");
let counter=1;

while(usedNames[name]){
name = base + "_" + counter + ".pdf";
counter++;
}

usedNames[name]=true;

const data = await entry.async("arraybuffer");
outputZip.file(name,data);

destCount++;
}

progressBar.style.width = (10 + (i/files.length)*70) + "%";
}

status.innerText = "Preparing download...";

const blob = await outputZip.generateAsync({type:"blob"});

progressBar.style.width="100%";

const link = document.createElement("a");
link.href = URL.createObjectURL(blob);
link.download = "extracted_pdfs.zip";
link.click();

status.innerText = `QC Summary: ${sourceCount} PDFs found | ${destCount} exported`;

}