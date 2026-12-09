#include <MQ135.h>
#include <DHT.h>

#define PIN_MQ135 A2 // MQ135 Analog Input Pin
#define DHTPIN 2 // DHT Digital Input Pin
#define DHTTYPE DHT11 // DHT11 or DHT22, depends on your sensor

MQ135 mq135_sensor(PIN_MQ135);
DHT dht(DHTPIN, DHTTYPE);

float temperature, humidity; // Temp and Humid floats, will be measured by the DHT
int ledpin1 = 13;
int ledpin2 = 12;

void setup() {
  
  Serial.begin(9600);
  pinMode(ledpin1, OUTPUT);
  pinMode(ledpin2, OUTPUT);


  dht.begin();
}

void loop() {
  //transformation encodage de temperature
   float temperature = dht.readTemperature();
   // Convertir la température en une chaîne de caractères (string)
  String temperatureString = String(temperature);
  // Ajouter la lettre "A" au début de la chaîne
  temperatureString = "A" + temperatureString;
  // Maintenant, 'temperatureString' contient la température sous forme de chaîne avec "A" ajouté au début
  Serial.println(temperatureString); // Afficher la température sous forme de chaîne
 
   float ppm = mq135_sensor.getCorrectedPPM(temperature, dht.readHumidity());
   String ppmString = String(ppm);
   ppmString = "B" + ppmString;
   Serial.println(ppmString);
   delay(200);

  digitalWrite(ledpin1, HIGH);
  delay(7000);
  Serial.println(temperatureString);
  Serial.println(ppmString);
  digitalWrite(ledpin1, LOW);
  delay(2000);
  Serial.println(temperatureString);
  Serial.println(ppmString);
  
  digitalWrite(ledpin2, HIGH);
  delay(7000);
  Serial.println(temperatureString);
  Serial.println(ppmString);
  digitalWrite(ledpin2, LOW);
  delay(2000);
}
