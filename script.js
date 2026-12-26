// Project: Apology Card
// Author: saklincodes

// Screen Elements
const screen1 = document.getElementById('screen-1');
const screen2 = document.getElementById('screen-2');
const screen3 = document.getElementById('screen-3');
const screenSad = document.getElementById('screen-sad');
const screenSuperSad = document.getElementById('screen-super-sad');
const screenLetter = document.getElementById('screen-letter');

const decor1 = document.getElementById('decor-screen-1');
const decor2 = document.getElementById('decor-screen-2');
const decor3 = document.getElementById('decor-screen-3');
const decorSad = document.getElementById('decor-screen-sad');
const decorSuperSad = document.getElementById('decor-screen-super-sad');

// Buttons & Interactive Elements
const btnYes = document.getElementById('btn-yes');
const btnNo = document.getElementById('btn-no');
const btnIdk = document.getElementById('btn-idk');
const btnForgiveFinal = document.getElementById('btn-forgive-final');
const btnSadForgive = document.getElementById('btn-sad-forgive');
const btnSadMad = document.getElementById('btn-sad-mad');
const btnSuperForgive = document.getElementById('btn-super-forgive');
const btnSuperMad = document.getElementById('btn-super-mad');
const btnInfiniteLove = document.getElementById('btn-infinite-love');
const loveRainContainer = document.getElementById('love-rain');
const envelopePanel = document.getElementById('letter-envelope-panel');
const btnOpenLetter = document.getElementById('btn-open-letter');
const letterPaper = document.getElementById('letter-paper');
const letterGreeting = document.getElementById('letter-greeting');
const btnStartAgain = document.getElementById('btn-start-again');
const btnLastThing = document.getElementById('btn-last-thing');
const backgroundMusic = soundtrack.audio;
let leavingForFinale = false;

function playBackgroundMusic() {
  if (!leavingForFinale) soundtrack.play();
}

document.addEventListener('click', playBackgroundMusic);
document.addEventListener('keydown', playBackgroundMusic);
window.addEventListener('pagehide', () => backgroundMusic.pause());

function activateScreen(screen) {
  screen.classList.remove('hidden');
  screen.classList.add('active');
  window.scrollTo(0, 0);
}

// Transition: Screen 1 -> Screen 2 (Forgive path)
btnNo.addEventListener('click', () => {
  decor1.classList.add('hidden');
  decor2.classList.remove('hidden');
  document.body.classList.remove('screen-3-mode', 'screen-sad-mode', 'screen-super-sad-mode');
  document.body.classList.add('screen-2-mode');

  screen1.classList.remove('active');
  screen1.classList.add('hidden');

  activateScreen(screen2);
});

// Transition: Screen 1 -> Screen Sad (Still mad path)
btnYes.addEventListener('click', () => {
  decor1.classList.add('hidden');
  decorSad.classList.remove('hidden');
  document.body.classList.remove('screen-2-mode', 'screen-3-mode', 'screen-super-sad-mode');
  document.body.classList.add('screen-sad-mode');

  screen1.classList.remove('active');
  screen1.classList.add('hidden');

  activateScreen(screenSad);
});

function moveForgiveButton(button, stationaryButton, previous = button.getBoundingClientRect()) {
  const otherButton = stationaryButton.getBoundingClientRect();
  const width = button.offsetWidth;
  const height = button.offsetHeight;
  const inset = 12;
  const right = Math.max(inset, document.documentElement.clientWidth - width - inset);
  const bottom = Math.max(inset, document.documentElement.clientHeight - height - inset);
  const positions = [
    [inset, inset], [right, inset], [inset, bottom], [right, bottom],
    [(inset + right) / 2, inset], [(inset + right) / 2, bottom]
  ];
  const available = positions.filter(([x, y]) =>
    x + width + inset <= otherButton.left || x >= otherButton.right + inset ||
    y + height + inset <= otherButton.top || y >= otherButton.bottom + inset
  );
  const different = available.filter(([x, y]) =>
    Math.abs(x - previous.left) > 24 || Math.abs(y - previous.top) > 24
  );
  const choices = different.length ? different : available;
  const [x, y] = choices[Math.floor(Math.random() * choices.length)] ?? positions[0];

  button.style.left = `${x}px`;
  button.style.top = `${y}px`;
}

