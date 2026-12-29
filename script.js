/* ---- Sound effects (synthesized, no audio files) ---- */
/* ---- Intro: letters scramble through symbols, then lock in left to right ---- */
const GLYPHS = "▲◆●■✦✚◉⬢★≈#%&@01/";
function scrambleLine(str, start, parent, step=.035){
  [...str].forEach((ch, i) => {
    const s = document.createElement("span");
    s.className = "sc2";
    s.style.opacity = "0";
    s.textContent = ch === " " ? "\u00A0" : "";
    parent.appendChild(s);
    setTimeout(() => {
      s.style.opacity = "1";
      if (ch === " ") { s.textContent = "\u00A0"; return; }
      let n = 0;
      const id = setInterval(() => {
        n++;
        if (n >= 4) { clearInterval(id); s.textContent = ch; return; }
        s.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }, 40);
    }, (start + i * step) * 1000);
  });
}
scrambleLine("WELCOME TO", .1, document.getElementById("iWelcome"));
scrambleLine("STUDENT BUILDER GROUP", .5, document.getElementById("iGroup"), .03);

const introVid = document.getElementById("introVideo");
const introCv = document.getElementById("introCanvas");
const closeIntro = () => document.getElementById("intro").classList.add("gone");
const SRC = { x: 419, y: 163, w: 441, h: 380 }; // the lettering area of the video
const W = 640, H = Math.round(640 * SRC.h / SRC.w);
introCv.width = W; introCv.height = H;
const introCtx = introCv.getContext("2d", { willReadFrequently: true });
const introOff = document.createElement("canvas");
introOff.width = W; introOff.height = H;
const introOffCtx = introOff.getContext("2d", { willReadFrequently: true });
function drawIntroFrame() {
  introOffCtx.drawImage(introVid, SRC.x, SRC.y, SRC.w, SRC.h, 0, 0, W, H);
  const img = introOffCtx.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    // dark lettering stays opaque; the light gradient becomes transparent
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    let a = (130 - lum) / 70;
    d[i + 3] = (a < 0 ? 0 : a > 1 ? 1 : a) * 255;
  }
  introCtx.putImageData(img, 0, 0);
}
function introLoop() {
  if (document.getElementById("intro").classList.contains("gone")) return; // stop once the intro has closed
  if (!introVid.paused && !introVid.ended) drawIntroFrame();
  requestAnimationFrame(introLoop);
}
introVid.addEventListener("ended", closeIntro);
introVid.addEventListener("error", closeIntro);
introVid.addEventListener("loadeddata", drawIntroFrame);
introVid.play().then(() => requestAnimationFrame(introLoop)).catch(closeIntro);
setTimeout(closeIntro, 6000); // safety: never keep visitors waiting


/* ---- Mobile menu ---- */
const menuBtn = document.querySelector(".menu-btn");
const mobileMenu = document.getElementById("mobileMenu");
menuBtn.addEventListener("click", () => {
  const open = mobileMenu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  mobileMenu.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
}));

/* ---- Unavailable pages: show a message instead of navigating ---- */
const toast = document.createElement("div");
toast.id = "toast";
toast.setAttribute("role", "status");
toast.textContent = "This page is not available";
document.body.appendChild(toast);
let toastTimer = null;
document.querySelectorAll("[data-unavailable]").forEach(el =>
  el.addEventListener("click", e => {
    e.preventDefault();
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }));

/* ---- Hover ticks on buttons ---- */
document.querySelectorAll(".btn, nav a.l").forEach(el =>
  el.addEventListener("mouseenter", () => {}));

/* ---- Smooth page transition with wipe + whoosh ---- */
const wipe = document.getElementById("wipe");
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", e => {
    const id = a.getAttribute("href");
    if(id.length < 2) return;
    const target = document.querySelector(id);
    if(!target) return;
    e.preventDefault();
    if(matchMedia("(prefers-reduced-motion: reduce)").matches){ target.scrollIntoView(); return; }
    wipe.classList.remove("out"); wipe.classList.add("on");
    setTimeout(() => {
      target.scrollIntoView({behavior:"instant"});
      history.replaceState(null, "", id);
      wipe.classList.remove("on"); wipe.classList.add("out");
    }, 520);
  });
});

