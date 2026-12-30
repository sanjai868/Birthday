// ===== EDIT THESE =====
const CONFIG = {
  name: "Shafeeda",          // her name
  from: "Sanju",       // your name
  date: "Your special day", // e.g. "12 January"
  letter: `Happy birthday.

I don't always say it well, but having you in my life makes ordinary days better. I love how you laugh, how you care, and how you stay completely yourself.

I hope this year is kind to you and gives you everything you've been working for. I'll be right here cheering for you.`,
  // one quote per balloon
  quotes: [
    "You became home without either of us noticing when it happened.",
    "I don't need every day to be perfect. I just want you in it.",
    "On the days you doubt yourself, borrow the way I see you.",
    "Loving you taught me that small moments are never really small.",
    "If time takes the details, I hope it leaves me how you made me feel.",
    "Of everything I could wish for today, I still wish for more time with you."
  ]
};
// ======================

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

$$("[data-name]").forEach((el) => (el.textContent = CONFIG.name));
$("#from").textContent = CONFIG.from;
$("#date").textContent = CONFIG.date;

// Hide missing photos so the gradient placeholder shows
$$(".frame img").forEach((img) => {
  const hide = () => (img.style.display = "none");
  img.addEventListener("error", hide);
  if (img.complete && img.naturalWidth === 0) hide();
});

// ---------- Canvas: floating lights + confetti ----------
const canvas = $("#sky");
const ctx = canvas.getContext("2d");
const colors = ["#a63d40", "#e8b92e", "#f6f0e3", "#8e5a86"];
let width, height;
let confetti = [];

function resize() {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
window.addEventListener("resize", resize);
resize();

const lights = Array.from({ length: calm ? 0 : 20 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  r: Math.random() * 1.8 + 0.4,
  speed: Math.random() * 0.3 + 0.1,
  phase: Math.random() * Math.PI * 2
}));

function burst(x, y, amount = 140) {
  if (calm) return;
  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const power = Math.random() * 9 + 2;
    confetti.push({
      x, y,
      vx: Math.cos(angle) * power,
      vy: Math.sin(angle) * power - 4,
      size: Math.random() * 7 + 4,
      spin: Math.random() * Math.PI,
      color: colors[i % colors.length],
      life: 1
    });
  }
}

function animate(time) {
  ctx.clearRect(0, 0, width, height);

  lights.forEach((l) => {
    l.y += l.speed;
    if (l.y > height + 5) l.y = -5;
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(time / 1000 + l.phase));
    ctx.fillStyle = "#c58f8a"; // drifting petals
    ctx.beginPath();
    ctx.ellipse(l.x % width, l.y, l.r * 2.5, l.r * 1.3, l.phase + time / 1500, 0, Math.PI * 2);
    ctx.fill();
  });

  confetti.forEach((c) => {
    c.vx *= 0.98;
    c.vy = c.vy * 0.98 + 0.18;
    c.x += c.vx;
    c.y += c.vy;
    c.spin += 0.15;
    c.life -= 0.007;
    ctx.save();
    ctx.globalAlpha = Math.max(c.life, 0);
    ctx.translate(c.x, c.y);
    ctx.rotate(c.spin);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
    ctx.restore();
  });
  confetti = confetti.filter((c) => c.life > 0 && c.y < height + 20);
  ctx.globalAlpha = 1;
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// ---------- Scroll reveal + letter typing ----------
let typed = false;

function typeLetter() {
  if (typed) return;
  typed = true;
  const target = $("#letterText");
  if (calm) return void (target.textContent = CONFIG.letter);
  let i = 0;
  const timer = setInterval(() => {
    target.textContent = CONFIG.letter.slice(0, ++i);
    if (i >= CONFIG.letter.length) clearInterval(timer);
  }, 30);
}

function startReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("show");
      if (entry.target.classList.contains("letter")) typeLetter();
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el) => observer.observe(el));
}

// ---------- Buttons ----------
$("#openBtn").addEventListener("click", () => {
  $("#intro").classList.add("hide");
  document.body.classList.remove("locked");
  burst(width / 2, height / 2);
  startReveal();
});

