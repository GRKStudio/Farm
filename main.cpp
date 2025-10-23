

#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <stdarg.h>
#include <Preferences.h> 
#include <WiFiClientSecure.h>
#include <time.h>
#include <HTTPClient.h>
//сохранение
Preferences prefs;         
const char* NVS_NS = "farm"; 
unsigned long nextHourlyShowMs = 0; // NEW

// ===== WIFI =====
const char* ssid     = "qwert";
const char* password = "12345678";

// ===== MQTT =====
const char* MQTT_HOST = "m7.wqtt.ru";
const uint16_t MQTT_PORT = 20877;
const char* MQTT_USER = "u_26BACK";
const char* MQTT_PASS = "cUBaMYlK";
const char* TOPIC_CMDS   = "farm/6825DD48FF88/cmd";
const char* TOPIC_STATUS = "farm/6825DD48FF88/status";

static const char MQTT_ROOT_CA[] PROGMEM = R"EOF(
-----BEGIN CERTIFICATE-----
MIIFazCCA1OgAwIBAgIRAIIQz7DSQONZRGPgu2OCiwAwDQYJKoZIhvcNAQELBQAw
TzELMAkGA1UEBhMCVVMxKTAnBgNVBAoTIEludGVybmV0IFNlY3VyaXR5IFJlc2Vh
cmNoIEdyb3VwMRUwEwYDVQQDEwxJU1JHIFJvb3QgWDEwHhcNMTUwNjA0MTEwNDM4
WhcNMzUwNjA0MTEwNDM4WjBPMQswCQYDVQQGEwJVUzEpMCcGA1UEChMgSW50ZXJu
ZXQgU2VjdXJpdHkgUmVzZWFyY2ggR3JvdXAxFTATBgNVBAMTDElTUkcgUm9vdCBY
MTCCAiIwDQYJKoZIhvcNAQEBBQADggIPADCCAgoCggIBAK3oJHP0FDfzm54rVygc
h77ct984kIxuPOZXoHj3dcKi/vVqbvYATyjb3miGbESTtrFj/RQSa78f0uoxmyF+
0TM8ukj13Xnfs7j/EvEhmkvBioZxaUpmZmyPfjxwv60pIgbz5MDmgK7iS4+3mX6U
A5/TR5d8mUgjU+g4rk8Kb4Mu0UlXjIB0ttov0DiNewNwIRt18jA8+o+u3dpjq+sW
T8KOEUt+zwvo/7V3LvSye0rgTBIlDHCNAymg4VMk7BPZ7hm/ELNKjD+Jo2FR3qyH
B5T0Y3HsLuJvW5iB4YlcNHlsdu87kGJ55tukmi8mxdAQ4Q7e2RCOFvu396j3x+UC
B5iPNgiV5+I3lg02dZ77DnKxHZu8A/lJBdiB3QW0KtZB6awBdpUKD9jf1b0SHzUv
KBds0pjBqAlkd25HN7rOrFleaJ1/ctaJxQZBKT5ZPt0m9STJEadao0xAH0ahmbWn
OlFuhjuefXKnEgV4We0+UXgVCwOPjdAvBbI+e0ocS3MFEvzG6uBQE3xDk3SzynTn
jh8BCNAw1FtxNrQHusEwMFxIt4I7mKZ9YIqioymCzLq9gwQbooMDQaHWBfEbwrbw
qHyGO0aoSCqI3Haadr8faqU9GY/rOPNk3sgrDQoo//fb4hVC1CLQJ13hef4Y53CI
rU7m2Ys6xt0nUW7/vGT1M0NPAgMBAAGjQjBAMA4GA1UdDwEB/wQEAwIBBjAPBgNV
HRMBAf8EBTADAQH/MB0GA1UdDgQWBBR5tFnme7bl5AFzgAiIyBpY9umbbjANBgkq
hkiG9w0BAQsFAAOCAgEAVR9YqbyyqFDQDLHYGmkgJykIrGF1XIpu+ILlaS/V9lZL
ubhzEFnTIZd+50xx+7LSYK05qAvqFyFWhfFQDlnrzuBZ6brJFe+GnY+EgPbk6ZGQ
3BebYhtF8GaV0nxvwuo77x/Py9auJ/GpsMiu/X1+mvoiBOv/2X/qkSsisRcOj/KK
NFtY2PwByVS5uCbMiogziUwthDyC3+6WVwW6LLv3xLfHTjuCvjHIInNzktHCgKQ5
ORAzI4JMPJ+GslWYHb4phowim57iaztXOoJwTdwJx4nLCgdNbOhdjsnvzqvHu7Ur
TkXWStAmzOVyyghqpZXjFaH3pO3JLF+l+/+sKAIuvtd7u+Nxe5AW0wdeRlN8NwdC
jNPElpzVmbUq4JUagEiuTDkHzsxHpFKVK7q4+63SM1N95R1NbdWhscdCb+ZAJzVc
oyi3B43njTOQ5yOf+1CceWxG1bQVs5ZufpsMljq4Ui0/1lvh+wjChP4kqKOJ2qxq
4RgqsahDYVvTH9w7jXbyLeiNdd8XM2w9U/t7y0Ff/9yi0GE44Za4rF2LN9d11TPA
mRGunUHBcnWEvgJBQl9nJEiU0Zsnvgc/ubhPgXRR4Xq37Z0j4r7g1SgEEzwxA57d
emyPxgcYxn/eR44/KJ4EBs+lVDR3veyJm+kXQ99b21/+jh5Xos1AnX5iItreGCc=
-----END CERTIFICATE-----"
)EOF";

