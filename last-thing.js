const reel = document.getElementById('ascii-reel');
const output = document.getElementById('ascii-frame');
const intro = document.getElementById('ascii-intro');
const video = document.getElementById('ascii-source');
const skip = document.getElementById('ascii-skip');
const sample = document.createElement('canvas');
const pixels = sample.getContext('2d', { willReadFrequently: true });
const glyphs = ' .:-=+*#%@';
const glyphWidth = 0.6;
const glyphHeight = 0.9;
const columns = 140;
const introDuration = 2500;
const zeherCue = 137.4;
const asciiFps = 30;
const frameInterval = 1000 / asciiFps;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let frameWidth = 600;
let frameHeight = 300;
let sourceIsFallback = false;
let hasLeft = false;
let loadTimer;
let animationFrame;
let contrast = null;
let lastVideoFrame = -1;
let playbackRun = 0;
let fontSize = 0;
let videoPrepared = false;
let playingFinaleVideo = false;

function stopPlayback() {
  hasLeft = true;
  playbackRun++;
  clearTimeout(loadTimer);
  cancelAnimationFrame(animationFrame);
  video.pause();
  soundtrack.audio.pause();
}

function returnToLetter() {
  if (hasLeft) return;
  hasLeft = true;
  video.pause();
  soundtrack.fadeOut().then(() => {
    stopPlayback();
    navigateToLetter();
  });
}

function navigateToLetter() {
  const fromLetter = new URLSearchParams(location.search).get('from') === 'letter';
  const previousPage = document.referrer ? new URL(document.referrer) : null;
  const appDirectory = new URL('./', location);
  if (fromLetter && previousPage && previousPage.origin === appDirectory.origin &&
      (previousPage.pathname === appDirectory.pathname ||
       previousPage.pathname === new URL('index.html', appDirectory).pathname)) {
    history.back();
  } else {
    location.replace('index.html#letter');
  }
}

function fitAsciiFrame() {
  const ratio = frameWidth / frameHeight;
  const { clientWidth, clientHeight } = reel;
  const rows = Math.max(1, Math.floor(columns * glyphWidth / (ratio * glyphHeight)));
  fontSize = Math.min(clientWidth / (columns * glyphWidth), clientHeight / (rows * glyphHeight));
  sample.width = columns;
  sample.height = rows;
  const density = Math.min(devicePixelRatio, 2);
  intro.width = Math.round(clientWidth * density);
  intro.height = Math.round(clientHeight * density);
  output.style.fontSize = `${fontSize}px`;
  lastVideoFrame = -1;
}

function readLuminance(source) {
  const { width, height } = sample;
  pixels.drawImage(source, 0, 0, width, height);
  const rgba = pixels.getImageData(0, 0, width, height).data;
  const luminance = new Uint8Array(width * height);
  for (let i = 0, p = 0; i < luminance.length; i++, p += 4) {
    luminance[i] = Math.round(rgba[p] * 0.299 + rgba[p + 1] * 0.587 + rgba[p + 2] * 0.114);
  }
  return luminance;
}

function percentile(histogram, count, fraction) {
  let total = 0;
  for (let level = 0; level < histogram.length; level++) {
    total += histogram[level];
    if (total >= count * fraction) return level;
  }
  return 255;
}

function toGlyphs(luminance) {
  const [low, high] = contrast;
  const scale = (glyphs.length - 1) / (high - low);
  return Uint8Array.from(luminance, (value) =>
    Math.min(glyphs.length - 1, Math.max(0, Math.floor((value - low) * scale)))
  );
}

function renderAscii(indices) {
  const { width, height } = sample;
  const lines = [];
  for (let y = 0; y < height; y++) {
    let line = '';
    for (let x = 0; x < width; x++) {
      line += glyphs[indices[y * width + x]];
    }
    lines.push(line);
  }
  output.textContent = lines.join('\n');
}

function seekVideo(time) {
  return new Promise((resolve) => {
    if (!video.seeking && Math.abs(video.currentTime - time) < 0.01) {
      resolve(true);
      return;
    }
    const timeout = setTimeout(() => finish(false), 450);
    const onSeeked = () => finish(true);
    function finish(found) {
      clearTimeout(timeout);
      video.removeEventListener('seeked', onSeeked);
      resolve(found);
    }
    video.addEventListener('seeked', onSeeked, { once: true });
    video.currentTime = time;
  });
}

async function calibrateContrast(firstFrame, run) {
  const histogram = new Uint32Array(256);
  let total = 0;
  function accumulate(frame) {
    for (const level of frame) histogram[level]++;
    total += frame.length;
  }
  accumulate(firstFrame);
  if (Number.isFinite(video.duration)) {
    // Sample across the clip while keeping a fixed 5th–95th percentile range.
    for (const fraction of [0.12, 0.28, 0.44, 0.6, 0.76, 0.92]) {
      if (run !== playbackRun || sourceIsFallback) return;
      if (await seekVideo(video.duration * fraction) && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        accumulate(readLuminance(video));
      }
    }
  }
  const low = percentile(histogram, total, 0.05);
  const high = percentile(histogram, total, 0.95);
  contrast = [low, Math.max(low + 1, high)];
}

