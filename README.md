# Photovoltaik Map by Lutarym

**English** · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md)

![Preview of the card with sample data](docs/preview.png)

Home Assistant Lovelace card for photovoltaic systems with a Fronius inverter, battery storage and animated energy flows.

**Version 2.2.0**

## Overview

The card shows in real time:
- **PV generation** from the Fronius inverter
- **Battery status** with capacity and charging/discharging power
- **Consumers** (heat pump, Wattpilot, Imsys, others)
- **Annex** with consumption and temperature
- **Electricity meter/grid** with import and export
- **Animated energy flows** between all components
- **Self-consumption rate** in percent

## Layout

```
[PV panels] [Fronius] [Wattpilot] [Heat pump]
                    ↓      ↓
                  [Battery]
                    ↓      ↓
[Consumers] [Annex] [Grid/electricity meter]
```

## Installation

### Via HACS

1. Open HACS → three dots at the top right → **Custom repositories**
2. Enter the repository URL: `https://github.com/Lutarym/Photovoltaik-Map-by-Lutarym`
3. Category: **Dashboard**
4. Search and install
5. Clear the browser cache

### Manual

1. Copy `lutarym-pv-card.js` to `<config>/www/`
2. Settings → Dashboards → three dots at the top right → **Resources**
3. Add a resource: `/local/lutarym-pv-card.js` as **JavaScript module**
4. Clear the browser cache

## Configuration

The easiest way is the card editor. In YAML the sensors are listed under `entities`:

```yaml
type: custom:lutarym-pv-card
title: Photovoltaics
entities:
  pv_power: sensor.pv_power
  inverter_power: sensor.inverter_power
  battery_soc: sensor.battery_soc
  battery_power: sensor.battery_power
  grid_import: sensor.grid_import
  grid_export: sensor.grid_export
  meter_total: sensor.meter_total
  heatpump_power: sensor.heatpump_power
  wattpilot_power: sensor.wallbox_power
  wattpilot_car: binary_sensor.car_connected
  house_power: sensor.house_power
  secondary_power: sensor.annex_power
```

| Entry under `entities` | Meaning |
|---|---|
| `pv_power` | Power of the roof system in W |
| `inverter_power` | Output power of the inverter in W |
| `battery_soc` | State of charge of the battery in percent |
| `battery_power` | Battery power in W, positive charges, negative discharges |
| `grid_import` | Power drawn from the grid in W |
| `grid_export` | Power fed into the grid in W |
| `meter_total` | Meter reading in kWh |
| `heatpump_power` | Power of the heat pump in W |
| `wattpilot_power` | Charging power of the wallbox in W |
| `wattpilot_car` | Optional: sensor showing whether a vehicle is connected |
| `house_power` | Total of all consumers in the house in W |
| `secondary_power` | Power of the annex in W |
| `other_power` | Optional: other consumers in W, otherwise the remainder is calculated |

| Option | Default | Meaning |
|---|---|---|
| `title` | Photovoltaik | Heading of the card |
| `schwelle` | 15 | Power in W from which the card shows an energy flow |
| `wallbox_max` | 11000 | Maximum charging power of the wallbox in W |
| `haus_enthaelt_wp` | true | `house_power` includes the heat pump |
| `haus_enthaelt_wb` | true | `house_power` includes the wallbox |
| `haus_enthaelt_neben` | true | `house_power` includes the annex |

## What the card shows

### Top
**PV panels** show the current generation. The **Fronius panel** shows active power, efficiency and the online status as a green LED.

**Wattpilot** and **heat pump** show their current power and status.

### Middle
The **battery** shows its capacity and the current charging/discharging power as a coloured bar.

### Bottom
**Consumers** (Imsys electricity meter + other consumers) and **annex** show consumption and daily statistics.

The **electricity meter / grid** shows import and export and the self-consumption rate in percent.

### Animated flow lines
Dotted animated lines show the energy flows:
- Yellow: PV → inverter → consumers
- Blue: inverter → battery
- Green: battery → consumers / export
- Red: grid → consumers

The label on each line shows the current power in W or kW.

## Special features

**Four languages** The card and editor are available in German, English, French and Japanese, following the language set in Home Assistant.

**No manual control needed** The card only reads existing entities. There are no controls as in the heat pump card, it only displays values.

**Automatic scaling** The card adapts to all screen sizes.

**Easy to read** The colours are chosen by energy flow and are not tied to temperatures.

**Performance** The animations also run smoothly on older devices.

## Temperature units

The card uses Celsius (°C) for temperatures by default. This can optionally be adjusted per installation.

## Browser compatibility

- Chrome/Chromium 85+
- Firefox 78+
- Safari 14+
- Edge 85+

## Troubleshooting

**The card only shows dashes (--)**
Entities are not assigned or do not exist. Check the entity names.

**Animations do not run smoothly**
Hardware acceleration may be disabled in the browser. Check the browser settings.

**A sensor is not updated**
In Home Assistant, check under Settings → Devices & services → Entities whether the sensor exists and provides a value.

## License

© 2025 Lutarym. GNU General Public License v3.0 (GPL-3.0), see [LICENSE](LICENSE).

## Support

Please report bugs and suggestions in the [GitHub repository](https://github.com/Lutarym/Photovoltaik-Map-by-Lutarym).