const char* API_BASE = "https://farm-a.ru";       // напр. https://farm-a.ru
const char* API_PATH = "/api/mqtt-ingest?token=queriembtr";
const char* DEVICE_ID = "6825DD48FF88";                 // тот же, что на сайте/в БД
const char* VERCEL_BYPASS = "12345678901234567890123456789012";
// ====================

uint64_t epochMillis() {
  struct timeval tv; gettimeofday(&tv, nullptr);
  return (uint64_t)tv.tv_sec * 1000ULL + (uint64_t)(tv.tv_usec/1000ULL);
}

static const char* MQTT_ALPN[] = {"mqtt", nullptr};
static const time_t MQTT_VALID_EPOCH = 1609459200;

template <typename Client>
auto setAlpnIfSupported(Client& client, const char** protos) -> decltype((client.setAlpnProtocols(protos), (void)0)) {
  client.setAlpnProtocols(protos);
}

inline void setAlpnIfSupported(...) {}

WiFiClientSecure wifiClient;
PubSubClient mqttClient(wifiClient);

// ===== Пины датчиков влажности (ADC) =====
#define SOIL_PINS_COUNT 6
const uint8_t SOIL_PINS[SOIL_PINS_COUNT] = {
  32, 33, 34, 35, 36, 39   // 36(VP), 39(VN) — только вход
};

// ===== Реле полива по зонам =====
const uint8_t RELAY_ZONE_PINS[SOIL_PINS_COUNT] = {
  26, 25, 23, 22, 21, 19
};

// ===== Прочие реле =====
const uint8_t RELAY_PUMP_PIN   = 18; // помпа
const uint8_t RELAY_LIGHT_PIN  = 17; // свет
const uint8_t RELAY_FILL_PIN   = 16; // долив воды

// ===== Датчики уровней воды (цифровые входы) =====
// Принято согласно первому описанию:
#define WATER_MIN_PIN 27   // есть уровень > минимума, если HIGH
#define WATER_MAX_PIN 14   // есть уровень > максимума, если HIGH
// Если у тебя наоборот — поменяй эти define местами.

// ===== Параметры реле/датчиков =====
static const bool RELAY_ACTIVE_LOW = true;  // многие модули активны по низкому уровню
static const bool SENSE_INVERT     = false; // инвертировать АЦП, если «больше влажность -> меньше число»

// ===== Пороговые значения по умолчанию =====
int minThresh[SOIL_PINS_COUNT] = {1200,1200,1200,1200,1200,1200};
int maxThresh[SOIL_PINS_COUNT] = {2000,2000,2000,2000,2000,2000};

