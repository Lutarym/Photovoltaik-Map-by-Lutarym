# Lutarym PV Card

Home Assistant Lovelace Card für Photovoltaik-Anlagen mit Fronius Wechselrichter, Batteriespeicher und animierten Datenflüssen.

**Version 2.1.0**

## Übersicht

Die Card zeigt in Echtzeit:
- **PV-Erzeugung** vom Fronius Wechselrichter
- **Batteriestatus** mit Kapazität und Lade-/Entladeleistung
- **Verbraucher** (Wärmepumpe, Wattpilot, Imsys, Sonstige)
- **Nebenhaus** mit Verbrauch und Temperatur
- **Stromzähler/Netz** mit Ein- und Ausspeisung
- **Animierte Energieflüsse** zwischen allen Komponenten
- **Eigenverbrauchsquote** in Prozent

## Layout

```
[PV Panels] [Fronius] [Wattpilot] [Wärmepumpe]
                    ↓      ↓
                  [Batterie]
                    ↓      ↓
[Verbraucher] [Nebenhaus] [Netz/Stromzähler]
```

## Installation

### Über HACS

1. HACS öffnen → drei Punkte oben rechts → **Benutzerdefinierte Repositories**
2. Repository-URL eingeben: `https://github.com/Lutarym/Photovoltaik-Map-by-Lutarym`
3. Kategorie: **Dashboard**
4. Suchen und installieren
5. Browser-Cache leeren

### Manuell

1. `lutarym-pv-card.js` nach `<config>/www/` kopieren
2. Einstellungen → Dashboards → oben rechts drei Punkte → **Ressourcen**
3. Ressource hinzufügen: `/local/lutarym-pv-card.js` als **JavaScript-Modul**
4. Browser-Cache leeren

## Konfiguration

Basis-YAML für die Card:

```yaml
type: custom:lutarym-pv-card
```

Alle Sensoren werden automatisch erkannt. Falls nötig, können Entitäten manuell zugewiesen werden:

```yaml
type: custom:lutarym-pv-card
fronius_pv_power: sensor.fronius_pv_power
fronius_power_real: sensor.fronius_power_real
fronius_efficiency: sensor.fronius_efficiency
wattpilot_power: sensor.wattpilot_power
wattpilot_status: sensor.wattpilot_status
heatpump_power: sensor.heatpump_power
heatpump_status: sensor.heatpump_status
battery_capacity: sensor.battery_soc
battery_power: sensor.battery_power
battery_mode: sensor.battery_mode
imsys_power: sensor.imsys_power
imsys_total: sensor.imsys_total
other_consumers_power: sensor.other_consumers_power
secondary_house_power: sensor.secondary_house_power
secondary_house_today: sensor.secondary_house_today
secondary_house_temperature: sensor.secondary_house_temperature
grid_import_power: sensor.grid_import_power
grid_export_power: sensor.grid_export_power
grid_import_total: sensor.grid_import_total
grid_export_total: sensor.grid_export_total
```

## Erforderliche Sensoren

Mindestens folgende Entitäten sollten vorhanden sein:

### Fronius
- `sensor.fronius_pv_power` - PV-Leistung in W
- `sensor.fronius_power_real` - Wirkleistung des Wechselrichters
- `sensor.fronius_efficiency` - Effizienz in %

### Batterie
- `sensor.battery_soc` - Ladezustand (State of Charge) in %
- `sensor.battery_power` - Lade-/Entladeleistung in W
- `sensor.battery_mode` - Aktueller Betriebsmodus

### Wattpilot (Wallbox)
- `sensor.wattpilot_power` - Ladeleistung in W
- `sensor.wattpilot_status` - Status (Bereit, Laden, etc.)

### Wärmepumpe (Shelly PM)
- `sensor.heatpump_power` - Leistungsaufnahme in W
- `sensor.heatpump_status` - Status (An/Aus)

### Imsys Stromzähler
- `sensor.imsys_power` - Aktuelle Leistung in W
- `sensor.imsys_total` - Gesamtverbrauch in kWh

### Sonstige Verbraucher
- `sensor.other_consumers_power` - Leistung in W

### Nebenhaus (Shelly PM)
- `sensor.secondary_house_power` - Verbrauch in W
- `sensor.secondary_house_today` - Tagesverbrauch in kWh
- `sensor.secondary_house_temperature` - Temperatur in °C (optional)

### Stromzähler / Netz
- `sensor.grid_import_power` - Bezug aus dem Netz in W
- `sensor.grid_export_power` - Einspeisung ins Netz in W
- `sensor.grid_import_total` - Gesamtbezug in kWh
- `sensor.grid_export_total` - Gesamteinspeisung in kWh

## Was die Card zeigt

### Oben
**PV-Panels** zeigen die aktuelle Erzeugung. Das **Fronius-Panel** zeigt Wirkleistung, Effizienz und Online-Status als grüne LED.

**Wattpilot** und **Wärmepumpe** geben ihre aktuelle Leistung und Status an.

### Mitte
Die **Batterie** zeigt als farbiger Balken die Kapazität und die aktuelle Lade-/Entladeleistung.

### Unten
**Verbraucher** (Imsys Stromzähler + Sonstige Verbraucher) und **Nebenhaus** zeigen Verbrauch und Tagesstatistiken.

Der **Stromzähler / Netz** zeigt Bezug und Einspeisung sowie die Eigenverbrauchsquote in Prozent.

### Animierte Flusslinien
Gepunktete Linien mit Animation zeigen die Energieflüsse:
- Gelb: PV → Inverter → Verbraucher
- Blau: Inverter → Batterie
- Grün: Batterie → Verbraucher / Einspeisen
- Rot: Netz → Verbraucher

Die Beschriftung jeder Linie zeigt die aktuelle Leistung in W oder kW.

## Besonderheiten

**Keine manuelle Einstellung nötig** Die Card liest ausschließlich vorhanden Entitäten. Es gibt keine Bedienelemente wie bei der Wärmepumpen-Card, nur reine Darstellung.

**Automatische Skalierung** Die Card passt sich an alle Bildschirmgrößen an.

**Leichte Lesbarkeit** Farben sind nach Energiefluss gewählt und nicht an Temperaturen gebunden.

**Performance** Die Animationen laufen smooth auch auf älteren Geräten.

## Temperatureinheiten

Die Card verwendet für Temperaturen standardmäßig Celsius (°C). Dies kann optional pro Installation angepasst werden.

## Browser-Kompatibilität

- Chrome/Chromium 85+
- Firefox 78+
- Safari 14+
- Edge 85+

## Fehlersuche

**Card zeigt nur Striche (--)**
Entitäten sind nicht zugeordnet oder existieren nicht. Entity-Namen prüfen.

**Animationen laufen nicht flüssig**
Browser-Hardware-Beschleunigung ist möglicherweise deaktiviert. Prüfen Sie die Browser-Einstellungen.

**Ein Sensor wird nicht aktualisiert**
Prüfen Sie in Home Assistant unter Einstellungen → Geräte und Dienste → Entitäten, ob der Sensor vorhanden ist und einen Wert liefert.

## Lizenz

© 2025 Lutarym. GNU General Public License v3.0 (GPL-3.0), siehe [LICENSE](LICENSE).

## Support

Fehler und Verbesserungen bitte im [GitHub-Repository](https://github.com/Lutarym/Photovoltaik-Map-by-Lutarym) melden.
