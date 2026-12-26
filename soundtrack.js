const soundtrack = (() => {
  const player = document.querySelector('.soundtrack-player');
  player.innerHTML = `
    <div class="soundtrack-details">
      <strong>Zeher</strong>
      <span>Praagya Nandiwal</span>
      <progress max="1" value="0" aria-label="Song progress"></progress>
    </div>
    <span class="soundtrack-time" aria-hidden="true">0:00</span>
    <button class="soundtrack-toggle" type="button" aria-label="Play Zeher">
      <span class="soundtrack-icon" aria-hidden="true"></span>
    </button>
    <span class="soundtrack-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    <audio id="background-music" preload="metadata" loop></audio>
  `;

  const audio = player.querySelector('audio');
  const toggle = player.querySelector('button');
  const progress = player.querySelector('progress');
  const time = player.querySelector('.soundtrack-time');
  const volume = Number(player.dataset.volume);
  let timeline;
  let audioContext;
  let gain;
  let level = volume;
  let endFade;
  let leaving = false;
  let mediaReady = !player.hasAttribute('data-seekable-track');
  let pausedByUser = false;
  const preference = 'apology-zeher-paused';
  const track = new URL('background-music.mp3?v=zeher', location.href).href;

  async function loadSeekableTrack() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    let source = track;
    try {
      const response = await fetch(track, { signal: controller.signal });
      if (response.ok) source = URL.createObjectURL(await response.blob());
    } catch { }
    clearTimeout(timeout);
    audio.preload = 'auto';
    await new Promise((resolve) => {
      const timeout = setTimeout(done, 1500);
      function done() {
        clearTimeout(timeout);
        audio.removeEventListener('loadedmetadata', done);
        audio.removeEventListener('error', done);
        resolve();
      }
      audio.addEventListener('loadedmetadata', done);
      audio.addEventListener('error', done);
      audio.src = source;
    });
  }

  const ready = mediaReady ? Promise.resolve() : loadSeekableTrack().then(() => { mediaReady = true; });
  if (mediaReady) audio.src = track;

  function refreshPreference() {
    try { pausedByUser = sessionStorage.getItem(preference) === 'true'; } catch { }
  }

  function rememberPause(paused) {
    pausedByUser = paused;
    try { sessionStorage.setItem(preference, String(paused)); } catch { }
  }

  audio.volume = volume;
  if (Math.abs(audio.volume - volume) > 0.01 && window.AudioContext) {
    audioContext = new AudioContext();
    gain = audioContext.createGain();
    gain.gain.value = volume;
    audioContext.createMediaElementSource(audio).connect(gain).connect(audioContext.destination);
  }

  function setLevel(value) {
    level = value;
    if (gain) gain.gain.value = value;
    else audio.volume = value;
  }

  function fadeTo(target, duration) {
    endFade?.();
    if (level === target) return Promise.resolve();

    const from = level;
    const started = performance.now();
    return new Promise((resolve) => {
      const timer = setInterval(() => {
        const fraction = Math.min(1, (performance.now() - started) / duration);
        setLevel(from + (target - from) * fraction);
        if (fraction === 1) endFade();
      }, 16);
      endFade = () => {
        clearInterval(timer);
        endFade = null;
        resolve();
      };
    });
  }

  function update() {
    const playing = !audio.paused;
    player.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-label', playing ? 'Pause Zeher' : 'Play Zeher');
    const seconds = Math.floor(audio.currentTime);
    time.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    progress.value = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.currentTime / audio.duration : 0;
  }

  function play() {
    if (!mediaReady || leaving || pausedByUser || audio.error) return;
    const target = timeline?.();
    if (timeline && !Number.isFinite(target)) return;
    if (Number.isFinite(target)) {
      const position = Number.isFinite(audio.duration) && audio.duration > 0 ? target % audio.duration : target;
      if (Math.abs(audio.currentTime - position) > 0.18) audio.currentTime = position;
    }
    if (audioContext && audioContext.state !== 'running') audioContext.resume().catch(() => {});
    if (audio.paused) {
      setLevel(0);
      audio.play().catch(() => update());
    }
  }

  async function fadeOut() {
    leaving = true;
    if (!audio.paused) await fadeTo(0, 260);
    audio.pause();
  }

  async function restart() {
    await ready;
    if (!audio.paused) await fadeTo(0, 140);
    audio.currentTime = 0;
    endFade?.();
    setLevel(0);
    if (audio.paused) play();
    else fadeTo(volume, 440);
  }

  toggle.addEventListener('click', () => {
    if (audio.paused) {
      rememberPause(false);
      play();
    } else {
      rememberPause(true);
      audio.pause();
    }
  });
  for (const event of ['play', 'pause', 'timeupdate', 'loadedmetadata', 'seeked']) audio.addEventListener(event, update);
  audio.addEventListener('playing', () => {
    if (!leaving) fadeTo(volume, 440);
  });
  refreshPreference();
  window.addEventListener('pageshow', () => {
    leaving = false;
    refreshPreference();
  });

  return {
    audio,
    ready,
    play,
    restart,
    fadeOut,
    setTimeline(position) { timeline = position; }
  };
})();