// ===== Интервалы =====
unsigned long controlIntervalMs = 1000;

// ===== Световой цикл =====
unsigned long lightOnMs  = 60UL * 1000UL;
unsigned long lightOffMs = 30UL * 1000UL;
unsigned long lightCycleStartMs = 0;

// ===== Режимы =====
enum Mode { MODE_AUTO=0, MODE_ON, MODE_OFF };
Mode zoneMode[SOIL_PINS_COUNT] = { MODE_AUTO, MODE_AUTO, MODE_AUTO, MODE_AUTO, MODE_AUTO, MODE_AUTO };
Mode pumpMode  = MODE_AUTO;
Mode lightMode = MODE_AUTO;

// ===== Фактические состояния =====
bool zoneState[SOIL_PINS_COUNT] = {false,false,false,false,false,false};
bool pumpState  = false;
bool lightState = false;
bool fillState  = false;   // долив


// Добавь (сохраняем последние замеры для публикации):
int lastSoil[SOIL_PINS_COUNT] = {0,0,0,0,0,0};

// Период телеметрии (чтобы график обновлялся сам):
unsigned long nextTelemMs = 0;
const unsigned long telemPeriodMs = 900000; 

// ===== Логирование в MQTT/Serial =====
#ifndef BOT_CHAT_LOG
#define BOT_CHAT_LOG 1
#endif
static String _bot_buf;
static unsigned long _bot_last_pub = 0;
static const uint16_t BOT_CHUNK = 220;
static const uint16_t BOT_MIN_PERIOD_MS = 50;

void mqttPublishStatus(const char* msg) {
  mqttClient.publish(TOPIC_STATUS, msg, false);
}
static void _bot_flush(bool force=false){
  if(!BOT_CHAT_LOG || _bot_buf.length()==0) return;
  unsigned long now=millis();
  if(!force && now - _bot_last_pub < BOT_MIN_PERIOD_MS) return;
  while(_bot_buf.length()){
    String chunk=_bot_buf.substring(0,BOT_CHUNK);
    mqttPublishStatus(chunk.c_str());
    _bot_buf.remove(0,chunk.length());
    delay(3);
  }
  _bot_last_pub=now;
}
static void _bot_accum(const String& s, bool flush_now=false){
  if(!BOT_CHAT_LOG) return;
  _bot_buf += s;
  if(flush_now || _bot_buf.length()>BOT_CHUNK || s.indexOf('\n')!=-1) _bot_flush();
}
#define BOT_PRINT(x)      do{ Serial.print(x);   _bot_accum(String(x)); }while(0)
#define BOT_PRINTLN(x)    do{ Serial.println(x); _bot_accum(String(x)+"\n", true);}while(0)
static void BOT_PRINTF(const char* fmt, ...){
  char tmp[256];
  va_list a; va_start(a,fmt); vsnprintf(tmp,sizeof(tmp),fmt,a); va_end(a);
  Serial.printf("%s",tmp); _bot_accum(String(tmp), true);
}
static inline void BOT_FLUSH_NOW(){ _bot_flush(true); }

// ===== WIFI/MQTT =====
bool ensureTimeSynced(uint32_t timeoutMs = 20000) {
  time_t now = time(nullptr);
  if (now >= MQTT_VALID_EPOCH) {
    return true;
  }

  BOT_PRINT("NTP");
  configTime(0, 0, "pool.ntp.org", "time.nist.gov", "time.google.com");
  unsigned long start = millis();
  while (millis() - start < timeoutMs) {
    now = time(nullptr);
    if (now >= MQTT_VALID_EPOCH) {
      BOT_PRINTLN(" ok");
      return true;
    }
    BOT_PRINT(".");
    delay(500);
  }
  BOT_PRINTLN(" fail");
  return false;
}

