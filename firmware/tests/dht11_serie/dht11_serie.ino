#include <DHT.h>

// Configuration du capteur DHT11
#define DHTPIN 2      // Connectez la broche de données du DHT11 à la broche 2 de l'Arduino
#define DHTTYPE DHT11 // Type de capteur DHT que vous utilisez (DHT11, DHT21, ou DHT22)

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(9600); // Initialise le moniteur série à une vitesse de 9600 bauds
  dht.begin();        // Initialise le capteur DHT11
}

void loop() {
  // Lecture de la température et de l'humidité à partir du capteur DHT11
  float temperature = dht.readTemperature(); // Lecture de la température en degrés Celsius
  float humidity = dht.readHumidity();       // Lecture de l'humidité en pourcentage

  // Vérification si la lecture du capteur a réussi
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("Échec de la lecture du capteur DHT !");
  } else {
    // Affichage des données sur le moniteur série
    Serial.print("Température : ");
    Serial.print(temperature);
    Serial.println(" °C");
    Serial.print("Humidité : ");
    Serial.print(humidity);
    Serial.println(" %");
  }

  delay(2000); // Attendez 2 secondes avant de lire à nouveau le capteur
}
