const DATA = "resume:data", META = "resume:meta";

function blank() {
  return {
    personal: { name: "", title: "", email: "", phone: "", location: "", linkedin: "", github: "", portfolio: "", photo: "" },
    summary: "", education: [], experience: [], projects: [], skills: [],
    certifications: [], achievements: [], languages: [], custom: [],
    settings: { template: "modern", accent: "#0f766e", font: "sans", size: "11", role: "web", hidden: [],
      order: ["summary", "education", "experience", "projects", "skills", "certifications", "achievements", "languages", "custom"] }
  };
}
// fills missing keys, so old or imported files never crash the app
function normalise(d = {}) {
  const b = blank();
  const out = { ...b, ...d,
    personal: { ...b.personal, ...(d.personal || {}) },
    settings: { ...b.settings, ...(d.settings || {}) }
  };
  for (const key of ["education","experience","projects","skills","certifications","achievements","languages","custom"]) {
    out[key] = Array.isArray(d[key]) ? d[key].map(item => ({ ...(item || {}) })) : [];
  }
  out.settings.hidden = Array.isArray(out.settings.hidden) ? out.settings.hidden : [];
  const allowed = ["summary","education","experience","projects","skills","certifications","achievements","languages","custom"];
  out.settings.order = Array.isArray(out.settings.order)
    ? [...new Set(out.settings.order.filter(id => allowed.includes(id))), ...allowed.filter(id => !out.settings.order.includes(id))]
    : [...allowed];
  out.settings.template = ["classic","modern","compact","two"].includes(out.settings.template) ? out.settings.template : "modern";
  out.settings.font = ["sans","serif"].includes(out.settings.font) ? out.settings.font : "sans";
  out.settings.size = ["10","11","12"].includes(String(out.settings.size)) ? String(out.settings.size) : "11";
  out.settings.accent = /^#[0-9a-f]{6}$/i.test(out.settings.accent) ? out.settings.accent : "#0f766e";
  return out;
}
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
const load = () => normalise(read(DATA, {}));
const loadMeta = () => read(META, { versions: [] });
const saveMeta = meta => write(META, meta);
function save(data) {
  const meta = loadMeta();
  meta.updatedAt = new Date().toLocaleTimeString();
  return write(DATA, data) && saveMeta(meta) ? "Saved " + meta.updatedAt : "Could not save: storage is full";
}

// sample resume used by the "Load sample" button
const SEED = {
  "personal": {
    "name": "Priya Kumar",
    "title": "Junior Web Developer",
    "email": "priya@example.com",
    "phone": "+91 90000 00000",
    "location": "Chennai",
    "github": "github.com/priya-example",
    "linkedin": "",
    "portfolio": "",
    "photo": ""
  },
  "summary": "B.Sc. Computer Science student who builds responsive websites with HTML, CSS and JavaScript.",
  "education": [
    {
      "degree": "B.Sc. Computer Science",
      "institution": "Example College",
      "location": "Chennai",
      "start": "2025-06",
      "end": "2028-05",
      "current": false,
      "score": "8.4 CGPA",
      "bullets": ""
    }
  ],
  "experience": [
    {
      "role": "Web Intern",
      "company": "Example Tech",
      "location": "Remote",
      "start": "2026-05",
      "end": "2026-06",
      "current": false,
      "bullets": "Built 4 responsive pages with HTML and CSS\nReduced image load size by 40%"
    }
  ],
  "projects": [
    {
      "name": "Task Tracker",
      "tech": "HTML, CSS, JavaScript, Git",
      "link": "",
      "bullets": "Built task search and filters with localStorage"
    }
  ],
  "skills": [
    {
      "group": "Frontend",
      "items": "HTML:4, CSS:4, JavaScript:3, Git:3"
    }
  ],
  "languages": [
    {
      "name": "Tamil",
      "level": "Native"
    },
    {
      "name": "English",
      "level": "Fluent"
    }
  ],
  "certifications": [],
  "achievements": [],
  "custom": []
};

