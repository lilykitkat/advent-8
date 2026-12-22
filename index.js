const [file,audio,canvas,smoothing,sval] = ["file","audio","canvas","smoothing","sval"].map(document.getElementById.bind(document))
resize= ()=>{canvas.width=window.innerWidth; canvas.height=window.innerHeight}
window.addEventListener("resize",resize)
resize()
const ctx = canvas.getContext("2d");

file.onchange = () => { 
    if (!file.files.length) return;

    audio.src = URL.createObjectURL(file.files[0]);
};
let audioCtx;
let analyzer;
let data;
audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext();

        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 1024;
        analyzer.smoothingTimeConstant = smoothing.value;
        data = new Uint8Array(analyzer.frequencyBinCount);

        draw()
    }

    audioCtx.resume();
};
smoothing.addEventListener('input',()=>{
    sval.innerText=parseFloat(smoothing.value).toFixed(2);
            analyzer.smoothingTimeConstant = smoothing.value;
})
dataGet=(o,i)=>{return data[i] || data[o]}
rolling=10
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
    const maxFreq = 16000;
    const count = Math.min(data.length, Math.ceil(maxFreq / (audioCtx.sampleRate / 2) * data.length));
    const barWidth = canvas.width / count;
    for (let i = 0; i < count; i++) {
        const d=dataRoll(i)
        const height = (d/255.0)*canvas.height;
        ctx.fillStyle = `hsl(${d / 255 * 360}, 80%, 60%)`;

        ctx.fillRect(
            i * barWidth,
            canvas.height - height,
            barWidth +1 ,
            height
        );
    }
    requestAnimationFrame(draw)
}
