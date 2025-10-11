# AMCJ Vibe Coding Materials

**AMCJ #067 Max × Vibe Coding - AIで広がるMax制作 - 配布資料**

## プロジェクト概要

AMCJ #067「Max × Vibe Coding - AIで広がるMax制作」での配布資料として、MaxMSPを使った音楽制作・インタラクティブシステム開発のための実験コードとツールをまとめたものです。AI（Claude）との協調開発により、従来のMaxMSP開発ワークフローを拡張し、動的なパッチ操作やリアルタイム生成を可能にします。

## プロジェクト構成

```
amcj-vibe-coding-materials/
├── 1_MaxMSP-MCP-Server/        # MCP（Model Context Protocol）サーバー
├── 2_v8ui_sequencer/           # 基本v8ui MIDIシーケンサー
└── 3_v8ui_midi-sequencers-plus-ui/  # 統合シーケンサー＋UIコレクション
```

### ①_MaxMSP-MCP-Server
**AIエージェント連携システム**

MaxMSPとClaude（AI）間のリアルタイム通信を実現するMCP（Model Context Protocol）サーバーです。

**システム構成:**
```mermaid
graph TB
    C["Claude Desktop<br/>・AI対話・理解<br/>・意図解釈"]
    P["Python Server<br/>・docs.json管理<br/>・MCP機能提供"]
    M["MaxMSP Patch<br/>(Node.js Agent)<br/>・パッチ操作<br/>・オブジェクト管理"]

    C <-->|"MCP Protocol<br/>JSON-RPC"| P
    P <-->|"Socket.IO"| M
```

**通信シーケンス例（パッチ解析）:**
```mermaid
sequenceDiagram
    participant U as User
    participant C as Claude Desktop
    participant P as Python Server
    participant M as Max Patch (Node.js)
    
    U->>C: "このパッチを解析して"
    C->>P: get_objects_in_patch要求
    Note over P: MCPツール実行
    P->>M: get_objects_in_patch<br/>{request_id: "123"}
    Note over M: パッチ内を走査<br/>p.getobject(i) で全オブジェクト取得
    M-->>P: オブジェクトリスト<br/>[{class:"cycle~", varname:"osc1"},<br/> {class:"dac~", varname:"out"}]
    Note over P: docs.json参照
    P->>P: get_object_doc("cycle~")<br/>get_object_doc("dac~")
    Note over P: ドキュメント解析<br/>機能・用途を理解
    P-->>C: 解析データ返却
    C-->>U: "解析結果:<br/>cycle~(440Hz): サイン波オシレーター<br/>dac~: デジタル-アナログ変換器<br/>シンプルなトーン生成パッチです"
```

**通信シーケンス例（パッチ生成）:**
```mermaid
sequenceDiagram
    participant U as User
    participant C as Claude Desktop
    participant P as Python Server
    participant M as Max Patch (Node.js)
    
    U->>C: "FMシンセサイザーを作って"
    C->>P: 仕様確認とオブジェクト作成要求
    Note over P: 必要オブジェクトの仕様確認
    P->>P: get_object_doc("cycle~")<br/>get_object_doc("*~")<br/>get_object_doc("dac~")
    Note over P: キャリア周波数440Hz<br/>モジュレーター設計
    P->>M: add_max_object<br/>{obj_type:"cycle~", position:[100,100],<br/> args:[440], varname:"carrier"}
    Note over M: p.newdefault(100,100,"cycle~",[440])<br/>carrier.varname = "carrier"
    M-->>P: オブジェクト作成完了
    P->>M: add_max_object<br/>{obj_type:"cycle~", position:[100,200],<br/> args:[110], varname:"modulator"}
    M-->>P: オブジェクト作成完了
    P->>M: add_max_object<br/>{obj_type:"*~", position:[200,150],<br/> varname:"mult"}
    M-->>P: オブジェクト作成完了
    P->>M: add_max_object<br/>{obj_type:"dac~", position:[300,150],<br/> varname:"output"}
    M-->>P: オブジェクト作成完了
    Note over P: 接続フェーズ開始
    P->>M: connect_max_objects<br/>{src:"modulator", outlet:0,<br/> dst:"mult", inlet:1}
    Note over M: モジュレーター → 乗算器
    P->>M: connect_max_objects<br/>{src:"carrier", outlet:0,<br/> dst:"mult", inlet:0}
    Note over M: キャリア → 乗算器
    P->>M: connect_max_objects<br/>{src:"mult", outlet:0,<br/> dst:"output", inlet:0}
    Note over M: 乗算器 → DAC左チャンネル
    P->>M: connect_max_objects<br/>{src:"mult", outlet:0,<br/> dst:"output", inlet:1}
    Note over M: 乗算器 → DAC右チャンネル
    P-->>C: 作成完了通知
    C-->>U: "FMシンセサイザー完成！<br/>carrier(440Hz) + modulator(110Hz)<br/>を乗算してFM音源を構築しました"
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

### MCP Server事前セットアップ
1. Python 3.8+ と npm が使える環境を用意し、`cd 1_MaxMSP-MCP-Server` へ移動
2. 任意の仮想環境を作成（例：`uv venv` または `python -m venv .venv`）して有効化
3. `uv pip install -r requirements.txt`（uvを使わない場合は `pip install -r requirements.txt`）でPython依存を導入
4. 使用するMCPクライアントに合わせて `python install.py --client claude` などを実行し、クライアント側にサーバー設定を登録
5. `MaxMSP_Agent` ディレクトリで `npm install`（Maxパッチ内の `script npm install` でも可）を一度実行してSocket.IO依存をインストール

### 基本的な使い方
1. Max 8で`v8ui`オブジェクトを作成
2. `@filename`に目的のJSファイルを指定
3. シーケンサーは`metro`→`bang`で駆動
4. `msg_int 1`でリセット

### MCP Server使用
1. `1_MaxMSP-MCP-Server/MaxMSP_Agent/demo.maxpat` を開き、1枚目のタブで `script npm version` → `script npm install` → `script start` の順にクリックしてNodeエージェントを起動
2. Python側でMCPクライアント経由の接続を確認（例：Claude Desktop を起動し対象サーバーを選択）
3. MaxパッチでSocket.IO接続が確立すると、AIエージェントからパッチ制御が可能
4. 詳細なワークフローやトラブルシュートは `1_MaxMSP-MCP-Server/README.md` を参照

## 開発コンセプト

- **自立型設計**: 外部依存なしで動作
- **視覚的表現**: 音楽的機能と視覚演出の融合
- **AI協調開発**: 人間とAIの協働による創造的プログラミング
- **プロトタイプ志向**: 迅速な実験・検証・反復

## ライセンス・使用条件

オープンソース。MaxMSP開発・音楽制作・教育目的での使用を推奨します。