async function playScatterIntro(indices, onFinish) {
  const run = playbackRun;
  await soundtrack.ready;
  if (run !== playbackRun || hasLeft) return;
  if (reducedMotion.matches) {
    renderAscii(indices);
    onFinish();
    return;
  }

  const particles = [];
  for (let i = 0; i < indices.length; i++) {
    if (!indices[i]) continue;
    particles.push({ x: Math.random() * 1.1 - 0.05, y: Math.random() * 1.1 - 0.05,
      col: i % columns, row: Math.floor(i / columns), glyph: indices[i] });
  }

  intro.hidden = false;
  const context = intro.getContext('2d');
  const atlas = document.createElement('canvas');
  const glyphContext = atlas.getContext('2d');
  const start = performance.now();
  soundtrack.setTimeline(() => zeherCue + Math.min(0, (performance.now() - start - introDuration) / 1000));
  soundtrack.play();
  let stamp = 0;
  let cellWidth = 0;
  let cellHeight = 0;
  let lastPaint = 0;

  function scatter(now) {
    if (hasLeft) return;
    const elapsed = now - start;
    if (elapsed >= introDuration) {
      intro.hidden = true;
      renderAscii(indices);
      onFinish();
      return;
    }
    if (now - lastPaint >= frameInterval) {
      const density = intro.width / Math.max(1, reel.clientWidth);
      const scale = fontSize * density;
      if (stamp !== scale) {
        stamp = scale;
        cellWidth = Math.max(1, Math.ceil(scale * glyphWidth));
        cellHeight = Math.max(1, Math.ceil(scale * glyphHeight));
        atlas.width = cellWidth * glyphs.length;
        atlas.height = cellHeight;
        glyphContext.fillStyle = '#f0f0f0';
        glyphContext.font = `bold ${scale}px "Courier New", monospace`;
        glyphContext.textBaseline = 'middle';
        for (let i = 1; i < glyphs.length; i++) {
          glyphContext.fillText(glyphs[i], i * cellWidth, cellHeight / 2);
        }
      }
      context.clearRect(0, 0, intro.width, intro.height);
      const stepX = stamp * glyphWidth;
      const stepY = stamp * glyphHeight;
      const left = (intro.width - columns * stepX) / 2;
      const top = (intro.height - indices.length / columns * stepY) / 2;
      const ease = 1 - (1 - elapsed / introDuration) ** 3;
      for (const particle of particles) {
        const x = particle.x * intro.width;
        const y = particle.y * intro.height;
        context.drawImage(atlas, particle.glyph * cellWidth, 0, cellWidth, cellHeight,
          x + (left + particle.col * stepX - x) * ease,
          y + (top + particle.row * stepY - y) * ease, cellWidth, cellHeight);
      }
      lastPaint = now;
    }
    animationFrame = requestAnimationFrame(scatter);
  }

  animationFrame = requestAnimationFrame(scatter);
}

function playVideoFrame() {
  if (hasLeft || sourceIsFallback) return;
  const frame = Math.floor(video.currentTime * asciiFps);
  if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && frame !== lastVideoFrame) {
    renderAscii(toGlyphs(readLuminance(video)));
    lastVideoFrame = frame;
  }
  animationFrame = requestAnimationFrame(playVideoFrame);
}