/* ---- Core team ---- */
const TEAM = [
  {name:"Paul Bhageeritha Reddy", role:"Captain", skills:[], bio:"Leads the AWS Student Builder Group.", linkedin:"https://www.linkedin.com/in/s-paul-bhageeratha-reddy-002959329/", github:"#", photo:"team/paul-bhageeritha-reddy.jpg", color:"#FFD0DF"},
  {name:"Shaik Saifunnisa", role:"IT & Management Lead", skills:[], bio:"Leads IT operations and club management.", linkedin:"https://www.linkedin.com/in/shaik-saifunnisa-2a6653351?utm_source=share_via&utm_content=profile&utm_medium=member_android", github:"#", photo:"team/shaik-saifunnisa.jpg", color:"#FFE4B5"},
  {name:"S. Ganesh Kumar", role:"On Site Manager", skills:[], bio:"Manages on-site sessions and logistics.", linkedin:"https://www.linkedin.com/in/shegu-venkata-naga-ganesh-kumar?utm_source=share_via&utm_content=profile&utm_medium=member_android", github:"#", photo:"team/s-ganesh-kumar.jpg", color:"#E8D7FF"},
  {name:"D. Sai Sumanth", role:"Technical Lead", skills:[], bio:"Leads the technical curriculum and labs.", linkedin:"https://www.linkedin.com/in/sai-sumanth-d-1017b7329/", github:"#", photo:"team/d-sai-sumanth.jpg", color:"#CDEBFF"},
  {name:"Y. Vaishnavi", role:"Event Manager", skills:[], bio:"Plans and runs club events.", linkedin:"https://www.linkedin.com/in/vaishnavi-yadavalli-0295473b5?utm_source=share_via&utm_content=profile&utm_medium=member_android", github:"#", photo:"team/y-vaishnavi.jpg", color:"#D8F3DC"},
  {name:"D. Jaya Charvitha Reddy", role:"Social Media Lead", skills:[], bio:"Runs the club's social media and outreach.", linkedin:"https://www.linkedin.com/in/jaya-charvitha-reddy-donadula-4429a6457?utm_source=share_via&utm_content=profile&utm_medium=member_android", github:"#", photo:"team/d-jaya-charvitha-reddy.jpg", color:"#F5D0FE"}
];
document.getElementById("teamGrid").innerHTML = TEAM.map(m => `
  <article class="member rv">
    <div class="avatar" style="background:${m.color}"><img src="${m.photo}" alt="${m.name}" loading="lazy"></div>
    <h3>${m.name}</h3>
    <div class="role">${m.role}</div>
    <div class="tags">${m.skills.map(s => `<span>${s}</span>`).join("")}</div>
    <p>${m.bio}</p>
    <div class="links">
      <a href="${m.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
    </div>
  </article>`).join("");

