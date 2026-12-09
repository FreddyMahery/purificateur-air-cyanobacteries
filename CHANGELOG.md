# Historique des modifications

## 1.1.1 · Décembre 2026 · Revue avant publication

- Licence MIT (`LICENSE`).
- Dépendances mises à jour (`npm audit fix`, Express 4.22) : 0 vulnérabilité connue.
- `package.json` : champs `engines` (Node.js 18 ou plus) et `license`.
- Serveur : message clair si le port HTTP est déjà utilisé.
- Tableau de bord : icône d'onglet (supprime une erreur 404), plage de température alignée sur le README (25 à 35 °C).
- README : schémas Mermaid (architecture, flux de données, cycle du firmware), câblage, description de l'API, structure du dépôt, badges ; commande Windows (cmd) corrigée.

## 1.1.0 · Novembre 2026 · Nettoyage pour publication

**Firmware** : inchangé (version du concours). Un avertissement a été ajouté en tête de `firmware/tests/mq135_brut/mq135_brut.ino`, dont la conversion en ppm est incorrecte.

**Serveur (`backend/app.js`)**
- Port série configurable (`SERIAL_PATH`, `BAUD`, `PORT`) au lieu de `COM6` écrit dans le code.
- Message clair si le port série ne s'ouvre pas, sans arrêt du serveur.
- Trames invalides ignorées (par exemple `Anan` quand le DHT11 échoue), au lieu d'afficher `NaN`.
- Horodatage de la dernière mesure (`misAJour`).
- **Mode démo** (`npm run demo`) : valeurs simulées, signalées par `"mode": "demo"`, pour montrer l'interface sans le prototype.
- Le serveur sert aussi le tableau de bord (une seule commande, http://localhost:3000).

**Tableau de bord (`frontend/`)**
- pH étiqueté **« simulé »** sur la page (la sonde n'a pas été intégrée).
- Le MQ135 est présenté comme un indice (« ppm équivalent, non spécifique au CO₂ »).
- Chaque jauge a sa propre échelle (avant, la valeur du MQ135 faisait déborder la jauge).
- Bandeau « mode démonstration » et bandeau « serveur injoignable ».
- Interrogation toutes les 2 s au lieu de 500 ms ; page en français (`lang="fr"`), titre corrigé.

## 1.0.0 · Septembre 2023 · Science Hack Day Antananarivo, 9e édition

Version présentée au concours (2e prix).
