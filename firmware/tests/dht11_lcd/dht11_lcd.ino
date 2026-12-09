#include <DHT.h>
#include <LiquidCrystal.h>

// Configuration du capteur DHT11
#define DHTPIN 2  // Connectez la broche de données du DHT11 à la broche 2 de l'Arduino
#define DHTTYPE DHT11  // Type de capteur DHT que vous utilisez

// Configuration de l'écran LCD
LiquidCrystal lcd(12, 11, 5, 4, 3, 6);  // Broches RS, E, D4, D5, D6, D7

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  lcd.begin(16, 2); // Initialise l'écran LCD avec 16 colonnes et 2 lignes
  dht.begin();      // Initialise le capteur DHT11
  
  lcd.print("Temp: "); // Affiche "Temp: " sur la première ligne de l'écran LCD
  lcd.setCursor(0, 1); // Déplace le curseur à la première colonne de la deuxième ligne
  lcd.print("Humidity: "); // Affiche "Humidity: " sur la deuxième ligne de l'écran LCD
}

void loop() {
  // Lecture de la température et de l'humidité à partir du capteur DHT11
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  
  // Affichage des données sur l'écran LCD
  lcd.setCursor(7, 0); // Positionne le curseur après "Temp: " sur la première ligne
  lcd.print(temperature); // Affiche la température en degrés Celsius
  
  lcd.setCursor(10, 1); // Positionne le curseur après "Humidity: " sur la deuxième ligne
  lcd.print(humidity); // Affiche l'humidité en pourcentage
  
  delay(2000); // Attendez 2 secondes avant de mettre à jour les données
}