;
const TITLES = { summary: "Summary", education: "Education", experience: "Experience", projects: "Projects", skills: "Skills", certifications: "Certifications", achievements: "Achievements", languages: "Languages", custom: "Custom section" };
// [key, label, input type] for every repeatable section
const FIELDS = {
  education: [["degree", "Degree"], ["institution", "Institution"], ["location", "Location"], ["start", "Start", "month"], ["end", "End", "month"], ["current", "Present", "checkbox"], ["score", "Score (CGPA / %)"], ["bullets", "Details, one per line", "area"]],
  experience: [["role", "Role"], ["company", "Company"], ["location", "Location"], ["start", "Start", "month"], ["end", "End", "month"], ["current", "Present", "checkbox"], ["bullets", "Bullet points, one per line. Use action verbs: Led, Built, Automated, Reduced", "area"]],
  projects: [["name", "Project name"], ["tech", "Technologies"], ["link", "Link"], ["bullets", "Bullet points, one per line", "area"]],
  skills: [["group", "Group, e.g. Frontend"], ["items", "Skills with level 1 to 5, e.g. HTML:4, CSS:3"]],
  certifications: [["name", "Certificate"], ["issuer", "Issued by"], ["end", "Date", "month"]],
  achievements: [["name", "Achievement"]],
  languages: [["name", "Language"], ["level", "Level, e.g. Fluent"]],
  custom: [["name", "Section heading"], ["bullets", "Points, one per line", "area"]]
};
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lines = s => String(s ?? "").split("\n").map(x => x.trim()).filter(Boolean);
const WEAK = ["responsible for", "worked on", "helped", "duties included"];
const hint = text => lines(text).some(b => WEAK.some(w => b.toLowerCase().includes(w)))
  ? "Weak wording found. Start with an action verb and state the result." : "";

function input(path, label, type, value) {
  const a = `data-path="${path}"`;
  if (type === "area") return `<label>${label}<textarea rows="3" ${a}>${esc(value)}</textarea><span class="hint">${hint(value)}</span></label>`;
  if (type === "checkbox") return `<label><input type="checkbox" ${a} ${value ? "checked" : ""}> ${label}</label>`;
  return `<label>${label}<input type="${type || "text"}" ${a} value="${esc(value)}"></label>`;
}
function renderEditor(data, box) {
  const open = [...box.querySelectorAll("details[open]")].map(d => d.dataset.id);
  const wrap = (id, title, body) => `<details data-id="${id}" ${open.includes(id) || (!open.length && id === "personal") ? "open" : ""}><summary>${title}<small data-count="${id}"></small></summary>${body}</details>`;
  const p = data.personal;
  const personal = [["name", "Full name"], ["title", "Job title"], ["email", "Email", "email"], ["phone", "Phone", "tel"], ["location", "Location"], ["linkedin", "LinkedIn"], ["github", "GitHub"], ["portfolio", "Portfolio"]]
    .map(([k, l, t]) => input("personal." + k, l, t, p[k])).join("");
  box.innerHTML = wrap("personal", "Personal details", personal +
    `<label>Photo (optional)<input type="file" id="photo" accept="image/*"></label><button data-act="nophoto">Remove photo</button><div id="errors" class="hint" role="alert"></div>`) +
    data.settings.order.map(id => {
      const tools = `<div class="row"><button data-act="up" data-id="${id}">Move section up</button><button data-act="down" data-id="${id}">Move down</button><button data-act="hide" data-id="${id}">${data.settings.hidden.includes(id) ? "Show" : "Hide"} on resume</button></div>`;
      if (id === "summary") return wrap(id, TITLES[id], tools + input("summary", "60 to 80 words", "area", data.summary));
      const items = data[id].map((item, i) => `<div class="item">${FIELDS[id].map(([k, l, t]) => input(`${id}.${i}.${k}`, l, t, item[k])).join("")}
        <div class="row"><button data-act="itemup" data-id="${id}" data-i="${i}" aria-label="Move entry up">↑</button><button data-act="itemdown" data-id="${id}" data-i="${i}" aria-label="Move entry down">↓</button><button data-act="remove" data-id="${id}" data-i="${i}">Remove</button></div></div>`).join("");
      return wrap(id, TITLES[id], tools + items + `<button data-act="add" data-id="${id}">Add ${TITLES[id].toLowerCase()}</button>`);
    }).join("");
}

