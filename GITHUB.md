# Entwicklung und Beitrag

## Struktur des Repositories

```
lutarym-pv-card/
├── dist/
│   └── lutarym-pv-card.js    # Kompilierte Card
├── README.md                   # Benutzer-Dokumentation
├── GITHUB.md                   # Entwickler-Dokumentation
├── hacs.json                   # HACS-Metadaten
├── LICENSE                     # GPL-3.0
└── .gitignore
```

## Technische Details

### Abhängigkeiten
Keine. Die Card basiert auf Vanilla JavaScript und Home Assistant's Standard-APIs.

### Home Assistant API
Die Card nutzt:
- `window.customElements` für die Card-Registrierung
- `hass.states` für Entitäts-Zugriff
- `ha-card` Web Component für das Styling

### Animationen
CSS-Animationen für die Energiefluss-Linien:
- `flowAnimation`: Gepunktete Linie bewegt sich (1s Loop)
- `pulse`: LED-Status blinkt sanft (2s Loop)

### SVG-Layout
- Feste Breite 1800px, Höhe 900px
- `preserveAspectRatio="xMidYMid meet"` für responsive Skalierung
- Vier Zonen: Oben (Erzeugung), Mitte (Speicherung), Unten (Verbrauch/Netz)

## Erweiterungen

### Neue Sensoren hinzufügen

1. In der `render()`-Methode ein SVG-Element hinzufügen
2. In `updateValues()` den Sensor auslesen via `this.getState()`
3. Mit `updateElement()` oder direkt das SVG-Element aktualisieren

Beispiel:
```javascript
// Sensor auslesen
const myValue = this.getState('sensor.my_entity', 0);

// Element aktualisieren
this.updateElement('.my-element', `${myValue} Unit`);
```

### Datenfluss-Linien anpassen

Die `<line>`-Elemente im SVG-Bereich "FLUSSLINIEN" steuern die animierten Verbindungen:

```xml
<line x1="x-start" y1="y-start" x2="x-end" y2="y-end" 
      stroke="#color" stroke-width="3" class="flow-line"/>
<text x="label-x" y="label-y" class="flow-label">Leistung</text>
```

### Farben anpassen

Gradienten sind in der `<defs>`-Sektion definiert:
```xml
<linearGradient id="myGradient">
  <stop offset="0%" style="stop-color:#color1" />
  <stop offset="100%" style="stop-color:#color2" />
</linearGradient>
```

## Testen

### Lokal testen

1. Datei nach `<config>/www/lutarym-pv-card.js` kopieren
2. Dashboard-Editor öffnen
3. Ressource hinzufügen: `/local/lutarym-pv-card.js`
4. Card hinzufügen und konfigurieren

### Mit Mock-Daten testen

Home Assistant bietet Test-Entitäten. Beim Fehlen echter Sensoren zeigt die Card `--`.

### Browser-Konsole prüfen

- `F12` öffnen
- **Console** Tab
- Fehler werden dort angezeigt

## Performance-Optimierung

Die Card wird bei jeder Zustandsänderung in Home Assistant aufgerufen (`set hass`).

**Nicht optimal:**
- Große SVG-Neuzuzeichnungen
- DOM-Manipulationen statt Attribut-Updates

**Optimiert:**
- Nur Attribut-Updates mit `updateElement()`
- SVG bleibt gleich, nur Werte ändern sich
- Animationen laufen auf Komponenten-Ebene (CSS)

## Lizenz und Attribution

- **Lizenz:** GPL-3.0
- **Autor:** Lutarym
- **Inspiriert von:** Lutarym Wärmepumpen Card

## Kontakt

Issues und Pull Requests sind willkommen im [GitHub-Repository](https://github.com/Lutarym/Photovoltaik-Map-by-Lutarym).
