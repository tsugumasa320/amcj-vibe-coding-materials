# v8ui MIDI Sequencers + UI

Max 8 (jsui) 上で動作する 10 種類の MIDI シーケンサーと UI 実験のコレクションです。各スクリプトは外部ライブラリに依存しない自立型の js ファイルで、`bang` 駆動のステップ進行と `[note, velocity, step, ...]` 形式のアウトレット出力を共通仕様としています。

## Directory
- `sequencers/` – プレゼン用にまとめた 10 個のシーケンサー (`seq01`〜`seq10`)
- `docs/` – 仕様・設計メモ (`sequencer-specs.md`, `toolkit-design.md`, `reference-survey.md`)
- `References/` – 初期プロトタイプ（描画・ポインタ・パフォーマンス検証コード）
- `knobs/` – Aurora/Magma など 10 種類の派手なノブデモ。
- `AGENT.md` – Max jsui 実装時の注意点と運用ルール

## Try It In Max
1. Max 8 の空のパッチで `jsui` オブジェクトを作成し、`@filename` に任意の `sequencers/seq0x_*.js` を指定。
2. `metro`→`bang` を `jsui` inlet へ接続。別途 `toggle` などで `msg_int 1` を送り初期化できるようにする。
3. `outlet` から出る `[note, velocity, step, layer...]` を `pack`→`noteout` 等へ接続するとそのまま MIDI を確認可能。
4. プリセットを保存したい場合は `jsui` の `pattr` 連携を有効にし、各スクリプトが提供する `getvalueof` / `setvalueof` を利用する。

## Sequencer Lineup
- `seq01_classic_grid` – 16×8 の基本グリッド。Shift でベロシティ、Cmd+Opt で列ソロ。
- `seq02_polyrhythm_lanes` – レーンごとに長さ/回転/ノートを設定できるポリリズム。
- `seq03_probability_humanizer` – 確率・タイミング揺らぎ・ベロシティ揺らぎ付きグリッド。
- `seq04_euclidean_duo_morph` – ユークリッド A/B をモーフしながら再生。
- `seq05_chord_pad_stepper` – 4 つのコードパッドを 16 ステップへ配置。
- `seq06_ratchet_roller` – ラチェット回数とアクセントをセルごとに設定。
- `seq07_gesture_ribbon` – 描画したジェスチャーをスケールへ量子化。
- `seq08_starfall_constellation` – 星座キャンバスと多軌道で生成するジェネレーティブ UI。
- `seq09_orbit_garden` – 3 レーンのリングを編集し、ドットで位相をドラッグ＆±ボタンでピッチ調整してポリリズムを作るフェーズシーケンサー。
- `seq10_tetrogroove` – テトロミノを積んでネオングルーヴを出力。

詳細な操作や出力仕様は `docs/sequencer-specs.md` を参照してください。

## Documentation Snapshot
- `docs/sequencer-specs.md` – 各シーケンサーの目的・操作・MIDI 出力仕様。
- `docs/toolkit-design.md` – 共有ヘルパーの現状と今後の共通化方針。
- `docs/reference-survey.md` – 参考プロトタイプの要約と実装へのフィードバックポイント。

## Next Steps
- `toolkit-design.md` に記載した Clock / MIDI ラッパーの共通化を進める。
- Orbit Garden の `SHUFFLE` ボタンに `bloomSatellites` 等を割り当て、UI プレースホルダーを解消する。
- Starfall / Gesture Ribbon のスケール管理を共有モジュール化し、プリセット互換性を高める。
