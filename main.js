const canvasVideo = document.getElementById('canvasVideo');
const context = canvasVideo.getContext('2d');
const videoPlayer = document.getElementById('videoPlayer');
const videoPreview = document.getElementById('videoPreview');

let playlist = [
    {
        nume: "Cățelușul și osul său",
        src:"media/video1.mp4",
        sub:"media/sub_video1.json"
    },
    {
        nume: "Leul cel fricos", 
        src:"media/video2.mp4",
        sub:"media/sub_video2.json"
    },
    {
        nume: "Fetița și mașina de înghețată", 
        src:"media/video3.mp4",
        sub:"media/sub_video3.json"
    },
    {
        nume: "Stejarul", 
        src:"media/video4.mp4",
        sub:"media/sub_video4.json"
    }
];

let indexCurent = 0; //filmul care rulează
let subtitrari = []; 
let mouseX=0, mouseY=0;
let mouseInVolume=false;
let mouseInLeft=false;
let mouseInRight=false;

window.onload = function(){
    //setarea volumului la nivelul la care era la ultima accesare a paginii
    if(this.localStorage.getItem('volumSalvat')){
        videoPlayer.volume = this.localStorage.getItem('volumSalvat');
    }

    //pregătirea listei de filme, încărcarea lor și pregătirea subtitrărilor
    generareListaPlaylist();
    incarcareFilm(0);
    incarcareSubtitrari();

    this.requestAnimationFrame(animatieCanvas);
}

function generareListaPlaylist(){ //generam lista de filme în playlist
    const ul = document.getElementById('listaPlaylist');
    ul.innerHTML="";

    playlist.forEach((film,index)=>{
        let li = document.createElement('li');
        li.textContent= film.nume;

        //verificăm dacă filmul este cel curent, pentru a-l marca în playlist
        if(index === indexCurent)
            li.classList.add('active');

        li.onclick = () => {
            incarcareFilm(index);
            videoPlayer.play();
        };

        //activare drag and drop
        li.draggable = true;
        li.ondragstart = (e) => { e.dataTransfer.setData('index_start', index);};
        li.ondragover = (e) =>{ e.preventDefault(); };
        li.ondrop= (e) =>{
            e.preventDefault();
            let indexVechi = e.dataTransfer.getData('index_start');
            let element = playlist.splice(indexVechi, 1)[0];
            playlist.splice(index, 0, element);
            if(indexCurent == indexVechi)
                indexCurent= index;

            generareListaPlaylist(); //actualizare playlist
        };

        ul.appendChild(li);
    });
}

function incarcareFilm(index){
    //creăm un loop 
    if(index >= playlist.length)
        index=0;
    indexCurent=index;

    //setarea surselor video-uriloe
    videoPlayer.src = playlist[index].src;
    videoPreview.src = playlist[index].src;

    incarcareSubtitrari(playlist[index].sub);

    generareListaPlaylist();//actualizare playlist

    //salvare index curent
    localStorage.setItem('indexFilm', indexCurent);
}

//trecerea automată la următorul film
videoPlayer.onended = () =>{
    incarcareFilm(indexCurent + 1);
    videoPlayer.play();
}

//încărcare fișiere noi în playlist 
document.getElementById('btnUpload').onchange = (e) =>{
    for(let file of e.target.files){
        let url = URL.createObjectURL(file);
        playlist.push({nume: file.name, src: url});
    }
    generareListaPlaylist();
}

//ștergere film
document.getElementById('btnSterge').onclick = () =>{
    playlist.splice(indexCurent, 1);
    incarcareFilm(0);
}

function animatieCanvas(){
    //desenare imagine
    context.drawImage(videoPlayer, 0, 0, canvasVideo.width, canvasVideo.height);
    
    aplicareEfecte();
    deseneazaSubtitrare();
    deseneazaIconPlay();
    deseneazaNavigare();

    //adăugăm controalele doar dacă mouse-ul este în partea de jos 
    if(mouseY > canvasVideo.height -50){
        deseneazaControale();
        deseneazaPreview();
    }

    requestAnimationFrame(animatieCanvas);
}

function aplicareEfecte(){
    let efect= document.getElementById('listaEfecte').value;
    if(efect === "normal") return;

    let imagine = context.getImageData(0, 0, canvasVideo.width, canvasVideo.height);
    let data = imagine.data;

    for(let i=0; i<data.length;i+=4){
        let r = data[i];
        let g = data[i+1];
        let b = data[i+2];

        if(efect === "albnegru"){
            let medie = (r+g+b)/3;
            data[i]= data[i+1] = data[i+2]=medie;
        }else if(efect=== "invers"){
            data[i] = 255-r;
            data[i+1] = 255-g;
            data[i+2] = 255-b;
        }
    }
    context.putImageData(imagine, 0, 0);
}

