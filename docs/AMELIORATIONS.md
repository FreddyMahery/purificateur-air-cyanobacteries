# Pistes d'amélioration

Le prototype de 2023 démontre la chaîne complète capteur → serveur → tableau de bord. Pour en faire un kit fiable et mesurable :

## Mesure
- Ajouter un **capteur de CO₂ véritable** (NDIR ou photo-acoustique, par exemple SCD41) comme référence, et garder le MQ135 comme indice de gaz.
- Intégrer une **sonde de pH** étalonnée (solutions tampons pH 4, 7, 10) et un capteur de **température de l'eau** (DS18B20).
- Calibrer le MQ135 (préchauffage, mesure de `RZERO` à l'air propre).

## Firmware
- Supprimer les `delay()` : boucle non bloquante avec `millis()`.
- Trame JSON horodatée, contrôle des lectures ratées.
- Régulation par seuils (ventilateurs, éclairage) au lieu d'un cycle fixe.
- Ventilateurs commandés par MOSFET avec diode de roue libre.

## Serveur et tableau de bord
- Historique des mesures (SQLite) et courbes.
- Alertes quand une grandeur sort de sa plage.
- Détection d'anomalies sur les séries temporelles (dérive de pH, ventilateur arrêté).

## Validation
- Expérience en chambre scellée, **avec culture et avec témoin sans algues**, au moins trois répétitions, pour mesurer la baisse réelle du CO₂ par litre de culture.

## Culture et sécurité
- Bullage de l'air dans le liquide (meilleur échange gaz-liquide que le soufflage en surface).
- Souche de qualité alimentaire (*Spirulina platensis*), filtre fin sur la sortie d'air, notice d'entretien.
