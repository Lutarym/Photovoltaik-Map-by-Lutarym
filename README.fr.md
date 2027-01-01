# Photovoltaik Map by Lutarym

[English](README.md) · [Deutsch](README.de.md) · **Français** · [日本語](README.ja.md)

![Aperçu de la carte avec des données d’exemple](docs/preview.png)

Carte Lovelace pour Home Assistant destinée aux installations photovoltaïques avec onduleur Fronius, batterie et flux d’énergie animés.

**Version 2.1.0**

## Vue d’ensemble

La carte affiche en temps réel :
- **Production PV** de l’onduleur Fronius
- **État de la batterie** avec capacité et puissance de charge/décharge
- **Consommateurs** (pompe à chaleur, Wattpilot, Imsys, autres)
- **Annexe** avec consommation et température
- **Compteur/réseau** avec soutirage et injection
- **Flux d’énergie animés** entre tous les éléments
- **Taux d’autoconsommation** en pourcentage

## Disposition

```
[Panneaux PV] [Fronius] [Wattpilot] [Pompe à chaleur]
                    ↓      ↓
                  [Batterie]
                    ↓      ↓
[Consommateurs] [Annexe] [Réseau/compteur]
```

## Installation

### Avec HACS

1. Ouvrir HACS → trois points en haut à droite → **Dépôts personnalisés**
2. Saisir l’URL du dépôt : `https://github.com/Lutarym/Photovoltaik-Map-by-Lutarym`
3. Catégorie : **Tableau de bord**
4. Rechercher et installer
5. Vider le cache du navigateur

### Manuelle

1. Copier `lutarym-pv-card.js` dans `<config>/www/`
2. Paramètres → Tableaux de bord → trois points en haut à droite → **Ressources**
3. Ajouter une ressource : `/local/lutarym-pv-card.js` en tant que **Module JavaScript**
4. Vider le cache du navigateur

## Configuration

Le plus simple est d’utiliser l’éditeur de la carte. En YAML, les capteurs se trouvent sous `entities` :

```yaml
type: custom:lutarym-pv-card
title: Photovoltaïque
entities:
  pv_power: sensor.pv_puissance
  inverter_power: sensor.onduleur_puissance
  battery_soc: sensor.batterie_charge
  battery_power: sensor.batterie_puissance
  grid_import: sensor.reseau_soutirage
  grid_export: sensor.reseau_injection
  meter_total: sensor.compteur_total
  heatpump_power: sensor.pompe_a_chaleur_puissance
  wattpilot_power: sensor.wallbox_puissance
  wattpilot_car: binary_sensor.vehicule_connecte
  house_power: sensor.maison_puissance
  secondary_power: sensor.annexe_puissance
```

| Entrée sous `entities` | Signification |
|---|---|
| `pv_power` | Puissance de l’installation en toiture en W |
| `inverter_power` | Puissance de sortie de l’onduleur en W |
| `battery_soc` | État de charge de la batterie en pourcentage |
| `battery_power` | Puissance de la batterie en W, positive en charge, négative en décharge |
| `grid_import` | Puissance soutirée du réseau en W |
| `grid_export` | Puissance injectée dans le réseau en W |
| `meter_total` | Index du compteur en kWh |
| `heatpump_power` | Puissance de la pompe à chaleur en W |
| `wattpilot_power` | Puissance de charge de la borne en W |
| `wattpilot_car` | Facultatif : capteur indiquant si un véhicule est branché |
| `house_power` | Total de tous les consommateurs de la maison en W |
| `secondary_power` | Puissance de l’annexe en W |
| `other_power` | Facultatif : autres consommateurs en W, sinon le reste est calculé |

| Option | Par défaut | Signification |
|---|---|---|
| `title` | Photovoltaik | Titre de la carte |
| `schwelle` | 15 | Puissance en W à partir de laquelle la carte affiche un flux d’énergie |
| `wallbox_max` | 11000 | Puissance de charge maximale de la borne en W |
| `haus_enthaelt_wp` | true | `house_power` inclut la pompe à chaleur |
| `haus_enthaelt_wb` | true | `house_power` inclut la borne de recharge |
| `haus_enthaelt_neben` | true | `house_power` inclut l’annexe |

## Ce que la carte affiche

### En haut
Les **panneaux PV** indiquent la production actuelle. Le **panneau Fronius** indique la puissance active, le rendement et l’état en ligne par une LED verte.

**Wattpilot** et la **pompe à chaleur** indiquent leur puissance et leur état actuels.

### Au milieu
La **batterie** affiche sa capacité et la puissance actuelle de charge/décharge sous forme de barre colorée.

### En bas
Les **consommateurs** (compteur Imsys + autres consommateurs) et l’**annexe** indiquent la consommation et les statistiques du jour.

Le **compteur / réseau** indique le soutirage, l’injection et le taux d’autoconsommation en pourcentage.

### Lignes de flux animées
Des lignes pointillées animées montrent les flux d’énergie :
- Jaune : PV → onduleur → consommateurs
- Bleu : onduleur → batterie
- Vert : batterie → consommateurs / injection
- Rouge : réseau → consommateurs

L’étiquette de chaque ligne indique la puissance actuelle en W ou en kW.

## Particularités

**Quatre langues** La carte et l’éditeur existent en allemand, anglais, français et japonais, selon la langue réglée dans Home Assistant.

**Aucune commande manuelle nécessaire** La carte lit uniquement des entités existantes. Elle n’a pas d’éléments de commande comme la carte de la pompe à chaleur, elle affiche seulement.

**Mise à l’échelle automatique** La carte s’adapte à toutes les tailles d’écran.

**Lecture facile** Les couleurs sont choisies selon le flux d’énergie et ne dépendent pas des températures.

**Performances** Les animations restent fluides, même sur des appareils plus anciens.

## Unités de température

La carte utilise par défaut les degrés Celsius (°C). Ce réglage peut être adapté pour chaque installation.

## Compatibilité des navigateurs

- Chrome/Chromium 85+
- Firefox 78+
- Safari 14+
- Edge 85+

## Dépannage

**La carte n’affiche que des tirets (--)**
Des entités ne sont pas attribuées ou n’existent pas. Vérifier les noms des entités.

**Les animations ne sont pas fluides**
L’accélération matérielle du navigateur est peut-être désactivée. Vérifier les réglages du navigateur.

**Un capteur n’est pas mis à jour**
Dans Home Assistant, vérifier sous Paramètres → Appareils et services → Entités que le capteur existe et fournit une valeur.

## Licence

© 2025 Lutarym. GNU General Public License v3.0 (GPL-3.0), voir [LICENSE](LICENSE).

## Assistance

Merci de signaler les erreurs et suggestions dans le [dépôt GitHub](https://github.com/Lutarym/Photovoltaik-Map-by-Lutarym).
