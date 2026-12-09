// ATTENTION : fichier conservé pour l'historique du projet (test du 9 septembre 2023).
// La conversion analogToPPM() est incorrecte : elle applique une courbe log
// directement à la valeur brute 0-1023 et donne un résultat sans sens physique.
// Le firmware final utilise la bibliothèque MQ135 (voir firmware/airetempsqualite).

// Déclaration des broches
#define ANALOG_PIN A0 // Broche analogique à laquelle le capteur MQ-135 est connecté

void setup() {
  Serial.begin(9600); // Initialise le moniteur série à une vitesse de 9600 bauds
}

void loop() {
  // Lecture de la valeur analogique à partir du capteur MQ-135
  int sensorValue = analogRead(ANALOG_PIN);
  
  // Conversion de la valeur analogique en concentration de gaz
  float ppm = analogToPPM(sensorValue);
  
  // Affichage de la concentration de gaz sur le moniteur série
  Serial.print("Concentration de gaz (PPM) : ");
  Serial.println(ppm);
  
  delay(2000); // Attendez 2 secondes avant de lire à nouveau le capteur
}

// Fonction pour convertir la valeur analogique en PPM (Parts Per Million)
float analogToPPM(int analogValue) {
  // Vous devrez ajuster ces valeurs en fonction de votre capteur MQ-135
  float slope = -0.4; // Pente de la courbe de calibration
  float intercept = 2.5; // Intercept de la courbe de calibration
  
  // Conversion de la valeur analogique en concentration de gaz en utilisant la formule de la courbe de calibration
  float ppm = pow(10, (analogValue - intercept) / slope);
  
  return ppm;
}