void connectWiFi(){
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.persistent(false);
  WiFi.begin(ssid, password);
  BOT_PRINT("WiFi");
  while(WiFi.status()!=WL_CONNECTED){ delay(400); BOT_PRINT("."); }
  BOT_PRINTLN(""); BOT_PRINT("IP: "); BOT_PRINTLN(WiFi.localIP());
}
void mqttReconnect(){
  if(mqttClient.connected()) return;
  String cid="ESP32-"+WiFi.macAddress();
  BOT_PRINT("MQTT: ");
  bool ok = strlen(MQTT_USER) ? mqttClient.connect(cid.c_str(), MQTT_USER, MQTT_PASS)
                              : mqttClient.connect(cid.c_str());
  if(ok){
    BOT_PRINTLN("connected");
    mqttClient.subscribe(TOPIC_CMDS);
    mqttPublishStatus("ESP online");
  }else{
    BOT_PRINT("fail rc="); BOT_PRINTLN(mqttClient.state());
  }
}

// ===== Реле-хелперы =====
void writeRelay(uint8_t pin, bool on){
  if(RELAY_ACTIVE_LOW) digitalWrite(pin, on?LOW:HIGH);
  else                 digitalWrite(pin, on?HIGH:LOW);
}
void applyOutputs(){
  for(int i=0;i<SOIL_PINS_COUNT;i++) writeRelay(RELAY_ZONE_PINS[i], zoneState[i]);
  writeRelay(RELAY_PUMP_PIN,  pumpState);
  writeRelay(RELAY_LIGHT_PIN, lightState);
  writeRelay(RELAY_FILL_PIN,  fillState);
}

// ===== АЦП датчиков влажности =====
int readSoil(uint8_t pin, uint8_t samples=5){
  long acc=0;
  for(uint8_t i=0;i<samples;i++){ acc+=analogRead(pin); delay(2); }
  int v=acc/samples; if(v<0)v=0; if(v>4000)v=4000;
  if(SENSE_INVERT) v=4000-v;
  return v;
}

// ===== Свет AUTO =====
bool computeLightAuto(){
  unsigned long cyc=lightOnMs+lightOffMs; if(!cyc) return false;
  unsigned long el=(millis()-lightCycleStartMs)%cyc;
  return (el<lightOnMs);
}

// ===== Уровень воды =====
enum WaterLevel{ WATER_LOW=0, WATER_OK, WATER_HIGH };
WaterLevel getWaterLevel(){
  // подтяжки вниз, чтобы не плавали
  bool hasMin = digitalRead(WATER_MIN_PIN)==HIGH;
  bool hasMax = digitalRead(WATER_MAX_PIN)==HIGH;
  if(!hasMin && !hasMax) return WATER_LOW;
  if(hasMin && !hasMax)  return WATER_OK;
  return WATER_HIGH; // hasMin && hasMax
}

// ===== Основная логика =====
unsigned long lastControlMs=0;

void controlLoop(){
  // 1) Считать почву и решить по зонам
  int soil[SOIL_PINS_COUNT];
  for(int i=0;i<SOIL_PINS_COUNT;i++){
    soil[i]=readSoil(SOIL_PINS[i]);
    lastSoil[i] = soil[i];  
    if(zoneMode[i]==MODE_AUTO){
      if(soil[i] <= minThresh[i]) zoneState[i]=true;
      else if(soil[i] >= maxThresh[i]) zoneState[i]=false;
      // Между порогами состояние сохраняем
    }else if(zoneMode[i]==MODE_ON) zoneState[i]=true;
      else zoneState[i]=false;
  }

  // 2) Уровень воды и долив/помпа
  WaterLevel wl = getWaterLevel();
  if(wl==WATER_LOW){
    fillState = true;                    // долив включить
    // блокируем помпу при низком уровне
    bool anyZoneOn = false;
    for(int i=0;i<SOIL_PINS_COUNT;i++) if(zoneState[i]) { anyZoneOn=true; break; }
    if(pumpMode==MODE_ON) pumpState=true; // вручную можно заставить
    else if(pumpMode==MODE_OFF) pumpState=false;
    else { // AUTO
      pumpState = false; // принудительно выключена при LOW
    }
  }else if(wl==WATER_OK){
    fillState = false;                   // долив выключить
    bool anyZoneOn=false;
    for(int i=0;i<SOIL_PINS_COUNT;i++) if(zoneState[i]) { anyZoneOn=true; break; }
    if(pumpMode==MODE_ON) pumpState=true;
    else if(pumpMode==MODE_OFF) pumpState=false;
    else pumpState = anyZoneOn;          // AUTO: если хоть одна зона
  }else{ // WATER_HIGH
    fillState = false;                   // немедленно выключить долив
    bool anyZoneOn=false;
    for(int i=0;i<SOIL_PINS_COUNT;i++) if(zoneState[i]) { anyZoneOn=true; break; }
    if(pumpMode==MODE_ON) pumpState=true;
    else if(pumpMode==MODE_OFF) pumpState=false;
    else pumpState = anyZoneOn;
  }

  // 3) Свет
  if(lightMode==MODE_AUTO) lightState=computeLightAuto();
  else if(lightMode==MODE_ON) lightState=true;
  else lightState=false;

  // 4) Вывести на реле
  applyOutputs();
}