function setupDodgingChoice(button, stationaryButton, onContinue) {
  let placeholder = null;

  button.addEventListener('click', (event) => {
    const previous = button.getBoundingClientRect();
    const keyboardClick = event.detail === 0 && document.activeElement === button;
    if (!placeholder) {
      placeholder = document.createElement('span');
      placeholder.className = 'forgive-button-placeholder';
      placeholder.setAttribute('aria-hidden', 'true');
      placeholder.style.height = `${button.offsetHeight}px`;
      button.replaceWith(placeholder);
      button.classList.add('btn-dodging');
      document.body.append(button);
    }

    moveForgiveButton(button, stationaryButton, previous);
    if (keyboardClick) stationaryButton.focus({ preventScroll: true });
  });

  window.addEventListener('resize', () => {
    if (placeholder) moveForgiveButton(button, stationaryButton);
  });

  stationaryButton.addEventListener('click', () => {
    if (placeholder) {
      button.classList.remove('btn-dodging');
      button.style.removeProperty('left');
      button.style.removeProperty('top');
      placeholder.replaceWith(button);
      placeholder = null;
    }

    onContinue();
  });
}

setupDodgingChoice(btnForgiveFinal, btnIdk, () => {
  decor2.classList.add('hidden');
  decor1.classList.remove('hidden');
  document.body.classList.remove('screen-2-mode');
  screen2.classList.remove('active');
  screen2.classList.add('hidden');
  activateScreen(screen1);
});

setupDodgingChoice(btnSadForgive, btnSadMad, () => {
  decorSad.classList.add('hidden');
  decorSuperSad.classList.remove('hidden');
  document.body.classList.replace('screen-sad-mode', 'screen-super-sad-mode');
  screenSad.classList.remove('active');
  screenSad.classList.add('hidden');
  activateScreen(screenSuperSad);
});

// Screen Super Sad: Playful Dodging with extreme emotional pleading
const phrasesSuper = [
  "Look at my tears! 😢",
  "I'll do all your chores! 🥺",
  "Free snacks & ice cream! 🍦",
  "I'm on my knees! 🙏",
  "Have mercy please! 🥺",
  "Say yes please! ❤️"
];
let countSuper = 0;
const initialSuperMadLabel = btnSuperMad.textContent;

function dodgeSuperMad() {
  countSuper++;
  btnSuperMad.textContent = phrasesSuper[countSuper % phrasesSuper.length];
  const offset = countSuper % 2 ? 0.75 : -0.75;
  btnSuperMad.style.transform = `translateX(${offset}rem)`;
  const fontSize = Math.min(1.12, 0.92 + countSuper * 0.04);
  btnSuperForgive.style.setProperty('--forgive-size', `${fontSize}rem`);
}

btnSuperMad.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'mouse') dodgeSuperMad();
});
btnSuperMad.addEventListener('click', dodgeSuperMad);

// Transition: Screen Super Sad -> Screen 3 (Celebration Climax)
btnSuperForgive.addEventListener('click', () => {
  decorSuperSad.classList.add('hidden');
  decor3.classList.remove('hidden');
  document.body.classList.remove('screen-super-sad-mode');
  document.body.classList.add('screen-3-mode');

  screenSuperSad.classList.remove('active');
  screenSuperSad.classList.add('hidden');

  activateScreen(screen3);
});

// Screen 3: "Love You to Infinity" Rain Shower Effect
const loveWords = [
  "i love you ❤️",
  "love you ∞",
  "forever yours 💖",
  "ilysm 💕",
  "i love you so much 🥰",
  "my whole world 🌎✨",
  "always & forever 💖",
  "love you unconditionally 🥺❤️",
  "never letting you go 💕",
  "you & me forever ∞",
  "i love you 💖",
  "cutie pie 🥰",
  "my heart is yours ❤️"
];

const loveColors = ["#b42843", "#a62f4c", "#ce5268", "#9e2539", "#bc4659"];
let loveRainRun = 0;

