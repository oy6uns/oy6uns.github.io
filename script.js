/* theme ------------------------------------------------------------------ */

const root = document.documentElement;
const toggle = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

const PAGE_BG = { light: "#ffffff", dark: "#16181c" };

function getPreferredTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") return saved;
  return systemTheme.matches ? "dark" : "light";
}

function setTheme(theme) {
  const next = theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  if (toggle) toggle.setAttribute("aria-label", `Switch to ${next} theme`);
  if (themeColor) themeColor.content = PAGE_BG[theme];
}

setTheme(getPreferredTheme());

toggle?.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", next);
  setTheme(next);
});

systemTheme.addEventListener("change", (event) => {
  if (!localStorage.getItem("theme")) setTheme(event.matches ? "dark" : "light");
});

/* footer ----------------------------------------------------------------- */

const yearEl = document.querySelector("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

const clock = document.querySelector("#clock");
const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Seoul",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function updateClock() {
  if (clock) clock.textContent = formatter.format(new Date());
}

if (clock) {
  updateClock();
  window.setInterval(updateClock, 1000);
}

/* bibtex ----------------------------------------------------------------- */

const CHECK_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>';

document.querySelectorAll(".pub-links a.is-bib").forEach((chip) => {
  const panel = document.getElementById(chip.getAttribute("aria-controls"));
  if (!panel) return;
  chip.addEventListener("click", (event) => {
    event.preventDefault();
    const open = !panel.classList.contains("open");
    panel.classList.toggle("open", open);
    panel.inert = !open;
    chip.setAttribute("aria-expanded", String(open));
  });
});

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.left = "-999999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

document.querySelectorAll(".bib-copy").forEach((button) => {
  const original = button.innerHTML;
  let timer;
  button.addEventListener("click", async () => {
    const text = button.closest(".bib-box").querySelector("code").textContent;
    if (!(await copyText(text))) return;
    window.clearTimeout(timer);
    button.classList.add("done");
    button.innerHTML = `${CHECK_ICON}Copied!`;
    timer = window.setTimeout(() => {
      button.classList.remove("done");
      button.innerHTML = original;
    }, 2000);
  });
});
