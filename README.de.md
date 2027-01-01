# Photovoltaik Map by Lutarym

[English](README.md) · **Deutsch** · [Français](README.fr.md) · [日本語](README.ja.md)

![Vorschau der Karte mit Beispieldaten](docs/preview.png)

Home Assistant Lovelace Card für Photovoltaik-Anlagen mit Fronius Wechselrichter, Batteriespeicher und animierten Datenflüssen.

**Version 2.2.0**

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

Am einfachsten geht es über den Editor der Karte. In YAML stehen die Sensoren unter `entities`:

```yaml
type: custom:lutarym-pv-card
title: Photovoltaik
entities:
  pv_power: sensor.pv_leistung
  inverter_power: sensor.wechselrichter_leistung
  battery_soc: sensor.batterie_ladestand
  battery_power: sensor.batterie_leistung
  grid_import: sensor.netzbezug
  grid_export: sensor.netzeinspeisung
  meter_total: sensor.zaehlerstand
  heatpump_power: sensor.waermepumpe_leistung
  wattpilot_power: sensor.wallbox_leistung
  wattpilot_car: binary_sensor.fahrzeug_verbunden
  house_power: sensor.hausverbrauch
  secondary_power: sensor.nebenhaus_leistung
```

| Eintrag unter `entities` | Bedeutung |
|---|---|
| `pv_power` | Leistung der Dachanlage in W |
| `inverter_power` | Ausgangsleistung des Wechselrichters in W |
| `battery_soc` | Ladestand der Batterie in Prozent |
| `battery_power` | Batterieleistung in W, positiv lädt, negativ entlädt |
| `grid_import` | Bezug aus dem Netz in W |
| `grid_export` | Einspeisung ins Netz in W |
| `meter_total` | Zählerstand in kWh |
| `heatpump_power` | Leistung der Wärmepumpe in W |
| `wattpilot_power` | Ladeleistung der Wallbox in W |
| `wattpilot_car` | Optional: Sensor, ob ein Fahrzeug verbunden ist |
| `house_power` | Summe aller Verbraucher im Haus in W |
| `secondary_power` | Leistung des Nebenhauses in W |
| `other_power` | Optional: übrige Verbraucher in W, sonst wird der Rest berechnet |

| Option | Standard | Bedeutung |
|---|---|---|
| `title` | Photovoltaik | Überschrift der Karte |
| `schwelle` | 15 | Ab dieser Leistung in W zeigt die Karte einen Energiefluss |
| `wallbox_max` | 11000 | Höchste Ladeleistung der Wallbox in W |
| `haus_enthaelt_wp` | true | `house_power` enthält die Wärmepumpe |
| `haus_enthaelt_wb` | true | `house_power` enthält die Wallbox |
| `haus_enthaelt_neben` | true | `house_power` enthält das Nebenhaus |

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

**Vier Sprachen** Karte und Editor gibt es auf Deutsch, Englisch, Französisch und Japanisch, je nach Sprache in Home Assistant.

**Keine manuelle Einstellung nötig** Die Card liest ausschließlich vorhandene Entitäten. Es gibt keine Bedienelemente wie bei der Wärmepumpen-Card, nur reine Darstellung.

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
