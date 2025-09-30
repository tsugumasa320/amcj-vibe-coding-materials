# References Survey

## ファイル一覧
- `16-Step-MIDI-Sequencer.js`: 16ステップ×8レーンのノートシーケンサー。ステップ状態配列とベロシティ行列、アニメーションタスク、ポインター操作を備えている。
- `AI-Neural-Network-Slider.js`: AI風ビジュアルを伴うスライダー。粒子・ニューラルネット演出、値のドラッグ操作、Taskによるリドロー更新。
- `flashy-custom-knob.js`: 多層リングとパーティクルを持つノブUI。マウス操作、値レンジ管理、Taskでの動的演出の実装例。
- `array-math-bench.js`: V8上での配列操作・数学処理の計測用スクリプト。高速化の参考実装。
- `jshelptest.js`: JSのテスト用シェルコード。Max JS環境での基本API確認。
- `v8-modern-js-test.js`: V8のモダン構文・クラス・Promise等のテスト。
- `v8ui-pointer-test.js`: ポインタイベントの扱いと描画を試験する簡易UI。ドラッグ処理の参考。
- `flashy-deca-knobs.js`: 10種類の派手なノブをグリッド表示するアニメーションデモ。色/回転/パーティクル表現をパラメータ化し、インタラクティブな値出力にも対応。
- `knobs/` 配下の `knob_*.js`: Atlas Compass / Radiant Prism / Lattice Flux / Spectrum Tiles / Starforge Orbit / Blossom Cascade / Clockwork Alloy / Holo Vortex / Tidal Relief / Ember Storm の10種類。背景・造形・アニメーションすべて別アプローチで描画しつつ、`[index, value]` 出力と 0–1 レンジの操作を統一。

## 再利用候補メモ
- **レンダリングテンプレート**: `mgraphics.init/autofill/relative_coords` の初期化や `paint()` 内の背景→UI→オーバーレイという描画手順が共通。基底クラス化の余地あり。
- **Task運用**: `Task(animate, this)` による定期的な `mgraphics.redraw()` 呼び出しがスライダー・ノブ・シーケンサー全てで使用。`animTask` 管理ユーティリティで共通化可能。
- **インタラクション**:
  - `onclick/ondrag/onidleout` を使ったドラッグ状態管理（スライダー、シーケンサー）
  - `flashy-custom-knob.js` の `_degrees` 計算と円弧→値変換
  - `v8ui-pointer-test.js` のポインタートレイルとヒットテスト
- **データ構造**:
  - 16ステップシーケンサーの `sequence[step][row]`、`velocities[step][row]` 配列
  - AIスライダーの粒子・トークン・マトリックス雨などのアニメーション配列管理
- **MIDI出力**:
  - 現行ファイルには直接の `outlet` 呼び出しのみ。MIDIメッセージ整形モジュールを追加する必要あり。
- **スタイリング**:
  - スライダー/ノブは視覚エフェクトレイヤーが豊富。テーマカラーパレットを共通管理する仕組みを検討。

## 改善/拡張のヒント
- レイヤー構造（背景、グリッド、ステップ、オーバーレイ）を部品化し `lib/ui-drawing.js` のようなヘルパー関数を準備する。
- Task開始/停止、インスタンス破棄時の `notifydeleted` 呼び出しを共通モジュール化。
- ポインタイベントのスロットリングやShiftキーによる微調整（スライダー）を他UIにも展開する。
- ベロシティや確率など追加属性を持つステップに対応できるよう、汎用シーケンサーデータモデルを定義する。

## 現行シーケンサーへの反映
- `seq01_classic_grid.js` は `16-Step-MIDI-Sequencer.js` の配列設計と `sequencerCore` を移植し、テンプレートとして再利用しやすい構造を保っている。
- 確率描画や Task 駆動アニメーション（`AI-Neural-Network-Slider.js` / `flashy-custom-knob.js`）は `seq03_probability_humanizer.js` や `seq06_ratchet_roller.js` のビジュアルフィードバックに展開済み。
- ポインタートレイルの実験（`v8ui-pointer-test.js`）は `Starfall` と `Gesture Ribbon` のドラッグ処理へ応用され、Shift/Option 修飾キーの挙動も同じパターンを踏襲している。
- `array-math-bench.js` の結果を踏まえ、各シーケンサーのランダマイズ処理は最小限の演算で収まるようループ設計が整理されている。