// ===== Печать статуса/хелпа =====
void publishShowCompact(){
  WaterLevel wl=getWaterLevel();
  char buf[700];

  // зоны
  String zones; zones.reserve(220);
  for(int i=0;i<SOIL_PINS_COUNT;i++){
    char z[48];
    snprintf(z,sizeof(z),"Z%d:%s(M%d..X%d) ", i+1, zoneState[i]?"ON":"OFF", minThresh[i], maxThresh[i]);
    zones += z;
  }

  // текущие показания сенсоров (S1..S6)
  char soilSeg[160];
  snprintf(soilSeg, sizeof(soilSeg),
    "S1=%d S2=%d S3=%d S4=%d S5=%d S6=%d",
    lastSoil[0], lastSoil[1], lastSoil[2], lastSoil[3], lastSoil[4], lastSoil[5]
  );

  // единая компактная строка
  snprintf(buf,sizeof(buf),
    "%s| %s | PUMP=%s | LIGHT=%s | FILL=%s | WATER=%s",
    zones.c_str(),
    soilSeg,
    pumpState?"ON":"OFF",
    lightState?"ON":"OFF",
    fillState?"ON":"OFF",
    wl==WATER_LOW?"LOW":(wl==WATER_OK?"OK":"HIGH")
  );

  mqttPublishStatus(buf);
  BOT_PRINTLN(buf);
}

bool postTelemetry(int s1, int s2, int s3, int s4, int s5, int s6) {
  uint64_t ts = epochMillis();
  // JSON: { "deviceId":"...", "points":[{"sensor":"S1","ts":..., "v":...}, ...] }
  String body = String("{\"deviceId\":\"") + DEVICE_ID + "\",\"points\":["
    "{\"sensor\":\"S1\",\"ts\":" + String(ts) + ",\"v\":" + String(s1) + "},"
    "{\"sensor\":\"S2\",\"ts\":" + String(ts) + ",\"v\":" + String(s2) + "},"
    "{\"sensor\":\"S3\",\"ts\":" + String(ts) + ",\"v\":" + String(s3) + "},"
    "{\"sensor\":\"S4\",\"ts\":" + String(ts) + ",\"v\":" + String(s4) + "},"
    "{\"sensor\":\"S5\",\"ts\":" + String(ts) + ",\"v\":" + String(s5) + "},"
    "{\"sensor\":\"S6\",\"ts\":" + String(ts) + ",\"v\":" + String(s6) + "}"
  "]}";

  WiFiClientSecure client;
  client.setTimeout(15000);
  client.setInsecure(); // ⚠️ dev-режим. Позже можно поставить корневой сертификат

  HTTPClient http;
  String url = String(API_BASE) + API_PATH;
  if (!http.begin(client, url)) return false;

  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-vercel-protection-bypass", VERCEL_BYPASS);
  http.addHeader("User-Agent", "ESP32-Telemetry/1.0");
  int code = http.POST((uint8_t*)body.c_str(), body.length());
  String resp = http.getString();
  http.end();

  Serial.printf("[INGEST] POST %s => %d %s\n", url.c_str(), code, resp.c_str());
  return code >= 200 && code < 300;
}

