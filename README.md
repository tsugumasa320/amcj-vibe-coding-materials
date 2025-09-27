# AMCJ Vibe Coding Materials

MaxMSP開発・実験プロジェクトのコレクション。MIDIシーケンサー、カスタムUI、AI連携システムを含む総合的なMax 8 v8ui開発環境です。

## プロジェクト概要

このリポジトリは、MaxMSPを使った音楽制作・インタラクティブシステム開発のための実験コードとツールをまとめたものです。AI（Claude）との協調開発により、従来のMaxMSP開発ワークフローを拡張し、動的なパッチ操作やリアルタイム生成を可能にします。

## プロジェクト構成

```
amcj-vibe-coding-materials/
├── ①_MaxMSP-MCP-Server/        # MCP（Model Context Protocol）サーバー
├── ②_v8ui_sequencer/           # 基本v8ui MIDIシーケンサー
└── ③_v8ui_midi-sequencers-plus-ui/  # 統合シーケンサー＋UIコレクション
```

### ①_MaxMSP-MCP-Server
**AIエージェント連携システム**

MaxMSPとClaude（AI）間のリアルタイム通信を実現するMCP（Model Context Protocol）サーバーです。

**システム構成:**
```mermaid
graph TB
    C[Claude Desktop<br/>・AI対話・理解<br/>・意図解釈]
    P[Python Server<br/>・docs.json管理<br/>・MCP機能提供]
    M[MaxMSP Patch<br/>・パッチ操作<br/>・オブジェクト管理]
    
    C <-->|MCP Protocol<br/>JSON-RPC| P
    P <-->|Socket.IO| M
```

**通信シーケンス例（パッチ解析）:**
```mermaid
sequenceDiagram
    participant C as Claude Desktop
    participant P as Python Server
    participant M as MaxMSP Patch
    
    C->>P: "このパッチを解析"
    P->>M: get_objects
    M-->>P: パッチ情報
    P->>P: docs参照
    P-->>C: "cycle~: 440Hz サイン波生成<br/>dac~: 音声出力"
```

**通信シーケンス例（パッチ生成）:**
```mermaid
sequenceDiagram
    participant C as Claude Desktop
    participant P as Python Server
    participant M as MaxMSP Patch
    
    C->>P: "FMシンセ作成"
    P->>P: docs参照
    P->>M: cycle~作成
    P->>M: *~作成
    P->>M: オブジェクト接続
    P-->>C: "シンセ完成"
```

**主な機能:**
- パッチ内オブジェクトの取得・操作
- リアルタイムパラメータ制御  
- AI指示による自動パッチ生成
- Max公式ドキュメントへのアクセス
- パッチ解析・デバッグ支援

**技術構成:**
- MCP Server（Python）
- Socket.IO通信層
- MaxMSP Agent（Node.js + JavaScript）

### ②_v8ui_sequencer
**基本MIDIシーケンサー**
- Max 8 v8ui オブジェクト使用
- JavaScript実装の単体シーケンサー
- 基本的なステップシーケンス機能

### ③_v8ui_midi-sequencers-plus-ui
**統合シーケンサー＋UIライブラリ**
- **10種類のMIDIシーケンサー** - グリッド、ポリリズム、確率系、ユークリッド等
- **10種類のカスタムノブ** - 視覚演出重視の派手なアニメーション付き
- **10種類のカスタムスライダー** - スケール表示・数値バッジ付き
- 全て外部ライブラリ不要の自立型JavaScript
- 共通仕様：bang駆動、0-1正規化値出力、pattr連携対応

## 技術仕様

- **開発環境**: Max 8（v8ui JavaScript）
- **通信**: Socket.IO、MCP（Model Context Protocol）
- **制御方式**: 外部bang駆動、msg_int制御
- **出力形式**: `[note, velocity, step, lane]` 統一フォーマット
- **保存機能**: pattr連携でプリセット対応

## セットアップ・使用方法

### 基本的な使い方
1. Max 8で`v8ui`オブジェクトを作成
2. `@filename`に目的のJSファイルを指定
3. シーケンサーは`metro`→`bang`で駆動
4. `msg_int 1`でリセット

### MCP Server使用
1. `①_MaxMSP-MCP-Server/MaxMSP_Agent/demo.maxpat`でNode.jsサーバー起動
2. MaxパッチでSocket.IO接続
3. AIエージェントからパッチ制御可能

## 開発コンセプト

- **自立型設計**: 外部依存なしで動作
- **視覚的表現**: 音楽的機能と視覚演出の融合
- **AI協調開発**: 人間とAIの協働による創造的プログラミング
- **プロトタイプ志向**: 迅速な実験・検証・反復

## ライセンス・使用条件

オープンソース。MaxMSP開発・音楽制作・教育目的での使用を推奨します。