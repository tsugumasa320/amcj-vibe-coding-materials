# v8ui MIDI Sequencers + UI

Max 8 (v8ui) 上で動作する 10 種類の MIDI シーケンサーと、多彩なノブ／スライダー UI 実験をまとめたコレクションです。すべてのスクリプトは外部ライブラリに依存しない自立型の JavaScript で、`bang` 駆動や 0–1 の正規化値出力など共通仕様を備えています。

## Directory Structure

```
③_v8ui_midi-sequencers-plus-ui/
├── sequencers/             # 10種類のMIDIシーケンサー
├── knobs/                  # 10種類のカスタムノブUI
├── sliders/                # 10種類のカスタムスライダーUI
├── docs/                   # 設計ドキュメント
├── References/             # 初期プロトタイプ・検証コード
├── AGENT.md                # Max jsui実装ガイド・開発Tips
└── README.md               # プロジェクト概要（このファイル）
```

### ディレクトリ説明
- **`sequencers/`** – `seq01`〜`seq10` の 10 本のシーケンサー。個別の説明は `sequencers/README.md` を参照。
- **`knobs/`** – 視覚演出を重視したカスタムノブ 10 種。詳細は `knobs/README.md`。
- **`sliders/`** – 即時に値が読めるスライダー 10 種。概要は `sliders/README.md`。
- **`docs/`** – 設計メモ (`sequencer-specs.md`, `toolkit-design.md`, `reference-survey.md`)。
- **`References/`** – 描画・ポインタ・パフォーマンス検証の初期プロトタイプ。
- **`AGENT.md`** – Max jsui 実装の運用ガイドと開発 Tips。

## Try It In Max
1. Max 8 で `v8ui` オブジェクトを作成し、`@filename` に目的の `sequencers/seq0x_*.js` や `knobs/knob_*.js`、`sliders/slider_*.js` を指定します。
2. シーケンサーは `metro`→`bang` を `jsui` inlet に送って駆動、`msg_int 1` でリセットします。ノブ／スライダーはドラッグ操作で値を変更できます。
3. シーケンサーの `outlet` からは `[note, velocity, step, layer...]` が出力されます。ノブは `[index, value]`、スライダーは 0–1 の正規化値を出力します。
4. プリセットを保存する場合は `pattr` 連携を有効にし、各スクリプトの `getvalueof` / `setvalueof`（ノブ／スライダーは `notifyclients()` 連携）を利用してください。

## Sequencer Lineup
- `seq01_classic_grid` – 16×8 グリッド。Shift でベロシティ、Cmd+Opt で列ソロ。
- `seq02_polyrhythm_lanes` – レーンごとに長さ／回転／ノートを個別設定できるポリリズム。
- `seq03_probability_humanizer` – 確率・タイミング揺らぎ・ベロシティ揺らぎを備えたグリッド。
- `seq04_euclidean_duo_morph` – ユークリッド A/B をモーフさせながら再生する二重リング。
- `seq05_chord_pad_stepper` – 4 つのコードパッドをステップ配置するアルペジエータ。
- `seq06_ratchet_roller` – セルごとにラチェット回数とアクセントを設定可能。
- `seq07_gesture_ribbon` – 描画ジェスチャーを即時にスケールへ量子化するリボン UI。
- `seq08_starfall_constellation` – 星座キャンバス＋多軌道でモジュレーション生成。
- `seq09_orbit_garden` – 3 レーンのリングで位相シーケンス。±ボタンでピッチ調整。
- `seq10_tetrogroove` – テトロミノ積み込み型のネオングルーヴ・シーケンサー。

詳細な操作・出力仕様は `docs/sequencer-specs.md` と `sequencers/README.md` を参照してください。

## Knob Showcase
1. `knob_solstice_flare.js` – Solstice Flare Helix（太陽フレアとコロナ）。
2. `knob_cryo_shard.js` – Cryo Shard Prism（氷晶プリズム）。
3. `knob_biome_pulse.js` – Biome Pulse Bloom（バイオルミネッセンスの脈動膜）。
4. `knob_glitch_scanner.js` – Glitch Scanner Array（ネオン系グリッチスキャナ）。
5. `knob_geodesic_flux.js` – Geodesic Flux Core（幾何学ワイヤーフレーム）。
6. `knob_ink_vortex.js` – Ink Vortex Bloom（液体渦と発光エッジ）。
7. `knob_plasma_arc.js` – Plasma Arc Dynamo（コバルトプラズマ）。
8. `knob_moire_halo.js` – Moiré Halo Interlace（虹彩モアレ）。
9. `knob_coral_bloom.js` – Coral Bloom Tide（サンゴと潮流）。
10. `knob_mecha_relic.js` – Mecha Relic Torque（スチームパンク・トルクゲージ）。

操作方法・初期値・ドラッグ感度などの詳細は `knobs/README.md` にまとめています。

## Slider Showcase
1. `slider_aurora_bridge.js` – Aurora Bridge Conduit（オーロラ橋の光束）。
2. `slider_bloom_pulse.js` – Bloom Pulse Garden（花弁と花粉の脈動）。
3. `slider_circuit_rift.js` – Circuit Rift Cascade（破断 PCB のデータリフト）。
4. `slider_crystal_extrude.js` – Crystal Extrude Spire（結晶塔が伸縮）。
5. `slider_flux_serpent.js` – Flux Serpent Rail（発光蛇レール）。
6. `slider_mythic_totem.js` – Mythic Totem Ascender（覚醒するトーテム）。
7. `slider_quantum_lattice.js` – Quantum Lattice Dilator（六角格子フィールド）。
8. `slider_relic_sand.js` – Relic Sand Chronometer（砂時計リニア）。
9. `slider_starlit_well.js` – Starlit Gravity Well（星明りの重力井戸）。
10. `slider_vapor_racer.js` – Vapor Racer Dragstrip（サイバー・ドラッグレース）。

可視性を重視したスケール表示や数値バッジの仕様は `sliders/README.md` を参照してください。

## Documentation Snapshot
- `docs/sequencer-specs.md` – シーケンサーの目的・操作・MIDI 出力仕様。
- `docs/toolkit-design.md` – 共有ヘルパー状況と共通化のロードマップ。
- `docs/reference-survey.md` – 参考プロトタイプの要約と実装フィードバック。

## Next Steps
- `toolkit-design.md` に記載した Clock / MIDI ラッパーの共通化を進める。
- Orbit Garden の `SHUFFLE` ボタンへ `bloomSatellites` 等のアクションを割り当て、UI プレースホルダーを解消する。
- Starfall / Gesture Ribbon のスケール管理を共通モジュール化し、プリセット互換性を高める。
- ノブ／スライダーを追加する際は `knobs/README.md`、`sliders/README.md` を同時更新し、開発 Tips は `AGENT.md` に追記して共有する。