void printHelp(){
  const char* lines[]={
    "Команды:",
    "SHOW",
    "Z1..Z6 AUTO|ON|OFF",
    "PUMP AUTO|ON|OFF",
    "LIGHT AUTO|ON|OFF",
    "LIGHTCYCLE <on_s> <off_s>",
    "SET MIN1..MIN6 <0..4000>",
    "SET MAX1..MAX6 <0..4000>",
    "INTERVAL <ms> (>=100)"
  };
  for(auto& s:lines){ mqttPublishStatus(s); delay(8); }
}
String toUpperTrim(String s){ s.trim(); s.toUpperCase(); return s; }

// === Persist: save/load config ===  // NEW
void saveConfig(){                   // вызываем при изменении настроек
  if (!prefs.begin(NVS_NS, false)) return;
  // Пороги
  for(int i=0;i<SOIL_PINS_COUNT;i++){
    String k1 = "min"+String(i+1);
    String k2 = "max"+String(i+1);
    prefs.putInt(k1.c_str(), minThresh[i]);
    prefs.putInt(k2.c_str(), maxThresh[i]);
  }
  // Режимы зон, помпа, свет
  for(int i=0;i<SOIL_PINS_COUNT;i++){
    String km = "modeZ"+String(i+1);
    prefs.putUChar(km.c_str(), (uint8_t)zoneMode[i]);
  }
  prefs.putUChar("modePump",  (uint8_t)pumpMode);
  prefs.putUChar("modeLight", (uint8_t)lightMode);

  // Интервалы
  prefs.putULong("ctrlIntMs", controlIntervalMs);
  prefs.putULong("lightOnMs",  lightOnMs);
  prefs.putULong("lightOffMs", lightOffMs);

  prefs.end();
}

void loadConfig(){
  // 1) Пытаемся открыть RO (как раньше)
  if (!prefs.begin(NVS_NS, true)) {
    // 2) Если нет неймспейса — создаём его в RW
    if (prefs.begin(NVS_NS, false)) {
      // записываем текущие дефолты в NVS
      saveConfig();        // т.к. мы уже в RW режиме
      prefs.end();
      // 3) Открываем снова RO для чтения (по желанию)
      prefs.begin(NVS_NS, true);
    } else {
      // не смогли открыть вовсе — выходим без падения
      return;
    }
  }

  // ----- читаем сохранённые значения -----
  for(int i=0;i<SOIL_PINS_COUNT;i++){
    String k1 = "min"+String(i+1);
    String k2 = "max"+String(i+1);
    minThresh[i] = prefs.getInt(k1.c_str(), minThresh[i]);
    maxThresh[i] = prefs.getInt(k2.c_str(), maxThresh[i]);
  }
  for(int i=0;i<SOIL_PINS_COUNT;i++){
    String km = "modeZ"+String(i+1);
    zoneMode[i] = (Mode)prefs.getUChar(km.c_str(), (uint8_t)zoneMode[i]);
  }
  pumpMode  = (Mode)prefs.getUChar("modePump",  (uint8_t)pumpMode);
  lightMode = (Mode)prefs.getUChar("modeLight", (uint8_t)lightMode);

  controlIntervalMs = prefs.getULong("ctrlIntMs", controlIntervalMs);
  lightOnMs  = prefs.getULong("lightOnMs",  lightOnMs);
  lightOffMs = prefs.getULong("lightOffMs", lightOffMs);

  prefs.end();
}


