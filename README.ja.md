# Photovoltaik Map by Lutarym

[English](README.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **日本語**

![サンプルデータを使ったカードのプレビュー](docs/preview.png)

Fronius のインバーター、蓄電池、アニメーションのエネルギーフローを備えた太陽光発電システム用の Home Assistant Lovelace カードです。

**Version 2.1.0**

## 概要

カードは次の内容をリアルタイムで表示します。
- Fronius インバーターの**太陽光発電量**
- **蓄電池の状態**（容量と充電/放電電力）
- **消費機器**（ヒートポンプ、Wattpilot、Imsys、その他）
- **別棟**の消費電力と温度
- **電力メーター/系統**の買電と売電
- すべての要素間の**アニメーション付きエネルギーフロー**
- **自家消費率**（パーセント）

## レイアウト

```
[太陽光パネル] [Fronius] [Wattpilot] [ヒートポンプ]
                    ↓      ↓
                  [蓄電池]
                    ↓      ↓
[消費機器] [別棟] [系統/電力メーター]
```

## インストール

### HACS を使う場合

1. HACS を開く → 右上の3つの点 → **カスタムリポジトリ**
2. リポジトリの URL を入力: `https://github.com/Lutarym/Photovoltaik-Map-by-Lutarym`
3. カテゴリー: **ダッシュボード**
4. 検索してインストール
5. ブラウザーのキャッシュを消去

### 手動

1. `lutarym-pv-card.js` を `<config>/www/` にコピー
2. 設定 → ダッシュボード → 右上の3つの点 → **リソース**
3. リソースを追加: `/local/lutarym-pv-card.js` を **JavaScript モジュール** として登録
4. ブラウザーのキャッシュを消去

## 設定

カードのエディターを使うのが最も簡単です。YAML ではセンサーを `entities` の下に書きます。

```yaml
type: custom:lutarym-pv-card
title: 太陽光発電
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

| `entities` の項目 | 意味 |
|---|---|
| `pv_power` | 屋根の太陽光発電の電力 (W) |
| `inverter_power` | インバーターの出力電力 (W) |
| `battery_soc` | 蓄電池の残量（パーセント） |
| `battery_power` | 蓄電池の電力 (W)。正の値は充電、負の値は放電 |
| `grid_import` | 系統からの買電電力 (W) |
| `grid_export` | 系統への売電電力 (W) |
| `meter_total` | メーターの指示値 (kWh) |
| `heatpump_power` | ヒートポンプの電力 (W) |
| `wattpilot_power` | 充電器の充電電力 (W) |
| `wattpilot_car` | 任意: 車両が接続されているかを示すセンサー |
| `house_power` | 家全体の消費電力の合計 (W) |
| `secondary_power` | 別棟の電力 (W) |
| `other_power` | 任意: その他の消費電力 (W)。指定しない場合は残りを計算 |

| オプション | 初期値 | 意味 |
|---|---|---|
| `title` | Photovoltaik | カードの見出し |
| `schwelle` | 15 | エネルギーフローを表示し始める電力 (W) |
| `wallbox_max` | 11000 | 充電器の最大充電電力 (W) |
| `haus_enthaelt_wp` | true | `house_power` にヒートポンプを含む |
| `haus_enthaelt_wb` | true | `house_power` に充電器を含む |
| `haus_enthaelt_neben` | true | `house_power` に別棟を含む |

## カードの表示内容

### 上部
**太陽光パネル**は現在の発電量を表示します。**Fronius パネル**は有効電力、効率、オンライン状態（緑の LED）を表示します。

**Wattpilot** と**ヒートポンプ**は現在の電力と状態を表示します。

### 中央
**蓄電池**は、容量と現在の充電/放電電力を色付きのバーで表示します。

### 下部
**消費機器**（Imsys 電力メーターとその他の消費機器）と**別棟**は、消費電力と1日の統計を表示します。

**電力メーター/系統**は、買電、売電、自家消費率（パーセント）を表示します。

### アニメーションのフロー線
点線のアニメーションでエネルギーの流れを表示します。
- 黄: 太陽光 → インバーター → 消費機器
- 青: インバーター → 蓄電池
- 緑: 蓄電池 → 消費機器 / 売電
- 赤: 系統 → 消費機器

各線のラベルは、現在の電力を W または kW で表示します。

## 特長

**4つの言語** カードとエディターはドイツ語、英語、フランス語、日本語に対応し、Home Assistant の言語設定に従います。

**手動操作は不要** カードは既存のエンティティを読み取るだけです。ヒートポンプのカードのような操作部はなく、表示専用です。

**自動スケーリング** カードはあらゆる画面サイズに合わせて表示されます。

**見やすさ** 色はエネルギーの流れに合わせて選ばれており、温度とは関係ありません。

**パフォーマンス** アニメーションは古い端末でも滑らかに動作します。

## 温度の単位

温度は標準で摂氏 (°C) で表示します。必要に応じて環境ごとに変更できます。

## 対応ブラウザー

- Chrome/Chromium 85+
- Firefox 78+
- Safari 14+
- Edge 85+

## トラブルシューティング

**カードに線 (--) しか表示されない**
エンティティが割り当てられていないか、存在しません。エンティティ名を確認してください。

**アニメーションが滑らかに動かない**
ブラウザーのハードウェアアクセラレーションが無効になっている可能性があります。ブラウザーの設定を確認してください。

**センサーが更新されない**
Home Assistant の 設定 → デバイスとサービス → エンティティ で、センサーが存在し、値があるかを確認してください。

## ライセンス

© 2025 Lutarym. GNU General Public License v3.0 (GPL-3.0)。[LICENSE](LICENSE) を参照してください。

## サポート

不具合や改善の提案は [GitHub リポジトリ](https://github.com/Lutarym/Photovoltaik-Map-by-Lutarym) にお寄せください。