const date = m => m ? new Date(m + "-01T00:00").toLocaleDateString("en", { month: "short", year: "numeric" }) : "";
const list = text => lines(text).length ? `<ul>${lines(text).map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : "";
const skill = s => s.split(",").filter(x => x.trim()).map(x => {
  const [name, level] = x.split(":");
  const n = Math.min(5, Math.max(0, parseInt(level) || 0));
  return esc(name.trim()) + (n ? ` <span aria-label="level ${n} of 5">${"●".repeat(n)}${"○".repeat(5 - n)}</span>` : "");
}).join(", ");

function entry(id, e) {
  if (id === "skills") return `<p><b>${esc(e.group)}:</b> ${skill(e.items || "")}</p>`;
  if (id === "languages") return `<p>${esc(e.name)} ${e.level ? `(${esc(e.level)})` : ""}</p>`;
  if (id === "achievements") return `<ul><li>${esc(e.name)}</li></ul>`;
  const when = [date(e.start), e.current ? "Present" : date(e.end)].filter(Boolean).join(" – ");
  const head = e.role || e.degree || e.name;
  const sub = [e.company || e.institution || e.issuer || e.tech, e.location, e.score, e.link].filter(Boolean).map(esc).join(" | ");
  return `<div class="entry"><header><b>${esc(head)}</b><span>${when}</span></header><p>${sub}</p>${list(e.bullets)}</div>`;
}
// ONE renderer: the preview and the printed PDF use this same HTML
function renderResume(data, target) {
  const { personal: p, settings: s } = data;
  const section = id => {
    if (s.hidden.includes(id)) return "";
    if (id === "summary") return data.summary ? `<section><h3>Summary</h3><p>${esc(data.summary)}</p></section>` : "";
    if (!data[id].length) return "";
    if (id === "custom") return data.custom.map(c => `<section><h3>${esc(c.name)}</h3>${list(c.bullets)}</section>`).join("");
    return `<section><h3>${TITLES[id]}</h3>${data[id].map(e => entry(id, e)).join("")}</section>`;
  };
  const head = `<header class="head">${p.photo.startsWith("data:image/") ? `<img class="photo" src="${esc(p.photo)}" alt="Photo of ${esc(p.name)}">` : ""}<h2>${esc(p.name || "Your name")}</h2><p><b>${esc(p.title)}</b></p>
    <p>${[p.email, p.phone, p.location, p.linkedin, p.github, p.portfolio].filter(Boolean).map(esc).join(" | ")}</p></header>`;
  const side = ["skills", "languages", "certifications", "achievements"];
  const body = s.template === "two"
    ? `<div class="cols"><div>${s.order.filter(i => !side.includes(i)).map(section).join("")}</div><aside>${s.order.filter(i => side.includes(i)).map(section).join("")}</aside></div>`
    : s.order.map(section).join("");
  target.className = `paper ${s.template} ${s.font}`;
  target.style.setProperty("--accent", s.accent);
  target.style.fontSize = s.size + "pt";
  target.innerHTML = `<div class="content">${head}${body}</div>`;
}

;

const $ = s => document.querySelector(s);
const editor = $("#editor"), preview = $("#preview");
const PAGE = 1032; // usable A4 height in px: (297mm - 2 x 12mm) at 96dpi
const ROLES = { web: ["html", "css", "javascript", "git", "responsive"], data: ["excel", "sql", "python", "chart", "analysis"], support: ["windows", "network", "hardware", "troubleshoot", "customer"] };
let data = load(), timer;

const words = t => t.trim().split(/\s+/).filter(Boolean).length;

function validate() {
  const out = [], p = data.personal;
  const add = (type, msg) => out.push([type, msg]);
  if (!p.name.trim()) add("error", "Enter your name.");
  if (!p.email && !p.phone) add("error", "Add an email or a phone number.");
  if (p.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(p.email)) add("error", "Email format looks wrong.");
  if (p.phone && (!/^\+?[\d\s()-]+$/.test(p.phone) || p.phone.replace(/\D/g, "").length < 10 || p.phone.replace(/\D/g, "").length > 15)) add("error", "Phone needs 10 to 15 digits (country code optional).");
  if (!p.email) add("warn", "Add an email address so employers can contact you.");
  if (!p.phone) add("warn", "Add a phone number as an additional contact method.");
  for (const e of [...data.education, ...data.experience]) {
    const name = e.role || e.degree || "Entry";
    if (!e.start || (!e.end && !e.current)) add("warn", `${name}: add start and end dates.`);
    if (!e.current && e.end && e.start > e.end) add("error", `${name}: start date is after end date.`);
  }
  const jobs = data.experience.filter(e => e.start).sort((a, b) => a.start.localeCompare(b.start));
  const months = m => { const [y, mo] = m.split("-").map(Number); return y * 12 + mo; };
  jobs.slice(1).forEach((job, i) => {
    const prev = jobs[i];
    if (prev.current || !prev.end) return add("warn", `${job.role}: overlaps with ${prev.role}. Explain it in a bullet.`);
    const gap = months(job.start) - months(prev.end);
    if (gap > 1) add("warn", `Gap before ${job.role}. Explain it if you can.`);
    if (gap < 0) add("warn", `${job.role}: overlaps with ${prev.role}. Explain it in a bullet.`);
  });
  return out;
}

function report() {
  const content = preview.querySelector(".content");
  const pages = Math.max(1, Math.ceil(content.scrollHeight / PAGE));
  const total = words(content.innerText);
  const extra = Math.max(0, Math.round(total - 900));
  $("#fit").textContent = pages <= 1
    ? `A4 preview · approximately 1 page · ${total} words`
    : `A4 preview · approximately ${pages} pages · ${total} words. ${extra ? `Consider trimming ${extra} words.` : `Review page breaks before exporting.`}`;
  preview.querySelectorAll(".page-marker").forEach(el => el.remove());
  for (let n = 1; n < pages; n++) {
    const marker = document.createElement("div");
    marker.className = "page-marker";
    marker.textContent = `PAGE ${n + 1}`;
    marker.style.top = `${n * PAGE}px`;
    preview.appendChild(marker);
  }

  const issues = validate();
  $("#errors").innerHTML = issues.filter(i => i[0] === "error").map(i => `<p>${esc(i[1])}</p>`).join("");
  if (total > 900) issues.push(["warn", `Over 900 words (${total}). Aim for a concise, relevant resume.`]);
  if (words(data.summary) > 80) issues.push(["warn", "Keep the summary to 60–80 words."]);
  for (const e of data.experience) {
    if (!lines(e.bullets).some(b => /\d/.test(b))) issues.push(["warn", `${e.role}: add a result with a number.`]);
    if (hint(e.bullets)) issues.push(["warn", `${e.role}: replace duty wording with achievements.`]);
  }
  const text = content.innerText.toLowerCase();
  const missing = (ROLES[data.settings.role] || ROLES.web).filter(k => !text.includes(k));
  if (missing.length) issues.push(["warn", "Missing keywords: " + missing.join(", ")]);
  const score = Math.max(0, 100 - issues.reduce((s, i) => s + (i[0] === "error" ? 15 : 5), 0));
  $("#score").textContent = score + "/100";
  $("#issues").innerHTML = issues.map(([t, m]) => `<li class="${t}">${esc(m)}</li>`).join("") || "<li>No problems found.</li>";
  $("#text").textContent = content.innerText;
  editor.querySelectorAll("[data-count]").forEach(el => {
    const id = el.dataset.count;
    el.textContent = words(Object.values(data[id] ?? {}).map(v => typeof v === "object" ? Object.values(v).join(" ") : v).join(id === "summary" ? "" : " ").slice(0, 20000)) + " words";
    if (id === "personal") el.textContent = "";
  });
}
function paint() {
  renderResume(data, preview);
  report();
  $("#saved").textContent = save(data);
}
const later = () => { clearTimeout(timer); timer = setTimeout(paint, 250); };
function all() {
  renderEditor(data, editor);
  document.querySelectorAll("[data-set]").forEach(el => el.value = data.settings[el.dataset.set]);
  paint();
  showVersions();
}
function showVersions() {
  $("#versions").innerHTML = loadMeta().versions.map((v, i) => `<li>${esc(v.name)} <button data-act="open" data-i="${i}">Open</button> <button data-act="delete" data-i="${i}">Delete</button></li>`).join("");
}

editor.addEventListener("input", e => {
  const path = e.target.dataset.path;
  if (!path) return;
  const keys = path.split("."), last = keys.pop();
  keys.reduce((o, k) => o[k], data)[last] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
  if (e.target.nextElementSibling?.className === "hint") e.target.nextElementSibling.textContent = hint(e.target.value);
  later();
});

// photo: shrink on a canvas so it fits in localStorage
editor.addEventListener("change", e => {
  if (e.target.id !== "photo" || !e.target.files[0]) return;
  if (!e.target.files[0].type.startsWith("image/")) { $("#saved").textContent = "Choose an image file."; return; }
  if (e.target.files[0].size > 8 * 1024 * 1024) { $("#saved").textContent = "Photo must be smaller than 8 MB."; e.target.value = ""; return; }
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas"), side = Math.min(img.width, img.height);
    c.width = c.height = 300;
    c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 300, 300);
    data.personal.photo = c.toDataURL("image/jpeg", 0.85);
    URL.revokeObjectURL(img.src);
    paint();
  };
  img.src = URL.createObjectURL(e.target.files[0]);
});

const swap = (arr, i, j) => { if (j >= 0 && j < arr.length) [arr[i], arr[j]] = [arr[j], arr[i]]; };
const actions = {
  add: ({ id }) => data[id].push(Object.fromEntries(FIELDS[id].map(([k]) => [k, ""]))),
  remove: ({ id, i }) => data[id].splice(+i, 1),
  itemup: ({ id, i }) => swap(data[id], +i, +i - 1),
  itemdown: ({ id, i }) => swap(data[id], +i, +i + 1),
  up: ({ id }) => swap(data.settings.order, data.settings.order.indexOf(id), data.settings.order.indexOf(id) - 1),
  down: ({ id }) => swap(data.settings.order, data.settings.order.indexOf(id), data.settings.order.indexOf(id) + 1),
  hide: ({ id }) => { const h = data.settings.hidden; data.settings.hidden = h.includes(id) ? h.filter(x => x !== id) : [...h, id]; },
  nophoto: () => data.personal.photo = "",
  reset: () => data = blank(),
  sample: () => data = normalise(SEED),
  open: ({ i }) => data = normalise(loadMeta().versions[i].data),
  delete: ({ i }) => { const m = loadMeta(); m.versions.splice(+i, 1); saveMeta(m); },
  version: () => {
    const m = loadMeta();
    m.versions.unshift({ name: `${data.personal.name || "Untitled"} · ${data.settings.role}`, savedAt: Date.now(), data: JSON.parse(JSON.stringify(data)) });
    m.versions = m.versions.slice(0, 20);
    if (!saveMeta(m)) $("#saved").textContent = "Could not save the version";
  }
};

document.addEventListener("click", async e => {
  const view = e.target.dataset.view;
  if (view) {
    document.body.classList.toggle("view", view === "view");
    document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("on", b === e.target));
    return paint();
  }
  const act = e.target.dataset.act;
  if (!act) return;
  if (act === "print") return window.print();
  if (act === "export") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = "resume.json";
    return a.click();
  }
  // second click confirms destructive actions
  if (["reset", "sample", "remove", "delete", "open"].includes(act) && !e.target.dataset.sure) {
    const label = e.target.textContent;
    e.target.dataset.sure = 1;
    e.target.textContent = "Click again to confirm";
    return setTimeout(() => { delete e.target.dataset.sure; e.target.textContent = label; }, 3000);
  }
  delete e.target.dataset.sure;
  try { await actions[act](e.target.dataset); all(); }
  catch { $("#saved").textContent = "That did not work. Please try again."; }
});

document.querySelectorAll("[data-set]").forEach(el => el.addEventListener("input", () => { data.settings[el.dataset.set] = el.value; paint(); }));
$("#zoom").addEventListener("input", e => preview.style.zoom = e.target.value / 100);
$("#import").addEventListener("change", async e => {
  if (!e.target.files[0]) return;
  try {
    const imported = JSON.parse(await e.target.files[0].text());
    if (!imported || typeof imported !== "object" || Array.isArray(imported)) throw new Error("Invalid resume data");
    data = normalise(imported); all();
  }
  catch { data = load(); all(); $("#saved").textContent = "Import failed: choose a resume JSON file"; }
  e.target.value = "";
});
preview.style.zoom = 0.8;
all();