void handleCommand(String line){
  line.trim(); if(line.length()==0) return;
  String u=line; u.toUpperCase();

  // tokenize (простенько)
  const int MAXT=6; String t[MAXT]; int n=0, st=0;
  for(int i=0;i<=u.length() && n<MAXT;i++){
    if(i==u.length() || u[i]==' '){ if(i>st) t[n++]=u.substring(st,i); st=i+1; }
  }
  if(n==0) return;

  if(t[0]=="HELP"){ printHelp(); return; }
  if(t[0]=="SHOW"){ controlLoop(); publishShowCompact(); return; }

  // SET MINx / MAXx
  if(t[0]=="SET" && n>=3){
    // ожидаем MIN1..MIN6/MAX1..MAX6
    int val = line.substring(line.lastIndexOf(' ')+1).toInt();
    for(int i=1;i<=6;i++){
      String mn = "MIN"+String(i);
      String mx = "MAX"+String(i);
      if(t[1]==mn){ minThresh[i-1]=constrain(val,0,4000); BOT_PRINTF("MIN%d=%d\n",i,minThresh[i-1]); saveConfig(); return; }
      if(t[1]==mx){ maxThresh[i-1]=constrain(val,0,4000); BOT_PRINTF("MAX%d=%d\n",i,maxThresh[i-1]); saveConfig(); return; }
    }
    BOT_PRINTLN("Ожидается MIN1..6 или MAX1..6"); return;
  }

  // Z1..Z6
  if((t[0].length()==2 && t[0][0]=='Z') && n>=2){
    int idx = t[0].substring(1).toInt()-1;
    if(idx<0||idx>=6){ BOT_PRINTLN("Зона вне диапазона 1..6"); return; }
    if(t[1]=="AUTO") zoneMode[idx]=MODE_AUTO;
    else if(t[1]=="ON") zoneMode[idx]=MODE_ON;
    else if(t[1]=="OFF") zoneMode[idx]=MODE_OFF;
    else { BOT_PRINTLN("Ожидается AUTO|ON|OFF"); return; }
    BOT_PRINTF("Z%d=%s\n", idx+1, zoneMode[idx]==MODE_AUTO?"AUTO":(zoneMode[idx]==MODE_ON?"ON":"OFF"));
    saveConfig();
    return;
  }

  if(t[0]=="PUMP" && n>=2){
    if(t[1]=="AUTO") pumpMode=MODE_AUTO;
    else if(t[1]=="ON") pumpMode=MODE_ON;
    else if(t[1]=="OFF") pumpMode=MODE_OFF;
    else { BOT_PRINTLN("Ожидается AUTO|ON|OFF"); return; }
    BOT_PRINTF("PUMP=%s\n", pumpMode==MODE_AUTO?"AUTO":(pumpMode==MODE_ON?"ON":"OFF"));
    saveConfig();
    return;
  }

  if(t[0]=="LIGHT" && n>=2){
    if(t[1]=="AUTO") lightMode=MODE_AUTO;
    else if(t[1]=="ON") lightMode=MODE_ON;
    else if(t[1]=="OFF") lightMode=MODE_OFF;
    else { BOT_PRINTLN("Ожидается AUTO|ON|OFF"); return; }
    BOT_PRINTF("LIGHT=%s\n", lightMode==MODE_AUTO?"AUTO":(lightMode==MODE_ON?"ON":"OFF"));
    saveConfig();
    return;
  }

  if(t[0]=="LIGHTCYCLE" && n>=3){
    // из исходной строки аккуратно вытащим 2 числа
    int sp1=line.indexOf(' ');
    int sp2=line.indexOf(' ', sp1+1);
    unsigned long onS = line.substring(sp1+1, sp2>0?sp2:line.length()).toInt();
    unsigned long offS= line.substring(sp2+1).toInt();
    if(onS==0 && offS==0){ BOT_PRINTLN("Пример: LIGHTCYCLE 60 30"); return; }
    lightOnMs=onS*1000UL; lightOffMs=offS*1000UL; lightCycleStartMs=millis();
    saveConfig();
    BOT_PRINTF("LIGHT cycle %lus/%lus\n", onS, offS); return;
  }

  if(t[0]=="INTERVAL" && n>=2){
    unsigned long ms=line.substring(line.indexOf(' ')+1).toInt();
    if(ms<100) ms=100; controlIntervalMs=ms;
    saveConfig();
    BOT_PRINTF("INTERVAL=%lu ms\n", controlIntervalMs); return;
  }

  BOT_PRINTLN("Неизвестная команда. HELP для справки.");
}

// ===== MQTT callback =====
void mqttCallback(char* topic, byte* payload, unsigned int len){
  if(strcmp(topic, TOPIC_CMDS)!=0) return;
  String line; line.reserve(len);
  for(unsigned int i=0;i<len;i++) line+=(char)payload[i];

  String u=line; u.trim(); u.toUpperCase();
  if(u=="SHOW"){ controlLoop(); publishShowCompact(); return; }
  handleCommand(line);
  mqttPublishStatus(("OK: "+line).c_str());
}