function triggerLoveRain() {
  if (!loveRainContainer) return;
  const run = ++loveRainRun;
  // Spawn flurry of 42 small love text droplets falling across screen
  for (let i = 0; i < 42; i++) {
    setTimeout(() => {
      if (run !== loveRainRun) return;
      const drop = document.createElement('span');
      drop.className = 'love-drop';
      drop.textContent = loveWords[Math.floor(Math.random() * loveWords.length)];

      const x = Math.random() * 92 + 4;
      const dur = (2.2 + Math.random() * 2.2).toFixed(2);
      const delay = (Math.random() * 0.8).toFixed(2);
      const rot = (Math.random() * 30 - 15).toFixed(1);
      const sz = (0.78 + Math.random() * 0.32).toFixed(2) + 'rem';
      const col = loveColors[Math.floor(Math.random() * loveColors.length)];

      drop.style.setProperty('--x', `${x}%`);
      drop.style.setProperty('--dur', `${dur}s`);
      drop.style.setProperty('--delay', `${delay}s`);
      drop.style.setProperty('--rot', `${rot}deg`);
      drop.style.setProperty('--sz', sz);
      drop.style.setProperty('--col', col);

      loveRainContainer.appendChild(drop);
      drop.style.setProperty('--drop-width', `${drop.offsetWidth}px`);

      setTimeout(() => {
        drop.remove();
      }, (parseFloat(dur) + parseFloat(delay) + 0.4) * 1000);
    }, i * 40);
  }
}

btnInfiniteLove.addEventListener('click', (event) => {
  const keyboardClick = event.detail === 0 && document.activeElement === btnInfiniteLove;
  screen3.classList.remove('active');
  screen3.classList.add('hidden');
  activateScreen(screenLetter);
  if (keyboardClick) btnOpenLetter.focus({ preventScroll: true });
  triggerLoveRain();
});

btnOpenLetter.addEventListener('click', () => {
  btnOpenLetter.disabled = true;
  envelopePanel.classList.add('is-opening');
});

envelopePanel.addEventListener('animationend', (event) => {
  if (event.target !== envelopePanel || event.animationName !== 'envelopeDepart') return;
  btnOpenLetter.setAttribute('aria-expanded', 'true');
  envelopePanel.classList.add('hidden');
  letterPaper.classList.remove('hidden');
  letterGreeting.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});

btnLastThing.addEventListener('click', async (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (leavingForFinale) return;
  leavingForFinale = true;
  await soundtrack.fadeOut();
  history.replaceState({
    ...history.state,
    openLetterAt: window.scrollY,
    backgroundMusicAt: backgroundMusic.currentTime
  }, '');
  location.assign(btnLastThing.href);
});

window.addEventListener('pageshow', () => {
  leavingForFinale = false;
  const savedMusic = history.state?.backgroundMusicAt;
  soundtrack.ready.then(() => {
    if (leavingForFinale) return;
    if (typeof savedMusic === 'number') backgroundMusic.currentTime = savedMusic;
    playBackgroundMusic();
  });

  const savedScroll = history.state?.openLetterAt;
  if (typeof savedScroll !== 'number' && location.hash !== '#letter') return;

  if (!screenLetter.classList.contains('active')) {
    screen1.classList.remove('active');
    screen1.classList.add('hidden');
    decor1.classList.add('hidden');
    decor3.classList.remove('hidden');
    document.body.classList.add('screen-3-mode');
    envelopePanel.classList.add('hidden');
    letterPaper.classList.remove('hidden');
    activateScreen(screenLetter);
  }

  if (location.hash === '#letter') {
    history.replaceState({ ...history.state, openLetterAt: savedScroll ?? 0 }, '', location.pathname + location.search);
  }
  btnLastThing.focus({ preventScroll: true });
  requestAnimationFrame(() => window.scrollTo(0, savedScroll ?? 0));
});

btnStartAgain.addEventListener('click', () => {
  const { openLetterAt, backgroundMusicAt, ...state } = history.state ?? {};
  history.replaceState(state, '');
  soundtrack.restart();
  loveRainRun++;
  loveRainContainer.replaceChildren();
  countSuper = 0;
  btnSuperMad.textContent = initialSuperMadLabel;
  btnSuperMad.style.removeProperty('transform');
  btnSuperForgive.style.removeProperty('--forgive-size');

  screenLetter.classList.remove('active');
  screenLetter.classList.add('hidden');
  letterPaper.classList.add('hidden');
  envelopePanel.classList.remove('hidden', 'is-opening');
  btnOpenLetter.disabled = false;
  btnOpenLetter.setAttribute('aria-expanded', 'false');

  decor3.classList.add('hidden');
  decor1.classList.remove('hidden');
  document.body.classList.remove('screen-3-mode');
  activateScreen(screen1);
  btnNo.focus({ preventScroll: true });
});
