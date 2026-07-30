/* ==========================================================
   IMAGE FALLBACK
   Swaps any missing /images/*.png into a soft placeholder
   so the site looks complete before real photos are added.
   ========================================================== */
function handleImgError(img){
  img.onerror = null;
  const wrap = img.parentElement;
  img.remove();
  const span = document.createElement('span');
  span.className = 'cat-placeholder';
  span.textContent = '🐱';
  wrap.appendChild(span);
}

/* ==========================================================
   LOADER
   ========================================================== */
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  setTimeout(() => loader.classList.add('hide'), 900);
});

/* ==========================================================
   SCENE NAVIGATION
   ========================================================== */
const TOTAL_SCENES = 10;
let currentScene = 1;
const dotsContainer = document.getElementById('progress-dots');

for (let i = 1; i <= TOTAL_SCENES; i++){
  const dot = document.createElement('span');
  dot.className = 'dot' + (i === 1 ? ' active' : '');
  dot.dataset.scene = i;
  dotsContainer.appendChild(dot);
}

function goToScene(n){
  if (n < 1 || n > TOTAL_SCENES) return;
  const current = document.querySelector('.scene.active');
  const next = document.getElementById('scene-' + n);
  if (!next || next === current) return;

  if (current) current.classList.remove('active');
  next.classList.add('active');
  currentScene = n;

  document.querySelectorAll('.progress-dots .dot').forEach(d => {
    d.classList.toggle('active', Number(d.dataset.scene) === n);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });

  // trigger scene-specific effects
  if (n === 3) revealTimeline();
  if (n === 4) startTypewriter();
  if (n === 7) loadGallery();
  if (n === 9) openLetter();
}

document.querySelectorAll('.next-btn').forEach(btn => {
  btn.addEventListener('click', () => goToScene(Number(btn.dataset.next)));
});

/* ==========================================================
   TIMELINE REVEAL (scene 3)
   ========================================================== */
let timelineDone = false;
function revealTimeline(){
  if (timelineDone) return;
  timelineDone = true;
  document.querySelectorAll('#timeline-cards .timeline-card').forEach(card => {
    const delay = Number(card.dataset.delay) * 400;
    setTimeout(() => card.classList.add('show'), delay);
  });
}

/* ==========================================================
   TYPEWRITER (scene 4)
   ========================================================== */
let typewriterDone = false;
function startTypewriter(){
  if (typewriterDone) return;
  typewriterDone = true;
  const el = document.getElementById('typewriter-text');
  const full = el.dataset.full;
  let i = 0;
  el.textContent = '';
  const speed = 32;
  function tick(){
    if (i < full.length){
      el.textContent += full.charAt(i);
      i++;
      setTimeout(tick, speed);
    } else {
      el.classList.add('done');
    }
  }
  tick();
}

/* ==========================================================
   YES / NO BUTTON (scene 5)
   ========================================================== */
const noBtn = document.getElementById('no-btn');
const yesBtn = document.getElementById('yes-btn');
const choiceRow = document.getElementById('choice-row');
const isTouch = window.matchMedia('(hover: none)').matches;

function dodgeNo(clientX, clientY){
  const rect = noBtn.getBoundingClientRect();
  const rowRect = choiceRow.getBoundingClientRect();
  const btnCenterX = rect.left + rect.width / 2;
  const btnCenterY = rect.top + rect.height / 2;
  const dist = Math.hypot(clientX - btnCenterX, clientY - btnCenterY);

  if (dist < 90){
    choiceRow.classList.add('dodging');
    const maxLeft = Math.max(rowRect.width - rect.width, 0);
    const maxTop = Math.max(rowRect.height - rect.height, 0);
    const newLeft = Math.random() * maxLeft;
    const newTop = Math.random() * maxTop;
    noBtn.style.left = newLeft + 'px';
    noBtn.style.top = newTop + 'px';
  }
}

