# audio visualiser thingy

this uses an FFT to visualize your audio! it uses a catmull-rom spline to make it look smooth rather than a lot of bars and adjustable smoothing + rolling averages to make it not look spikey and weird

## how to use

- upload a song using the browse button and hit play
- drag "smoothing" to adjust smoothing, lower means it will fluctuate a lot more, default here is 0.9 but the default in js is 0.8
- drag "rolling" to adjust the rolling average, 0 disables it. this dictates how many more samples each side, so 1 means it will average itself, the sample to the left, and the sample to the right. default is 1. lower means it may look spikier, while too high can make it look blobby


## to run

this is just a static site! you can double-click `index.html` or run a web server using `python3 -m http.server`