function deseneazaControale(){
    //modificăm fundalul de jos să fie transparent
    context.fillStyle ="rgba(0, 0, 0, 0.7)";
    context.fillRect(0, canvasVideo.height - 50, canvasVideo.width, 50);

    context.fillStyle="white";
    context.font= "20px 'Patrick Hand'";

    //buton play/pause
    let textButton = videoPlayer.paused ? "▶ PLAY" : "⏸ PAUSE";
    context.fillText(textButton, 20, canvasVideo.height -18);

    //bara progres
    let baraX =120, baraY=canvasVideo.height-30;
    let baraLungime = canvasVideo.width -250;
    context.fillStyle = "#555";
    context.fillRect(baraX, baraY, baraLungime, 10);

    //progresul curent
    let procent = videoPlayer.currentTime/ videoPlayer.duration;
    if(videoPlayer.duration){
        context.fillStyle ="#2596be";
        context.fillRect(baraX, baraY, baraLungime*procent,10);
    }

    //volum
    let volX=canvasVideo.width-60;
    let volW=20;
    context.font = "12px Arial";
    context.fillStyle="white";
    context.fillText("Volum", volX-8, canvasVideo.height-5);

    if(mouseInVolume===true){
        let volBaseY= canvasVideo.height-20;
        let volMaxH=100;
        context.fillStyle="rgba(0,0,0,0.8)";
        context.fillRect(volX-10, volBaseY-volMaxH-5, volW+20, volMaxH+5);
        context.fillStyle="#555";
        context.fillRect(volX, volBaseY-volMaxH, volW, volMaxH);
    
        let currentH=videoPlayer.volume*volMaxH;
        context.fillStyle="white";
        context.fillRect(volX,volBaseY-currentH, volW, currentH);
    }
}

function deseneazaIconPlay(){
    //desenarea butonului de play central atunci când videoclipul este în pauză
    if(videoPlayer.paused){
        let centerX=canvasVideo.width/2;
        let centerY=canvasVideo.height/2;
        let size= canvasVideo.height *0.15;

        //desenăm un  cerc
        context.fillStyle="rgba(0,0,0,0.5)";
        context.beginPath();
        context.arc(centerX, centerY, size, 0, Math.PI*2);
        context.fill();

        //desenăm un triunghi în cerc
        context.fillStyle="rgba(255,255,255,0.9)";
        context.beginPath();
        context.moveTo(centerX-size/2, centerY-size/1.5);
        context.lineTo(centerX-size/2, centerY +size/1.5);
        context.lineTo(centerX+size/1.2, centerY);
        context.closePath();
        context.fill();

    }
}

function deseneazaPreview(){
    //verificăm dacă mouse-ul se află pe bara de progres
    let baraX=120;
    let baraLungime=canvasVideo.width-250;
    
    if(mouseX>baraX && mouseX<baraX+baraLungime) {
        let procentMouse= (mouseX-baraX)/baraLungime;
        let timpPreview = procentMouse* videoPlayer.duration;

        if(Math.abs(videoPreview.currentTime-timpPreview)>0.5){
            videoPreview.currentTime=timpPreview;
        }

        //desenarea ferestrei de preview
        let w= 150, h=85;
        let x=mouseX-w/2;
        let y=canvasVideo.height-140;

        context.fillStyle="black";
        context.fillRect(x-2, y-2, w+4, h+4);
        context.drawImage(videoPreview, x, y, w, h);

        //afișarea timpului sub preview
        context.fillStyle="white";
        context.fillText(formatTimp(timpPreview),mouseX-10, y+h+15);
    }
}

//formatarea timpului de sub preview
function formatTimp(secunde){
    let m = Math.floor(secunde/60);
    let s = Math.floor(secunde%60);
    return m+":"+(s<10 ? "0": "") +s;
}

function deseneazaNavigare(){
    //funcție pentru skip-ul video-ului cu 10sec înainte/înapoi
    if(mouseInLeft){
        context.fillStyle="rgba(0,0,0,0.5)";
        context.fillRect(0,0,100,canvasVideo.height);
        context.fillStyle="white";
        context.font="30px Arial";
        context.textAlign="center";
        context.fillText("⟪ -10s",50,canvasVideo.height/2);
        context.textAlign="start";
    }

    if(mouseInRight){
        context.fillStyle="rgba(0,0,0,0.5)";
        context.fillRect(canvasVideo.width-100,0,100,canvasVideo.height);
        context.fillStyle="white";
        context.font="30px Arial";
        context.textAlign="center";
        context.fillText("+10s ⟫",canvasVideo.width-50,canvasVideo.height/2);
        context.textAlign="start";
    }
}