const flames = $$(".flame");
flames.forEach((flame) => {
  flame.addEventListener("click", () => {
    flame.classList.add("out");
    if ([...flames].every((f) => f.classList.contains("out"))) {
      $("#cakeHint").textContent = "Wish made. I hope it comes true.";
      burst(width / 2, height / 2, 200);
    }
  });
});

$("#celebrateBtn").addEventListener("click", () => {
  burst(width * 0.25, height * 0.6, 100);
  burst(width * 0.75, height * 0.6, 100);
});

// ---------- Sound ----------
const song = $("#song");
const musicBtn = $("#musicBtn");
let audioCtx, tuneTimer, playing = false, useTune = false;
song.volume = 0.5;
song.addEventListener("error", () => (useTune = true));

function getAudio() {
  audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
  audioCtx.resume();
  return audioCtx;
}

function tone(freq, start, length, volume = 0.12) {
  const a = getAudio();
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, a.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, a.currentTime + start + length);
  osc.connect(gain).connect(a.destination);
  osc.start(a.currentTime + start);
  osc.stop(a.currentTime + start + length);
}

// Built-in music box: Happy Birthday, [note in Hz, beats]
const TUNE = [
  [392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],
  [392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2],
  [392,.75],[392,.25],[784,1],[659,1],[523,1],[494,1],[440,2],
  [698,.75],[698,.25],[659,1],[523,1],[587,1],[523,2]
];
function playTune() {
  let t = 0;
  TUNE.forEach(([freq, beats]) => {
    tone(freq, t, beats * 0.9);
    t += beats * 0.55;
  });
  tuneTimer = setTimeout(playTune, (t + 2) * 1000);
}

function setMusic(on) {
  playing = on;
  musicBtn.textContent = on ? "\u266B music on" : "\u266A music off";
  musicBtn.setAttribute("aria-pressed", on);
  clearTimeout(tuneTimer);
  if (!on) {
    song.pause();
    if (audioCtx) { audioCtx.close(); audioCtx = null; }
    return;
  }
  if (useTune || song.error) return playTune();
  song.play().catch(() => {
    if (!playing) return;
    useTune = true;
    clearTimeout(tuneTimer);
    playTune();
  });
}
musicBtn.addEventListener("click", () => setMusic(!playing));
$("#openBtn").addEventListener("click", () => setMusic(true));

// ---------- Balloons ----------
const quoteBox = $("#quoteBox");
let poppedCount = 0;
let lastBalloon;

function showQuote(i) {
  $("#quoteText").textContent = CONFIG.quotes[i];
  quoteBox.hidden = false;
  $("#closeQuote").focus({ preventScroll: true });
}
function closeQuote() {
  quoteBox.hidden = true;
  lastBalloon.focus({ preventScroll: true });
}

$$(".balloon").forEach((balloon) => {
  balloon.addEventListener("click", () => {
    lastBalloon = balloon;
    const i = Number(balloon.dataset.i);
    if (balloon.classList.contains("popped")) return showQuote(i);
    if (balloon.classList.contains("pop")) return;
    balloon.classList.add("pop");
    tone(160, 0, 0.12, 0.3);
    const box = balloon.getBoundingClientRect();
    burst(box.left + box.width / 2, box.top + box.height / 2, 40);
    setTimeout(() => {
      balloon.classList.add("popped");
      $("#popCount").textContent = `${++poppedCount} of 6 popped`;
      showQuote(i);
    }, 300);
  });
});

$("#closeQuote").addEventListener("click", closeQuote);
quoteBox.addEventListener("click", (e) => e.target === quoteBox && closeQuote());
document.addEventListener("keydown", (e) => e.key === "Escape" && !quoteBox.hidden && closeQuote());

// ---------- Flip cards ----------
$$(".flip").forEach((card) => {
  card.addEventListener("click", () => {
    card.setAttribute("aria-pressed", card.getAttribute("aria-pressed") !== "true");
  });
});
