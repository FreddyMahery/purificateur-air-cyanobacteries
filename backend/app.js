// Serveur du purificateur d'air (SHD 2023), version nettoyée.
// Lit les trames série de l'Arduino ("A<température>" et "B<ppm>")
// et les expose en JSON sur GET /donnees. Sert aussi le tableau de bord.
//
// Deux modes (variable d'environnement MODE) :
//   - "serie" (par défaut) : lecture de l'Arduino sur SERIAL_PATH
//   - "demo"               : valeurs SIMULÉES, pour montrer le tableau de bord
//                            sans le prototype (démonté). L'API le signale.

const path = require("path");
const express = require("express");
const cors = require("cors");

const MODE = (process.env.MODE || "serie").toLowerCase();
const SERIAL_PATH = process.env.SERIAL_PATH || "COM6"; // Linux : /dev/ttyACM0 ou /dev/ttyUSB0
const BAUD = Number(process.env.BAUD || 9600);
const PORT = Number(process.env.PORT || 3000);

let donnees = {
  temperature: null,
  qualiteAire: null,
  mode: MODE === "demo" ? "demo" : "serie",
  misAJour: null,
};

if (MODE === "demo") {
  // Marche aléatoire autour de valeurs plausibles pour une pièce.
  let t = 26.0;
  let q = 420;
  setInterval(() => {
    t = Math.min(Math.max(t + (Math.random() - 0.5) * 0.4, 22), 32);
    q = Math.min(Math.max(q + (Math.random() - 0.5) * 20, 350), 700);
    donnees.temperature = Number(t.toFixed(1));
    donnees.qualiteAire = Number(q.toFixed(1));
    donnees.misAJour = new Date().toISOString();
  }, 2000);
  console.log("MODE DÉMO : données simulées, aucun Arduino n'est lu.");
} else {
  // Chargé seulement en mode série : le mode démo n'a pas besoin du matériel.
  const { SerialPort } = require("serialport");
  const { ReadlineParser } = require("@serialport/parser-readline");

  const port = new SerialPort({ path: SERIAL_PATH, baudRate: BAUD }, (err) => {
    if (err) {
      console.error(`Impossible d'ouvrir ${SERIAL_PATH} : ${err.message}`);
      console.error("Vérifier SERIAL_PATH, ou lancer le mode démo : npm run demo");
    }
  });
  const parser = port.pipe(new ReadlineParser({ delimiter: "\r\n" }));

  parser.on("data", (line) => {
    const valeur = parseFloat(line.slice(1));
    if (!Number.isFinite(valeur)) return; // ex. "Anan" si le DHT11 échoue
    if (line.charAt(0) === "A") donnees.temperature = valeur;
    else if (line.charAt(0) === "B") donnees.qualiteAire = valeur;
    else return;
    donnees.misAJour = new Date().toISOString();
  });
}

const app = express();
app.use(cors());
app.use(express.json());

app.get("/donnees", (req, res) => {
  res.json(donnees);
});

// Tableau de bord servi par le même serveur : http://localhost:3000
app.use(express.static(path.join(__dirname, "..", "frontend")));

const serveur = app.listen(PORT, () => {
  console.log(`Serveur en cours d'exécution : http://localhost:${PORT}`);
});
serveur.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Le port ${PORT} est déjà utilisé : fermer l'autre serveur ou choisir un autre PORT.`);
    process.exit(1);
  }
  throw err;
});
