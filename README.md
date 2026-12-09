# Purificateur d'air naturel à cyanobactéries

![Arduino](https://img.shields.io/badge/Arduino-UNO-00979D?logo=arduino&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?logo=node.js&logoColor=white) ![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white) ![Licence MIT](https://img.shields.io/badge/licence-MIT-blue)

**2e prix du Science Hack Day Antananarivo 2023 (9e édition, 8 au 10 septembre 2023).**

Prototype réalisé en 48 heures par une équipe de quatre : une culture de cyanobactéries (algues bleu-vert) traversée par un flux d'air, instrumentée par un Arduino, avec un serveur Node.js et un tableau de bord web en temps réel.

![L'équipe recevant le 2e prix au Science Hack Day 2023](docs/images/shd2023_2e_prix.jpg)

*Remise du 2e prix. Photo : [Science Hack Day Antananarivo](http://antananarivo.sciencehackday.org/shd-les-projets-et-des-photos/).*

---

## Le projet en bref

| | |
|---|---|
| **Problème** | La pollution de l'air (gaz d'échappement, déchets, gaz à effet de serre) nuit à la santé respiratoire. |
| **Idée** | Utiliser la photosynthèse de cyanobactéries pour absorber du CO₂ et rejeter de l'air enrichi en O₂, en maintenant la culture dans ses conditions optimales. |
| **Réalisation** | Maquette avec culture d'algues, deux ventilateurs (aspiration et rejet), capteurs de température, d'humidité et de gaz, Arduino UNO, serveur Node.js, tableau de bord web. |
| **Résultat** | Prototype fonctionnel présenté au jury : **2e prix** ([palmarès officiel](http://antananarivo.sciencehackday.org/shd-les-projets-et-des-photos/)). |

### Principe en trois étapes

1. **Aspiration** : un premier ventilateur fait entrer l'air ambiant dans le système.
2. **Photosynthèse** : les cyanobactéries absorbent le CO₂ de l'air.
3. **Rejet** : un second ventilateur rejette l'air traité.

Le microcontrôleur pilote les ventilateurs et surveille l'environnement de la culture (température, qualité de l'air) pour rester proche des conditions favorables à la photosynthèse (25 à 35 °C, milieu alcalin de pH 8 à 9).

## Le prototype

| Maquette | Démonstration avec le tableau de bord |
|---|---|
| ![Maquette du purificateur : culture d'algues dans une structure en bois](docs/images/prototype.jpg) | ![Prototype branché à l'ordinateur pendant le concours](docs/images/prototype_demo.jpg) |

*Le prototype a été démonté après le concours. Le code, la présentation et les photos ont été conservés.*

## Architecture

```mermaid
flowchart LR
    subgraph Capteurs
        DHT["DHT11<br/>température, humidité<br/>(broche D2)"]
        MQ["MQ135<br/>indice de gaz<br/>(broche A2)"]
    end
    subgraph Arduino["Arduino UNO (firmware)"]
        FW["airetempsqualite.ino"]
    end
    subgraph Actionneurs
        V1["Ventilateur 1<br/>aspiration (D13)"]
        V2["Ventilateur 2<br/>rejet (D12)"]
    end
    subgraph Serveur["Serveur Node.js (Express, port 3000)"]
        SP["serialport +<br/>ReadlineParser"]
        API["GET /donnees<br/>(JSON)"]
        STAT["fichiers statiques<br/>frontend/"]
    end
    subgraph Navigateur["Tableau de bord web"]
        UI["HTML, CSS, jQuery<br/>jauges temps réel"]
    end

    DHT --> FW
    MQ --> FW
    FW --> V1
    FW --> V2
    FW -- "USB série 9600 bauds<br/>A&lt;temp&gt; / B&lt;ppm&gt;" --> SP
    SP --> API
    API -- "HTTP, toutes les 2 s" --> UI
    STAT --> UI
```

| Couche | Rôle | Fichiers |
|---|---|---|
| Firmware | Lit les capteurs, envoie `A<température>` et `B<ppm>` sur le port série, cycle les ventilateurs | `firmware/airetempsqualite/` |
| Tests du firmware | Tests de chaque capteur avant l'assemblage (DHT11 avec écran LCD, DHT11 seul, MQ135) | `firmware/tests/` |
| Serveur | Lit le port série, expose `GET /donnees`, sert le tableau de bord | `backend/app.js` |
| Tableau de bord | Affiche température, indice de qualité de l'air et pH en jauges | `frontend/` |

### Flux de données

```mermaid
sequenceDiagram
    participant C as Capteurs
    participant A as Arduino
    participant S as Serveur Node.js
    participant N as Navigateur
    loop cycle d'environ 18 s
        A->>C: lecture DHT11 et MQ135
        A->>S: ligne A25.30 puis ligne B412.57
        Note over S: décode la lettre, ignore les valeurs invalides (nan),<br/>garde la dernière valeur et l'heure de mise à jour
    end
    loop toutes les 2 s
        N->>S: GET /donnees
        S-->>N: JSON (temperature, qualiteAire, mode, misAJour)
        Note over N: met à jour les jauges,<br/>bandeau si mode démo ou serveur injoignable
    end
```

**Trame série :** une ligne par grandeur, préfixée par une lettre (`A25.30` pour 25,30 °C ; `B412.57` pour 412,57 ppm), terminée par `\r\n`. Le serveur garde la dernière valeur de chaque grandeur.

### Cycle du firmware

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Mesure
    Mesure: Mesure et envoi (0,2 s)
    V1: Ventilateur 1 en marche (7 s)
    P1: Pause (2 s)
    V2: Ventilateur 2 en marche (7 s)
    P2: Pause (2 s)
    Mesure --> V1
    V1 --> P1
    P1 --> V2
    V2 --> P2
    P2 --> Mesure
```

Les dernières valeurs sont renvoyées sur le port série à chaque changement d'état ; les capteurs ne sont relus qu'au début du cycle.

### Câblage

| Composant | Broche Arduino | Remarque |
|---|---|---|
| DHT11 (données) | D2 | alimentation 5 V |
| MQ135 (sortie analogique) | A2 | préchauffage de quelques minutes conseillé |
| Ventilateur 1 (aspiration) | D13 | commandé par un relais |
| Ventilateur 2 (rejet) | D12 | commandé par un relais |

### API

`GET /donnees` renvoie la dernière mesure :

| Champ | Type | Description |
|---|---|---|
| `temperature` | nombre ou `null` | température en °C (DHT11) |
| `qualiteAire` | nombre ou `null` | indice MQ135, en ppm équivalent |
| `mode` | `"serie"` ou `"demo"` | origine des données |
| `misAJour` | date ISO ou `null` | heure de la dernière mesure valide |

### Structure du dépôt

```
purificateur-air-cyanobacteries/
├── backend/            serveur Node.js (app.js, package.json, .env.example)
├── docs/               photos et pistes d'amélioration
├── firmware/
│   ├── airetempsqualite/   firmware final du concours
│   └── tests/              tests de chaque capteur
├── frontend/           tableau de bord (index.html, script/, style/)
├── CHANGELOG.md
├── LICENSE
└── README.md
```

## Installation

### Voir le tableau de bord sans le prototype (mode démo)

Il faut [Node.js](https://nodejs.org/) 18 ou plus récent.

```bash
cd backend
npm install
npm run demo
```

Puis ouvrir **http://localhost:3000**. Le mode démo génère des valeurs **simulées** et l'affiche dans un bandeau.

![Tableau de bord en mode démonstration](docs/images/tableau_de_bord_demo.png)

### Avec le prototype (mode série)

1. **Arduino :** installer les bibliothèques *DHT sensor library* (Adafruit) et *MQ135* ([NuclearPhoenixx/MQ135](https://github.com/NuclearPhoenixx/MQ135)), puis téléverser `firmware/airetempsqualite/airetempsqualite.ino` sur l'Arduino UNO.
2. **Câblage :** DHT11 sur la broche numérique 2, MQ135 sur l'entrée analogique A2, ventilateurs commandés par les broches 12 et 13.
3. **Serveur :** indiquer le port série de l'Arduino (visible dans l'IDE Arduino), puis lancer le serveur :

| Système | Commande |
|---|---|
| Windows (PowerShell) | `$env:SERIAL_PATH="COM6"; npm start` |
| Windows (cmd) | `set "SERIAL_PATH=COM6" && npm start` |
| Linux | `SERIAL_PATH=/dev/ttyACM0 npm start` |

4. Ouvrir **http://localhost:3000**.

Variables disponibles : `MODE` (`serie` ou `demo`), `SERIAL_PATH` (par défaut `COM6`), `BAUD` (9600), `PORT` (3000). Elles se passent par l'environnement, comme ci-dessus ; `backend/.env.example` en donne la liste avec leurs valeurs par défaut (le fichier n'est pas chargé automatiquement).

## Limites connues

Je les indique pour que le projet soit lu à sa juste valeur :

- **Le pH affiché est simulé.** La sonde de pH n'a pas pu être intégrée pendant le concours : la valeur est tirée au hasard entre 8,1 et 9,0 et elle est étiquetée « simulé » sur la page.
- **Le MQ135 n'est pas un capteur de CO₂.** Il réagit à plusieurs gaz et donne un « ppm équivalent ». Il n'a pas été calibré : c'est un **indice** de qualité de l'air, pas une mesure de la capture de CO₂ par les algues.
- **Aucune mesure d'efficacité n'a été faite.** À l'échelle d'une maquette, l'effet de la culture sur l'air d'une pièce est faible ; le prouver demande un capteur de CO₂ de référence et une expérience avec témoin.
- **Le firmware utilise `delay()`.** Les capteurs ne sont lus qu'une fois par cycle de ventilation d'environ 18 s.

Les pistes d'amélioration sont dans [docs/AMELIORATIONS.md](docs/AMELIORATIONS.md).

## Ce que j'ai appris

- Intégrer une chaîne complète **capteur → microcontrôleur → serveur → interface web** en temps limité.
- Concevoir un **protocole série** simple et le décoder côté serveur.
- Tester chaque composant séparément avant l'assemblage.
- Les limites des capteurs à bas coût (MQ135, DHT11) et l'importance de la calibration.
- Défendre un projet devant un jury.

## Équipe

Projet du **groupe 06** du Science Hack Day Antananarivo 2023 :

| Membre | Rôle |
|---|---|
| **MAHERY NOMENA Freddy** | Maquette du prototype, électronique et code Arduino, serveur Node.js, tableau de bord web |
| RALAIARIMANANA Tahiana Mirantsoa | Co-porteur du projet ; présentation devant le jury |
| RAKOTOSALAMA Nambinintsoa N. Mathieu | Co-porteur du projet ; présentation devant le jury |
| RANDRIAMORASATA Nomena Lalaina Ignace | Co-porteur du projet ; présentation devant le jury |

L'équipe a présenté le projet ensemble. La présentation PowerPoint a été conçue par un membre de l'équipe.

<!-- À COMPLÉTER : préciser qui a conçu la présentation PowerPoint et le rôle exact de chacun.
     Portraits : ajouter un tableau photo + nom seulement avec l'accord de chaque membre. -->

## Crédits

- **Interface du tableau de bord** adaptée du tutoriel vidéo *« Tutoriel JavaScript – Tableau de bord d'administration responsive (Admin Dashboard with HTML CSS JS) »* (auteur à préciser).
- **Bibliothèque MQ135** et exemple `firmware/tests/mq135_dht11_bibliotheque/` : [NuclearPhoenixx/MQ135](https://github.com/NuclearPhoenixx/MQ135).
- **Bibliothèque DHT** : Adafruit. **jQuery** 3.7.0 : OpenJS Foundation.
- **Photo de la remise des prix** : Science Hack Day Antananarivo.
- Événement organisé au **CIDST** (Centre d'Information et de Documentation Scientifique et Technique), Antananarivo.

## Licence

Code distribué sous licence [MIT](LICENSE). Les photos de `docs/images/` restent la propriété de leurs auteurs (la photo de la remise des prix appartient au Science Hack Day Antananarivo).

## Historique des modifications

Voir [CHANGELOG.md](CHANGELOG.md). Le code du firmware est celui du concours, inchangé ; le serveur et le tableau de bord ont été nettoyés en novembre 2026.
