int ledPin = 2;

void setup()
{
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop()
{
  if (Serial.available() > 0)
  {
    String jsonLine = Serial.readStringUntil('\n');
    jsonLine.trim();

    if (jsonLine.indexOf("true") != -1)
    {
      digitalWrite(ledPin, HIGH);
      Serial.println("{\"status\":\"ok\",\"led\":\"ON\"}");
    }
    else if (jsonLine.indexOf("false") != -1)
    {
      digitalWrite(ledPin, LOW);
      Serial.println("{\"status\":\"ok\",\"led\":\"OFF\"}");
    }
    else
    {
      Serial.println("{\"status\":\"error\",\"message\":\"INVALID_COMMAND\"}");
    }
  }
}
