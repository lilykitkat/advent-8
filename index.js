const file = document.getElementById("file");
const audio = document.getElementById("audio");
const canvas = document.getElementById("canvas");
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

        analyzer.fftSize = 128;

        data = new Uint8Array(analyzer.frequencyBinCount);

        draw()
    }

    audioCtx.resume();
};
function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const maxFreq = 16000;
    const count = Math.min(data.length, Math.ceil(maxFreq / (audioCtx.sampleRate / 2) * data.length));
    const barWidth = canvas.width / count;
    for (let i = 0; i < count; i++) {
        const height = (data[i]/255.0)*canvas.height;
        ctx.fillStyle = `hsl(${data[i] / 255 * 360}, 80%, 60%)`;

        ctx.fillRect(
            i * barWidth,
            canvas.height - height,
            barWidth +1 ,
            height
        );
    }
    requestAnimationFrame(draw)
}
