// Bootstrap + router: reads location.hash, picks the route, calls the view,
// sets document.title, toggles window.__shotReady, wires the page controls.
// No data and no markup strings beyond the shell: views.js owns the pages.
import { render } from "./views.js";
import { wirePage } from "./controls.js";

const state = {
  popRange: "10y",
  econRange: "10y",
  regionSort: { key: "population", dir: "desc" },
  selectedRegion: "anselm",
  compareA: "anselm",
  compareB: "northreach",
  findQuery: "",
};

function currentRoute() {
  const hash = window.location.hash || "#/";
  return hash.startsWith("#/") ? hash : "#/nope";
}

function renderPage() {
  window.__shotReady = false;
  const route = currentRoute();
  const page = render(route, state);
  document.title = page.title;
  document.getElementById("app").innerHTML = page.html;
  const links = document.querySelectorAll("nav a");
  links.forEach((link) => {
    if (link.getAttribute("href") === route) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  wirePage(route, state, renderPage);
  window.__shotReady = true;
}

window.addEventListener("hashchange", renderPage);
window.__shotReady = false;
renderPage();