function startEyeAnimation() {
  if (hasLeft || sourceIsFallback) return;
  sourceIsFallback = true;
  playingFinaleVideo = false;
  soundtrack.audio.pause();
  contrast = [0, 235];
  clearTimeout(loadTimer);
  cancelAnimationFrame(animationFrame);
  video.pause();
  video.removeAttribute('src');
  video.load();

  const eyes = document.createElement('canvas');
  eyes.width = frameWidth = 600;
  eyes.height = frameHeight = 300;
  const drawing = eyes.getContext('2d');
  const opening = new Path2D('M-100 0 Q-5 -90 100 0 Q3 66 -100 0Z');
  const duration = reducedMotion.matches ? 2400 : 5200;
  const glow = drawing.createRadialGradient(300, 132, 25, 300, 132, 272);
  glow.addColorStop(0, '#b4b4b4');
  glow.addColorStop(0.55, '#737373');
  glow.addColorStop(1, '#000');
  fitAsciiFrame();

  function drawEyes(time) {
    const blink = reducedMotion.matches ? 1 : Math.min(1, 0.08 + Math.min(Math.abs(time - 1300), Math.abs(time - 3550)) / 120);
    const glance = reducedMotion.matches ? 0 : Math.sin(time * 0.0022) * 24;
    drawing.fillStyle = '#000';
    drawing.fillRect(0, 0, 600, 300);
    drawing.globalAlpha = Math.max(0, Math.min(1, (duration - time) / 450));
    drawing.fillStyle = glow;
    drawing.fillRect(0, 0, 600, 300);
    for (const x of [163, 437]) {
      drawing.save();
      drawing.translate(x, 148);
      drawing.strokeStyle = '#262626';
      drawing.lineWidth = 9;
      drawing.lineCap = 'round';
      drawing.stroke(new Path2D('M-83-69 Q-5-116 78-74'));
      drawing.scale(1, blink);
      drawing.fillStyle = '#eee';
      drawing.fill(opening);
      drawing.save();
      drawing.clip(opening);
      const iris = drawing.createRadialGradient(glance, -3, 13, glance, -3, 38);
      iris.addColorStop(0, '#080808');
      iris.addColorStop(0.45, '#101010');
      iris.addColorStop(0.82, '#686868');
      iris.addColorStop(1, '#242424');
      drawing.fillStyle = iris;
      drawing.beginPath();
      drawing.arc(glance, -3, 38, 0, Math.PI * 2);
      drawing.fill();
      drawing.fillStyle = '#fff';
      drawing.beginPath();
      drawing.arc(glance - 12, -15, 7, 0, Math.PI * 2);
      drawing.fill();
      drawing.restore();
      drawing.stroke(opening);
      drawing.restore();
    }
    drawing.globalAlpha = 1;
  }

  drawEyes(0);
  playScatterIntro(toGlyphs(readLuminance(eyes)), () => {
    const start = performance.now();
    soundtrack.setTimeline(() => zeherCue + (performance.now() - start) / 1000);
    soundtrack.play();
    let lastPaint = 0;
    function frame(now) {
      if (hasLeft) return;
      const time = now - start;
      if (time >= duration) {
        returnToLetter();
        return;
      }
      if (now - lastPaint >= frameInterval) {
        drawEyes(time);
        renderAscii(toGlyphs(readLuminance(eyes)));
        lastPaint = now;
      }
      animationFrame = requestAnimationFrame(frame);
    }
    animationFrame = requestAnimationFrame(frame);
  });
}

skip.addEventListener('click', returnToLetter);
video.addEventListener('ended', returnToLetter);
video.addEventListener('error', startEyeAnimation);
video.addEventListener('waiting', () => {
  if (playingFinaleVideo) soundtrack.audio.pause();
});
video.addEventListener('playing', () => {
  if (playingFinaleVideo) soundtrack.play();
});
video.addEventListener('loadeddata', async () => {
  if (hasLeft || sourceIsFallback || videoPrepared) return;
  videoPrepared = true;
  clearTimeout(loadTimer);
  video.pause();
  const run = playbackRun;
  frameWidth = video.videoWidth;
  frameHeight = video.videoHeight;
  fitAsciiFrame();
  const firstFrame = readLuminance(video);
  await calibrateContrast(firstFrame, run);
  if (run !== playbackRun || sourceIsFallback) return;
  await seekVideo(0);
  if (run !== playbackRun || sourceIsFallback) return;
  playScatterIntro(toGlyphs(firstFrame), () => {
    if (run !== playbackRun || sourceIsFallback) return;
    playingFinaleVideo = true;
    soundtrack.setTimeline(() => zeherCue + video.currentTime);
    video.play().then(() => {
      if (run === playbackRun) playVideoFrame();
    }).catch(() => {
      if (run === playbackRun) startEyeAnimation();
    });
  });
});
new ResizeObserver(fitAsciiFrame).observe(reel);

function startPlayback() {
  const run = ++playbackRun;
  hasLeft = false;
  sourceIsFallback = false;
  videoPrepared = false;
  playingFinaleVideo = false;
  soundtrack.setTimeline(() => null);
  contrast = null;
  lastVideoFrame = -1;
  intro.hidden = true;
  output.textContent = '';
  const source = new URL(video.dataset.src, location.href);
  const servedOverHttp = source.protocol === 'http:' || source.protocol === 'https:';
  if (servedOverHttp) source.searchParams.set('play', Date.now().toString());
  video.muted = true;
  video.src = source.href;
  loadTimer = setTimeout(startEyeAnimation, 6000);
  video.play().catch((error) => {
    if (run === playbackRun && !videoPrepared && error.name !== 'AbortError') startEyeAnimation();
  });
  if (servedOverHttp) {
    fetch(video.src, { method: 'HEAD' })
      .then((response) => {
        if (run === playbackRun && !response.ok && video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
          startEyeAnimation();
        }
      })
      .catch(() => { /* Playback can still succeed without HEAD support. */ });
  }
}

window.addEventListener('pageshow', startPlayback);
window.addEventListener('pagehide', stopPlayback);
