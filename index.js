const [file,audio,canvas,smoothing,sval,rollings,rval]=["file","audio","canvas","smoothing","sval","rolling","rval"].map(document.getElementById.bind(document))
resize= ()=>{canvas.width=window.innerWidth; canvas.height=window.innerHeight}
window.addEventListener("resize",resize)
resize()
const ctx=canvas.getContext("2d");

file.onchange=() => { 
    if (!file.files.length) return;

    audio.src=URL.createObjectURL(file.files[0]);
};
let audioCtx;
let analyzer;
let data;
audio.onplay=() => {
    if (!audioCtx) {
        audioCtx=new AudioContext();

        const source=audioCtx.createMediaElementSource(audio);
        analyzer=audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize=256;
        analyzer.smoothingTimeConstant=smoothing.value;
        data=new Uint8Array(analyzer.frequencyBinCount);

        draw()
    }

    audioCtx.resume();
};
smoothing.addEventListener('input',()=>{
    sval.innerText=parseFloat(smoothing.value).toFixed(2);
            analyzer.smoothingTimeConstant=smoothing.value;
})
dataGet=(o,i)=>{return data[i] ?? data[o]}
var rolling=parseInt(rollings.value)
rollings.addEventListener('input',(e)=>{
    rval.innerText=e.target.value
    rolling=parseInt(rollings.value)
})
dataRoll=(i)=>{
    let t=0
    for(let j=i-rolling;j<=i+rolling;j++){
        t+=dataGet(i,j)
    }
    return t/(rolling*2+1)
}
function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const maxFreq=16000;
    const count=Math.min(data.length, Math.ceil(maxFreq/(audioCtx.sampleRate/2)*data.length));
    const points=[];
    const gradient=ctx.createLinearGradient(0, 0, canvas.width, 0);
    for (let i=0; i<count; i++) {
        const d=dataRoll(i);
        const t=i/(count-1);
        points.push({ x: t*canvas.width, y: canvas.height-(d/255)*canvas.height });
        gradient.addColorStop(t, `hsl(${d/255*360}, 80%, 60%)`);
    }

    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.lineTo(points[0].x, points[0].y);
    for (let i=0; i<count-1; i++) {
        const p1=points[i], p2=points[i+1];
        const p0=points[i-1] ?? p1;
        const p3=points[i+2] ?? p2;
        ctx.bezierCurveTo(
            p1.x+(p2.x-p0.x)/6, p1.y+(p2.y-p0.y)/6,
            p2.x-(p3.x-p1.x)/6, p2.y-(p3.y-p1.y)/6,
            p2.x, p2.y
        );
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fillStyle=gradient;
    ctx.fill();
    requestAnimationFrame(draw)
}