if (!isTouch){
  document.addEventListener('mousemove', (e) => {
    if (currentScene === 5) dodgeNo(e.clientX, e.clientY);
  });
} else {
  noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const rowRect = choiceRow.getBoundingClientRect();
    const rect = noBtn.getBoundingClientRect();
    choiceRow.classList.add('dodging');
    const maxLeft = Math.max(rowRect.width - rect.width, 0);
    const maxTop = Math.max(rowRect.height - rect.height, 0);
    noBtn.style.left = Math.random() * maxLeft + 'px';
    noBtn.style.top = Math.random() * maxTop + 'px';
  }, { passive: false });
}

yesBtn.addEventListener('click', () => {
  goToScene(6);
  burstConfetti();
  burstHearts(60);
  playMusicIfAllowed();
});

/* ==========================================================
   GALLERY AUTOLOAD (scene 7)
   Tries a range of filenames in /images/gallery/ and only
   keeps the ones that actually exist.
   ========================================================== */
let galleryLoaded = false;
function loadGallery(){
  if (galleryLoaded) return;
  galleryLoaded = true;
  const grid = document.getElementById('gallery-grid');
  const extensions = ['jpg', 'jpeg', 'png'];
  const maxToTry = 12;
  let foundAny = false;
  let checked = 0;
  const totalChecks = maxToTry * extensions.length;

  for (let i = 1; i <= maxToTry; i++){
    extensions.forEach(ext => {
      const path = `images/gallery/gallery${i}.${ext}`;
      const testImg = new Image();
      testImg.onload = () => {
        foundAny = true;
        const card = document.createElement('div');
        card.className = 'polaroid';
        card.style.setProperty('--tilt', (Math.random() * 6 - 3) + 'deg');
        card.innerHTML = `<img src="${path}" alt="memory ${i}"><p>#${i}</p>`;
        grid.appendChild(card);
        checked++;
        finishIfDone();
      };
      testImg.onerror = () => {
        checked++;
        finishIfDone();
      };
      testImg.src = path;
    });
  }

  function finishIfDone(){
    if (checked === totalChecks && !foundAny){
      grid.innerHTML = '<p class="gallery-empty">Add your favorite photos to images/gallery/ (gallery1.jpg, gallery2.jpg, ...) and they\'ll show up here automatically. 🩷</p>';
    }
  }
}

/* ==========================================================
   LETTER OPEN ANIMATION (scene 9)
   ========================================================== */
let letterOpened = false;
function openLetter(){
  if (letterOpened) return;
  letterOpened = true;
  setTimeout(() => {
    document.querySelector('.letter-paper').classList.add('open');
  }, 200);
}

/* ==========================================================
   MUSIC TOGGLE
   ========================================================== */
const musicBtn = document.getElementById('music-toggle');
const musicIcon = document.getElementById('music-icon');
const bgMusic = document.getElementById('bg-music');
let musicPlaying = false;

musicBtn.addEventListener('click', () => {
  if (musicPlaying){
    bgMusic.pause();
    musicPlaying = false;
    musicBtn.classList.remove('playing');
    musicIcon.textContent = '🎵';
  } else {
    bgMusic.play().catch(() => {});
    musicPlaying = true;
    musicBtn.classList.add('playing');
    musicIcon.textContent = '🎶';
  }
});

function playMusicIfAllowed(){
  if (!musicPlaying){
    bgMusic.play().then(() => {
      musicPlaying = true;
      musicBtn.classList.add('playing');
      musicIcon.textContent = '🎶';
    }).catch(() => { /* autoplay blocked, user can tap the button */ });
  }
}
/* ==========================================================
   AUTO PLAY MUSIC
   ========================================================== */
window.addEventListener('load', () => {
  bgMusic.currentTime = 0;
  playMusicIfAllowed();
});

// If autoplay is blocked, start on the first user interaction
['click', 'touchstart', 'keydown'].forEach(event => {
  document.addEventListener(event, function startMusicOnce() {
    playMusicIfAllowed();
    document.removeEventListener(event, startMusicOnce);
  }, { once: true });
});

/* ==========================================================
   FINAL HEART BUTTON
   ========================================================== */
