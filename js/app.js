const sources = [
  { id: "funetf", label: "FUNETF" },
  { id: "naver", label: "Naver" }
];
const pages = [
  {
    id: "all",
    label: "전체 ETF",
    html: "html/etf2.html",
    script: "js/etf2.js"
  }
];

const sourceSelect = document.getElementById("sourceSelect");
const nav = document.getElementById("nav");
const app = document.getElementById("app");
let currentSource = "funetf";
let currentPage = "all";

function renderSourceSwitch() {
  sourceSelect.innerHTML = sources
    .map(source => `<option value="${source.id}">${source.label}</option>`)
    .join("");
  sourceSelect.value = currentSource;
}

function renderNav() {
  nav.innerHTML = pages
    .map(page => `
      <a href="#" data-page="${page.id}" class="${page.id === currentPage ? "active" : ""}">
        ${page.label}
      </a>
    `)
    .join("");

  nav.querySelectorAll("a[data-page]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      loadPage(link.dataset.page);
    });
  });
}

function setPageParams() {
  const url = new URL(window.location.href);
  url.searchParams.set("page", currentPage);
  url.searchParams.set("source", currentSource);
  window.history.replaceState({}, "", url);
}

async function loadPage(pageId) {
  const page = pages.find(item => item.id === pageId) || pages[0];
  const response = await fetch(page.html);
  if (!response.ok) {
    throw new Error(`${page.html} 요청 실패 (${response.status})`);
  }
  const html = await response.text();

  currentPage = page.id;
  app.innerHTML = html;
  renderNav();
  setPageParams();

  const existingScript = document.querySelector("script[data-page-script]");
  if (existingScript) {
    existingScript.remove();
  }

  const script = document.createElement("script");
  script.src = page.script;
  script.dataset.source = currentSource;
  if (page.watchlist) {
    script.dataset.watchlist = page.watchlist;
  }
  script.dataset.pageScript = "true";
  document.body.appendChild(script);
}

function selectSource(sourceId) {
  if (!sources.some(source => source.id === sourceId) || sourceId === currentSource) {
    return;
  }
  currentSource = sourceId;
  renderSourceSwitch();
  loadPage(currentPage);
}

sourceSelect.addEventListener("change", () => selectSource(sourceSelect.value));

async function discoverWatchlistPages() {
  try {
    const response = await fetch("./data/watchlists.json");
    if (!response.ok) {
      return;
    }

    const files = await response.json();
    files.forEach(file => {
      const match = file.match(/^watchlist(\d+)$/);
      if (!match) {
        return;
      }

      const suffix = match[1];
      pages.push({
        id: `watchlist-${suffix}`,
        label: `관심 ETF ${suffix}`,
        html: "html/watchlist-json.html",
        script: "js/watchlist-json.js",
        watchlist: `./data/${file}.txt`
      });
    });
  } catch (error) {
    console.error("watchlist 목록 확인 실패", error);
  }
}

async function initialize() {
  const params = new URLSearchParams(window.location.search);
  const requestedPage = params.get("page");
  const legacySource = ["funetf", "naver"].includes(requestedPage)
    ? requestedPage
    : requestedPage === "etf2"
      ? "funetf"
      : null;

  currentSource = sources.some(source => source.id === params.get("source"))
    ? params.get("source")
    : legacySource || "funetf";
  currentPage = legacySource
    ? "all"
    : requestedPage || "all";

  await discoverWatchlistPages();
  if (!pages.some(page => page.id === currentPage)) {
    currentPage = "all";
  }

  renderSourceSwitch();
  await loadPage(currentPage);
}

initialize();
