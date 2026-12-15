#include <SPI.h>
#include <MFRC522.h>
#include <Servo.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

#define SS_PIN 10
#define RST_PIN 9

MFRC522 myRFID(SS_PIN, RST_PIN);    // Create MFRC522 instance.
LiquidCrystal_I2C lcd(0x27, 16, 2); // Create LCD instance.
Servo myServo;                      // Create Servo instance.

int servoPin = A2;
int greenPin = 8;
int redPin = 7;
int buzPin = 6;
int rooms[4] = {2, 3, 4, 5};

void handleSerialCommands(int room[])
{
  if (Serial.available() > 0)
  {
    String jsonLine = Serial.readStringUntil('\n');
    jsonLine.trim();

    for (int i = 1; i <= 4; i++)
    {
      String index = String(i);
      if (jsonLine.indexOf("\"" + index + "\"") != -1)
      {
        if (jsonLine.indexOf("true") != -1)
        {
          digitalWrite(room[i - 1], HIGH);
          Serial.println("{\"" + index + "\":true}");
        }
        else if (jsonLine.indexOf("false") != -1)
        {
          digitalWrite(room[i - 1], LOW);
          Serial.println("{\"" + index + "\":false}");
        }
      }
    }

    if (jsonLine.indexOf("\"door\"") != -1)
    {
      if (jsonLine.indexOf("\"isOpen\": true") != -1 || jsonLine.indexOf("\"isOpen\":true") != -1)
      {
        myServo.write(90);
        digitalWrite(greenPin, HIGH);
        lcd.clear();
        lcd.print("Door Open");
        Serial.println("{\"door\":{\"isOpen\":true}}");
      }
      else if (jsonLine.indexOf("\"isOpen\": false") != -1 || jsonLine.indexOf("\"isOpen\":false") != -1)
      {
        myServo.write(0);
        digitalWrite(greenPin, LOW);
        lcd.clear();
        lcd.print("Scan your card");
        Serial.println("{\"door\":{\"isOpen\":false}}");
      }
    }
  }
}

void setup()
{
  Serial.begin(9600); // Initiate a serial communication
  SPI.begin();        // Initiate  SPI bus
  myRFID.PCD_Init();  // Initiate MFRC522
  lcd.init();         // Initiate LCD
  lcd.backlight();
  lcd.setCursor(0, 0);
  myServo.attach(servoPin); // Initiate servo
  myServo.write(0);
  lcd.print("Scan your card");
  pinMode(greenPin, OUTPUT);
  pinMode(redPin, OUTPUT);
  pinMode(buzPin, OUTPUT);
  for (int i = 0; i < 4; i++)
  {
    pinMode(rooms[i], OUTPUT);
    digitalWrite(rooms[i], LOW);
  }
}

void loop()
{
  handleSerialCommands(rooms);

  // Wait for RFID cards to be scanned
  if (!myRFID.PICC_IsNewCardPresent())
    return;

  // an RFID card has been scanned but no UID
  if (!myRFID.PICC_ReadCardSerial())
    return;

  // Grab card UID
  String content = "";
  for (byte i = 0; i < myRFID.uid.size; i++)
  {
    content.concat(String(myRFID.uid.uidByte[i] < 0x10 ? " 0" : " "));
    content.concat(String(myRFID.uid.uidByte[i], HEX));
  }

  // change here the UID of the card/cards that you want to give access
  content.toUpperCase();
  if (content.substring(1) == "5B 8D D2 75")
  {
    lcd.clear();
    lcd.print("You have access");
    Serial.println("{\"door\":{\"RFIDaccess\":\"haveAccess\",\"isOpen\":false}}");
    digitalWrite(greenPin, HIGH);
    delay(1000);
    digitalWrite(buzPin, HIGH);
    delay(100);
    digitalWrite(buzPin, LOW);
    delay(50);
    digitalWrite(buzPin, HIGH);
    delay(100);
    digitalWrite(buzPin, LOW);
    delay(1000);
    digitalWrite(greenPin, LOW);
    lcd.clear();
    lcd.print("Scan your card");
  }

  else
  {
    lcd.clear();
    lcd.print("No Access !");
    Serial.println("{\"door\":{\"RFIDaccess\":\"noAccess\",\"isOpen\":false}}");
    digitalWrite(redPin, HIGH);
    digitalWrite(buzPin, HIGH);
    delay(2000);
    digitalWrite(buzPin, LOW);
    digitalWrite(redPin, LOW);
    lcd.clear();
    lcd.print("Scan your card");
  }
}