/* ---- Associate team (placeholders: replace names, roles and links) ---- */
const ASSOCIATES = [1,2,3,4,5].map(n => ({
  name: `Associate Member ${n}`, role: "Event Organizers", bio: "Add a short introduction.",
  linkedin: "#", initials: `A${n}`, color: ["#FFD0DF","#FFE4B5","#E8D7FF","#CDEBFF","#D8F3DC"][n-1]
}));
ASSOCIATES[0].name = "S.Bhavitha Reddy";
ASSOCIATES[0].photo = "team/s-bhavitha-reddy.jpg";
ASSOCIATES[0].linkedin = "https://www.linkedin.com/in/sanivarapu-bhavitha-0571b13b5?utm_source=share_via&utm_content=profile&utm_medium=member_android";
ASSOCIATES[1].name = "Shaik Althaf";
ASSOCIATES[1].photo = "team/shaik-althaf.jpg";
ASSOCIATES[1].linkedin = "https://www.linkedin.com/in/shaik-althaf-a86914351?utm_source=share_via&utm_content=profile&utm_medium=member_android";
ASSOCIATES[2].name = "Gundam Vishnu Vardhan Reddy";
ASSOCIATES[2].photo = "team/gundam-vishnu-vardhan-reddy.jpg";
ASSOCIATES[2].linkedin = "https://www.linkedin.com/in/gundam-vishnu-vardhan-reddy-01b158346?utm_source=share_via&utm_content=profile&utm_medium=member_android";
ASSOCIATES[3].name = "Shaik Suhana";
ASSOCIATES[3].photo = "team/shaik-suhana.jpg";
ASSOCIATES[3].linkedin = "https://www.linkedin.com/in/suhana-shaik-a09518278";
ASSOCIATES[4].name = "Shaik Sadiya";
ASSOCIATES[4].photo = "team/shaik-sadiya.jpg";
ASSOCIATES[4].linkedin = "https://www.linkedin.com/in/shaik-sadiya-5b50a6304";
document.getElementById("associateGrid").innerHTML = ASSOCIATES.map(a => `
  <article class="member rv">
    <div class="avatar" style="background:${a.color}" aria-hidden="true">${a.photo ? `<img src="${a.photo}" alt="${a.name}" loading="lazy">` : a.initials}</div>
    <h3>${a.name}</h3>
    <div class="role">${a.role}</div>
    <div class="links"><a href="${a.linkedin}" target="_blank" rel="noopener">LinkedIn</a></div>
  </article>`).join("");

/* 3D tilt that follows the pointer */
document.querySelectorAll(".member").forEach(card => {
  card.addEventListener("pointermove", e => {
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.setProperty("--ry", (x * 14).toFixed(1) + "deg");
    card.style.setProperty("--rx", (-y * 14).toFixed(1) + "deg");
  });
  card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
});

/* ---- Scroll reveals ---- */
const rvIO = new IntersectionObserver(entries => {
  entries.forEach(en => { if(en.isIntersecting){ en.target.classList.add("in"); rvIO.unobserve(en.target); } });
}, {threshold:.15});
document.querySelectorAll(".rv").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 90 + "ms"; rvIO.observe(el); });

/* ---- Counters ---- */
const cIO = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if(!en.isIntersecting) return;
    en.target.querySelectorAll("b[data-count]").forEach(el => {
      const end = parseFloat(el.dataset.count), t0 = performance.now();
      const step = t => {
        const p = Math.min((t - t0) / 1400, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + (el.dataset.suffix || "");
        if(p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    cIO.disconnect();
  });
}, {threshold:.3});
cIO.observe(document.getElementById("statGrid"));

/* ---- Forms (saved per-viewer until a backend is connected) ---- */
function handle(formId, okId, key){
  const f = document.getElementById(formId);
  f.addEventListener("submit", e => {
    e.preventDefault();
    if(!f.checkValidity()){ f.reportValidity(); return; }
    const data = Object.fromEntries(new FormData(f).entries());
    try {
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      list.push({...data, at: new Date().toISOString()});
      localStorage.setItem(key, JSON.stringify(list));
    } catch(_) {}
    const ok = document.getElementById(okId);
    ok.classList.add("show");
    f.reset();
  });
}

/* ---- Get in touch: sends the message to the club email through the backend ---- */
const CONTACT_API = "http://localhost:8000/api/contact"; // replace with your deployed backend URL
const contactForm = document.getElementById("contactForm");
contactForm.addEventListener("submit", async e => {
  e.preventDefault();
  if (!contactForm.checkValidity()) { contactForm.reportValidity(); return; }
  const btn = contactForm.querySelector('button[type="submit"]');
  const note = document.getElementById("contactOk");
  btn.disabled = true; btn.textContent = "Sending...";
  try {
    const res = await fetch(CONTACT_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: document.getElementById("cn").value,
        email: document.getElementById("ce").value,
        message: document.getElementById("cm").value
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "Could not send");
    note.textContent = "Message sent! Thank you, we will reply soon.";
    contactForm.reset();
  } catch (err) {
    note.textContent = "Message could not be sent. Please try again later.";
  } finally {
    note.classList.add("show");
    btn.disabled = false; btn.textContent = "Send message";
  }
});