document.getElementById('final-heart-btn').addEventListener('click', () => {
  burstHearts(100);
});

/* ==========================================================
   CURSOR TRAIL
   ========================================================== */
const trail = document.getElementById('cursor-trail');
if (!isTouch){
  window.addEventListener('mousemove', (e) => {
    trail.style.left = e.clientX + 'px';
    trail.style.top = e.clientY + 'px';
  });
} else {
  trail.style.display = 'none';
}

/* ==========================================================
   AMBIENT FLOATING HEARTS + PETALS (canvas)
   ========================================================== */
const canvas = document.getElementById('heart-canvas');
const ctx = canvas.getContext('2d');
let ambientParticles = [];

function resizeCanvas(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function makeAmbientParticle(){
  const symbols = ['❤️', '💕', '🌸', '✨'];
  return {
    x: Math.random() * canvas.width,
    y: canvas.height + 40,
    size: 14 + Math.random() * 16,
    speed: 0.4 + Math.random() * 0.8,
    drift: (Math.random() - 0.5) * 0.6,
    symbol: symbols[Math.floor(Math.random() * symbols.length)],
    rotation: Math.random() * 360,
    life: 0
  };
}

for (let i = 0; i < 14; i++){
  const p = makeAmbientParticle();
  p.y = Math.random() * canvas.height;
  ambientParticles.push(p);
}

function animateAmbient(){
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ambientParticles.forEach(p => {
    p.y -= p.speed;
    p.x += p.drift;
    p.life++;
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.font = p.size + 'px serif';
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillText(p.symbol, 0, 0);
    ctx.restore();
  });
  ambientParticles = ambientParticles.filter(p => p.y > -40);
  while (ambientParticles.length < 14){
    ambientParticles.push(makeAmbientParticle());
  }
  requestAnimationFrame(animateAmbient);
}
animateAmbient();

/* ==========================================================
   HEART BURST (used on YES + final button)
   ========================================================== */
function burstHearts(count){
  for (let i = 0; i < count; i++){
    setTimeout(() => {
      const heart = document.createElement('div');
      heart.textContent = ['❤️', '💕', '💖', '🩷'][Math.floor(Math.random() * 4)];
      heart.style.position = 'fixed';
      heart.style.left = Math.random() * 100 + 'vw';
      heart.style.top = '100vh';
      heart.style.fontSize = (16 + Math.random() * 20) + 'px';
      heart.style.pointerEvents = 'none';
      heart.style.zIndex = 9997;
      heart.style.transition = `transform ${2 + Math.random() * 2}s ease-out, opacity ${2 + Math.random() * 2}s ease-out`;
      document.body.appendChild(heart);
      requestAnimationFrame(() => {
        heart.style.transform = `translateY(-${100 + Math.random() * 20}vh) rotate(${Math.random() * 360}deg)`;
        heart.style.opacity = '0';
      });
      setTimeout(() => heart.remove(), 4200);
    }, i * 25);
  }
}

/* ==========================================================
   CONFETTI BURST (scene 6)
   ========================================================== */
function burstConfetti(){
  const colors = ['#FF5C9A', '#FFD6E7', '#ffffff', '#ff8fb8'];
  for (let i = 0; i < 60; i++){
    const piece = document.createElement('div');
    piece.style.position = 'fixed';
    piece.style.left = '50vw';
    piece.style.top = '40vh';
    piece.style.width = '8px';
    piece.style.height = '14px';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.borderRadius = '2px';
    piece.style.pointerEvents = 'none';
    piece.style.zIndex = 9996;
    const angle = Math.random() * Math.PI * 2;
    const distance = 150 + Math.random() * 300;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 100;
    piece.style.transition = `transform ${1.2 + Math.random()}s ease-out, opacity 1.6s ease-out`;
    document.body.appendChild(piece);
    requestAnimationFrame(() => {
      piece.style.transform = `translate(${dx}px, ${dy + 400}px) rotate(${Math.random() * 720}deg)`;
      piece.style.opacity = '0';
    });
    setTimeout(() => piece.remove(), 2600);
  }
}