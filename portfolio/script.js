document.documentElement.classList.add("js");
document.getElementById("year").textContent = new Date().getFullYear();

// Fade sections in as they scroll into view
const reveal = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add("show");
  });
}, { threshold: 0.1 });
document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));

// Highlight the current section in the navigation
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    document.querySelectorAll("nav a").forEach((a) =>
      a.classList.toggle("active", a.hash === "#" + e.target.id));
  });
}, { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("main section").forEach((s) => spy.observe(s));

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scroll progress bar
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progress").style.width = (scrollY / max) * 100 + "%";
});

// Light and dark mode, remembered between visits
let dark = matchMedia("(prefers-color-scheme: dark)").matches;
try { const t = localStorage.getItem("theme"); if (t) dark = t === "dark"; } catch {}
function paint() {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("#theme").textContent = dark ? "Light mode" : "Dark mode";
}
paint();
$("#theme").onclick = () => {
  dark = !dark;
  paint();
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
};

// Typing effect
const words = ["build websites.", "solve problems.", "love JavaScript."];
let w = 0, n = words[0].length, step = -1;
function type() {
  n += step;
  $("#typed").textContent = words[w].slice(0, n);
  let wait = step > 0 ? 90 : 45;
  if (n === 0) { step = 1; w = (w + 1) % words.length; }
  else if (n === words[w].length) { step = -1; wait = 1800; }
  setTimeout(type, wait);
}
if (!calm) setTimeout(type, 1800);

// Project filters
$$("[data-filter]").forEach((btn) => btn.onclick = () => {
  const f = btn.dataset.filter;
  $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", b === btn));
  $$(".project").forEach((p) =>
    p.hidden = f !== "all" && !p.dataset.tags.split(" ").includes(f));
});

// Project details pop-up
$$(".project").forEach((p) => p.onclick = () => {
  $("#modal h3").textContent = p.querySelector("h3").textContent;
  $("#modal p").textContent = p.dataset.more;
  $("#modal a").href = p.dataset.link;
  $("#modal").showModal();
});

// Contact form: opens the visitor's email app
$("#form textarea").oninput = (e) => $("#count").textContent = e.target.value.length + " / 500";
$("#form").onsubmit = (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  location.href = "mailto:you@example.com?subject=" +
    encodeURIComponent("Portfolio message from " + d.get("name")) +
    "&body=" + encodeURIComponent(d.get("message"));
};

// Connected dots that follow the pointer
const canvas = $("#dots"), ctx = canvas.getContext("2d");
const mouse = { x: -999, y: -999 };
let dots = [];
function resize() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  dots = Array.from({ length: Math.min(70, canvas.width / 14) }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    vx: Math.random() - .5, vy: Math.random() - .5
  }));
  draw();
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = ctx.strokeStyle = "rgba(255,255,255,.3)";
  dots.forEach((d) => {
    ctx.fillRect(d.x, d.y, 3, 3);
    if (Math.hypot(d.x - mouse.x, d.y - mouse.y) < 160) {
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
    }
  });
}
function animate() {
  dots.forEach((d) => {
    d.x = (d.x + d.vx + canvas.width) % canvas.width;
    d.y = (d.y + d.vy + canvas.height) % canvas.height;
  });
  draw();
  requestAnimationFrame(animate);
}
$("#home").onpointermove = (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
};
addEventListener("resize", resize);
resize();
if (!calm) animate();