//preluarea datelor poziției mouse-ului pe canvas
canvasVideo.onmousemove=(e) =>{
    let rect= canvasVideo.getBoundingClientRect();
    mouseX=e.clientX - rect.left;
    mouseY= e.clientY - rect.top;

    mouseInLeft=false;
    mouseInRight=false;
    mouseInVolume=false;

    if(mouseY>canvasVideo.height-50){
        if(mouseX>canvasVideo.width-150){
            mouseInVolume=true;
        }
    }else{
        if(mouseX<100){
            mouseInLeft=true;
        }else if(mouseX>canvasVideo.width-100){
            mouseInRight=true;
        }
    }
}

canvasVideo.onclick= (e)=>{
    if(mouseInLeft){
        videoPlayer.currentTime-=10;
        return;
    }
    if(mouseInRight){
        videoPlayer.currentTime+=5;
        return;
    }

    //verificare dacă se apasă pe controale
    if(mouseY >canvasVideo.height-50 || mouseInVolume===true){
        //verificare dacă se apasă play/pause
        if(mouseX<100 &&mouseY>canvasVideo.height-50){
            videoPlayer.paused ? videoPlayer.play() : videoPlayer.pause();
        }
        //verificare dacă se dă click pe volum
        else if(mouseInVolume===true && mouseX>canvasVideo.width-150){
            let volBaseY=canvasVideo.height-20;
            let volMaxH=100;
            let volTopY=volBaseY-volMaxH;

            if(mouseY>=volTopY-20 && mouseY<=canvasVideo.height-5){
                let distantaJos=volBaseY-mouseY;
                let volumNou=distantaJos/volMaxH;
                if(volumNou>1) volumNou=1;
                if(volumNou<0) volumNou=0;

                videoPlayer.volume=volumNou;
                localStorage.setItem('volumSalvat', videoPlayer.volume);
            }            
        }
        //verificare dacă se dă click pe bara de progres
        else if(mouseInVolume===false && mouseY>canvasVideo.height-50){
            let baraX=120;
            let baraLungime = canvasVideo.width-300;
            if(mouseX>baraX && mouseX<baraX+baraLungime){
                let procent=(mouseX-baraX)/baraLungime;
                videoPlayer.currentTime=procent* videoPlayer.duration;
            }
        }
    }else{
        videoPlayer.paused ? videoPlayer.play() : videoPlayer.pause();
    };
}

function incarcareSubtitrari(urlFile){
    if(!urlFile){
        subtitrari= [];
        return;
    }

    fetch(urlFile)
        .then(rezultat => rezultat.json())
        .then(date =>{
            subtitrari=date;
            console.log("Subtitrări încărcate cu succes!");
        })
        .catch(eroare =>{
            console.error("Nu am putut încărca subtitrările:", eroare);
            subtitrari= [];
        });
}

function deseneazaSubtitrare(){
    let timp = videoPlayer.currentTime;
    let sub= subtitrari.find(s => timp >= s.start && timp <=s.end);

    if(sub){
        context.font="20px Arial";
        context.fillStyle= "#ffffff";
        context.textAlign= "center";
        context.textBaseLine="top";
        context.strokeStyle='black';
        context.lineWidth= 3;

        let x = canvasVideo.width/2;
        let y=30;
        let maxWidth=canvasVideo.width - 100;
        let lineHeight= 24;

        //aranjăm cuvintele pentru ca atunci când fraza este
        //prea lungă să se împartă pe 2 linii
        let cuvinte=sub.text.split(' ');
        let linie='';

        for(let n=0;n<cuvinte.length;n++){
            let testLinie= linie+cuvinte[n]+' ';
            let metrics=context.measureText(testLinie);
            let testWidth= metrics.width;

            if(testWidth > maxWidth && n>0){
                context.strokeText(linie, x, y);
                context.fillText(linie, x, y);

                linie=cuvinte[n]+' ';
                y+= lineHeight;
            }else{
                linie=testLinie;
            }
        }

        context.strokeText(linie, x,y);
        context.fillText(linie,x,y);
        context.textAlign="start";
        context.textBaseLine="alphabetic";
    }
}