// ===== setup/loop ===== р
void setup(){
  Serial.begin(115200);
  delay(200);
  connectWiFi();
  if (!ensureTimeSynced()) {
    BOT_PRINTLN("Warning: NTP sync failed, TLS may not work");
  }
  wifiClient.setHandshakeTimeout(30);
  wifiClient.setCACert(MQTT_ROOT_CA);
  setAlpnIfSupported(wifiClient, MQTT_ALPN);
  mqttClient.setServer(MQTT_HOST, MQTT_PORT);
  mqttClient.setBufferSize(1024);
  mqttClient.setCallback(mqttCallback);
  mqttReconnect();

  // Реле
  for(int i=0;i<SOIL_PINS_COUNT;i++) pinMode(RELAY_ZONE_PINS[i], OUTPUT);
  pinMode(RELAY_PUMP_PIN,  OUTPUT);
  pinMode(RELAY_LIGHT_PIN, OUTPUT);
  pinMode(RELAY_FILL_PIN,  OUTPUT);

  // АЦП входы
  for(int i=0;i<SOIL_PINS_COUNT;i++) pinMode(SOIL_PINS[i], INPUT);

  // Датчики уровня — с подтяжкой вниз, чтобы не плавали
  pinMode(WATER_MIN_PIN, INPUT_PULLDOWN);
  pinMode(WATER_MAX_PIN, INPUT_PULLDOWN);

  // всё выкл
  for(int i=0;i<SOIL_PINS_COUNT;i++) zoneState[i]=false;
  pumpState=lightState=fillState=false;
  applyOutputs();

  lightCycleStartMs=millis();
  BOT_PRINTLN("Smart Farm ESP32 (6 зон) готов. HELP — список команд.");

  loadConfig();                    // NEW: поднимаем сохранённые настройки
  lightCycleStartMs = millis();    // уже было у тебя — оставляем
  nextHourlyShowMs  = millis() + 900000UL; // NEW: первый SHOW через час

  controlLoop();              // чтобы заполнить lastSoil/состояния перед отправкой

  publishShowCompact();             // разовая отправка статуса при старте
  nextTelemMs = millis() + telemPeriodMs; // delay first periodic telemetry update
}

void loop(){
  if(!mqttClient.connected()){
    static unsigned long t=0;
    if(millis()-t>2000){ t=millis(); mqttReconnect(); }
  }else{
    mqttClient.loop();
  }

  // консольные команды через Serial (удобно для локального дебага)
  static String line;
  while(Serial.available()){
    char c=(char)Serial.read();
    if(c=='\n' || c=='\r'){
      if(line.length()>0){ handleCommand(line); line=""; }
    }else line+=c;
  }

  // периодический контроль
  unsigned long now=millis();
  if(now-lastControlMs>=controlIntervalMs){
    lastControlMs=now;
    controlLoop();
  }
    // --- Hourly SHOW ---  // NEW
  if (millis() - nextHourlyShowMs < 0x80000000UL) { /* nothing */ }
  if (millis() >= nextHourlyShowMs) {
    // публикуем компактный статус и «маркер»
    controlLoop();
    mqttPublishStatus("SHOW");         // чтобы в логе было видно триггер
    publishShowCompact();              // фактические данные
    nextHourlyShowMs += 900000UL;     // следующий через час
  }
  // периодическая телеметрия для графика

  if (millis() >= nextTelemMs) {
    // обновим состояния/замеры и компактный лог
    controlLoop();
    publishShowCompact();

    // ОТПРАВКА В ОБЛАКО: берём последние замеры датчиков (lastSoil[])
    postTelemetry(
      lastSoil[0], lastSoil[1], lastSoil[2],
      lastSoil[3], lastSoil[4], lastSoil[5]
    );

    nextTelemMs = millis() + telemPeriodMs;
  }

  
  BOT_FLUSH_NOW();
}


