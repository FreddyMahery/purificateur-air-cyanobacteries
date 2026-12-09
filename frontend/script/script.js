// Tableau de bord du purificateur d'air (SHD 2023), version nettoyée.
// Changements par rapport à la version du concours : voir CHANGELOG.md.

// Adresse de l'API : même origine si la page est servie par le serveur Node
// (http://localhost:3000), sinon le serveur local sur le port 3000 (Live Server).
const API_URL =
  window.location.port === "3000" ? "/donnees" : "http://127.0.0.1:3000/donnees";

const temperature = document.getElementById("temperature");
const qualiteAire = document.getElementById("qualiteAire");
const bandeau = document.getElementById("bandeau");

// --- pH : VALEUR SIMULÉE -------------------------------------------------
// Le prototype n'avait pas de sonde de pH. Pendant le concours, la valeur
// affichée était tirée au hasard entre 8,1 et 9,0 (plage visée pour la culture).
// Elle reste simulée ici et elle est étiquetée comme telle sur la page.
const paragraphePh = document.getElementById("ph");
const PH_MIN = 8.1;
const PH_MAX = 9.0;
function simulerPh() {
  const valeur = Math.random() * (PH_MAX - PH_MIN) + PH_MIN;
  paragraphePh.textContent = valeur.toFixed(1);
}
simulerPh();
setInterval(simulerPh, 6000);

// --- Interface (menu, thème) : reprise du modèle de tutoriel ---------------
const body = document.body;
const sidebar = document.querySelector(".main-sidebar");
const openSidebar = document.querySelector("#openSidebar");
const closeSidebar = document.querySelector("#closeSidebar");
const toggleTheme = document.querySelector(".toggle-theme");
const light = toggleTheme.children[0];
const dark = toggleTheme.children[1];

openSidebar.addEventListener("click", () => (sidebar.style.left = "0%"));
closeSidebar.addEventListener("click", () => (sidebar.style.left = "-100%"));
toggleTheme.addEventListener("click", () =>
  body.classList.contains("dark-mode") ? lightMode() : darkMode()
);
if (window.matchMedia("(prefers-color-scheme: dark)").matches) darkMode();

function darkMode() {
  body.classList.add("dark-mode");
  light.classList.remove("active");
  dark.classList.add("active");
}
function lightMode() {
  body.classList.remove("dark-mode");
  dark.classList.remove("active");
  light.classList.add("active");
}

// --- Jauges : chaque grandeur a sa propre échelle -------------------------
// (avant : le texte affiché était pris comme un pourcentage, ce qui débordait
// pour le MQ135 qui renvoie plusieurs centaines de ppm)
const ECHELLES = [
  { id: "circle1", source: temperature, max: 50 },   // °C
  { id: "circle2", source: qualiteAire, max: 1000 }, // ppm équivalent
  { id: "circle3", source: paragraphePh, max: 14 },  // pH
];
function majJauges() {
  ECHELLES.forEach(({ id, source, max }) => {
    const val = parseFloat(source.textContent);
    const circle = document.getElementById(id);
    const circ = Math.PI * 2 * circle.getAttribute("r");
    const pct = Number.isFinite(val) ? Math.min(Math.max(val / max, 0), 1) : 0;
    circle.style.strokeDashoffset = circ * (1 - pct);
  });
}

function afficherBandeau(texte) {
  bandeau.textContent = texte;
  bandeau.style.display = texte ? "block" : "none";
}

// --- Lecture de l'API -----------------------------------------------------
function lireDonnees() {
  $.ajax({ url: API_URL, method: "GET", dataType: "json", timeout: 2000 })
    .done((data) => {
      temperature.textContent = data.temperature == null ? "--" : String(data.temperature);
      qualiteAire.textContent = data.qualiteAire == null ? "--" : String(data.qualiteAire);
      afficherBandeau(
        data.mode === "demo"
          ? "Mode démonstration : température et indice de qualité d'air simulés (prototype démonté)."
          : ""
      );
      majJauges();
    })
    .fail(() => {
      afficherBandeau("Serveur injoignable : lancer « npm start » dans le dossier backend.");
      majJauges();
    });
}
lireDonnees();
setInterval(lireDonnees, 2000);
