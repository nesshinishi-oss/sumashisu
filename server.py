#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
スマッシュシスターズ — server.py

静的ファイル配信 + オンライン対戦用 WebSocket サーバー（Python 標準 + websockets）
  * 同じサーバーで index.html などを配信
  * /ws でロビー（ルームコード／クイックマッチ）と対戦リレーを処理
  * 対戦はホストのブラウザが権威シミュレーションを実行し、サーバーは中継のみ

起動:
    python server.py            # http://localhost:8000
    python server.py --port 8080 --host 0.0.0.0
"""

import argparse
import asyncio
import json
import mimetypes
import os
import posixpath
import random
import string
import sys
import time
from pathlib import Path
from urllib.parse import unquote, urlsplit

try:
    from websockets.asyncio.server import serve as ws_serve
    from websockets.datastructures import Headers
    from websockets.exceptions import ConnectionClosed
    from websockets.http11 import Response
except Exception as exc:  # pragma: no cover
    print("websockets パッケージが必要です: pip install websockets", file=sys.stderr)
    raise

BASE_DIR = Path(__file__).resolve().parent
CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # 紛らわしい 0/O/1/I を除外
MAX_PLAYERS = 2
VALID_CHARS = {
    "akane", "mint", "sora", "garnet",
    "yuki", "raika", "marin", "kanade", "lumina", "nox", "flora", "archer",
    "lin", "prima", "chrono", "noa", "titania", "giselle", "kagura", "mira",
}
DEFAULT_CHAR = "akane"

mimetypes.add_type("application/javascript; charset=utf-8", ".js")
mimetypes.add_type("text/css; charset=utf-8", ".css")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("application/json; charset=utf-8", ".json")


def now_ms() -> int:
    return int(time.time() * 1000)


# ---------------------------------------------------------------------------
# ロビー／ルーム管理
# ---------------------------------------------------------------------------
class Client:
    __slots__ = ("ws", "cid", "room", "role", "name", "char_id", "ready", "items", "connected_at")

    def __init__(self, ws, cid: int):
        self.ws = ws
        self.cid = cid
        self.room = None       # Room | None
        self.role = None       # 'host' | 'guest' | None
        self.name = "プレイヤー"
        self.char_id = DEFAULT_CHAR
        self.ready = False
        self.items = True
        self.connected_at = time.time()

    def lobby_info(self) -> dict:
        return {"name": self.name, "charId": self.char_id, "ready": bool(self.ready), "role": self.role, "items": bool(self.items)}


class Room:
    __slots__ = ("code", "clients", "started", "created_at")

    def __init__(self, code: str):
        self.code = code
        self.clients: list[Client] = []
        self.started = False
        self.created_at = time.time()

    def other(self, client: Client):
        for c in self.clients:
            if c is not client:
                return c
        return None

    def is_full(self) -> bool:
        return len(self.clients) >= MAX_PLAYERS


class Hub:
    def __init__(self):
        self.clients: dict[int, Client] = {}
        self.rooms: dict[str, Room] = {}
        self.quick_queue: list[Client] = []
        self.next_cid = 1

    # ---------- 低レベル送信 ----------
    async def send(self, client: Client, obj: dict):
        if client is None:
            return
        try:
            await client.ws.send(json.dumps(obj, ensure_ascii=False, separators=(",", ":")))
        except Exception:
            pass

    async def send_error(self, client: Client, code: str, message: str):
        await self.send(client, {"type": "error", "code": code, "message": message})

    # ---------- ルーム生成・参加・退出 ----------
    def new_code(self) -> str:
        for _ in range(200):
            code = "".join(random.choice(CODE_ALPHABET) for _ in range(4))
            if code not in self.rooms:
                return code
        raise RuntimeError("room code exhausted")

    def clean_name(self, raw) -> str:
        name = str(raw or "").strip()
        # 制御文字を除去し、長すぎる名前を切り詰める
        name = "".join(ch for ch in name if ch.isprintable()).strip()
        if not name:
            name = "プレイヤー"
        return name[:12]

    def clean_char(self, raw) -> str:
        c = str(raw or "").strip().lower()
        if c == "auto":
            return "auto"
        return c if c in VALID_CHARS else DEFAULT_CHAR

    async def leave_room(self, client: Client, notify: bool = True):
        room = client.room
        if not room:
            return
        other = room.other(client)
        room.clients = [c for c in room.clients if c is not client]
        client.room = None
        client.role = None
        client.ready = False
        if other is not None:
            # 片方が抜けたらルームは解散（再戦・再入室は新規ルームで）
            other.room = None
            other.role = None
            other.ready = False
            if notify:
                await self.send(other, {"type": "peerLeft"})
        if room.code in self.rooms:
            del self.rooms[room.code]

    async def join_room(self, client: Client, room: Room, role: str):
        if client.room is not None:
            await self.leave_room(client, notify=True)
        if client in self.quick_queue:
            self.quick_queue.remove(client)
        room.clients.append(client)
        client.room = room
        client.role = role
        client.ready = False

    async def handle_create(self, client: Client, msg: dict):
        if client.room is not None:
            await self.leave_room(client)
        if client in self.quick_queue:
            self.quick_queue.remove(client)
        code = self.new_code()
        room = Room(code)
        self.rooms[code] = room
        client.name = self.clean_name(msg.get("name"))
        client.char_id = self.clean_char(msg.get("charId"))
        await self.join_room(client, room, "host")
        await self.send(client, {
            "type": "joined", "role": "host", "room": code, "cid": client.cid,
            "you": client.lobby_info(), "peer": None,
        })

    async def handle_join(self, client: Client, msg: dict):
        if client.room is not None:
            await self.leave_room(client)
        if client in self.quick_queue:
            self.quick_queue.remove(client)
        code = str(msg.get("room") or "").strip().upper()
        room = self.rooms.get(code)
        if room is None:
            await self.send_error(client, "not_found", "そのルームコードは見つかりませんでした。")
            return
        if room.is_full():
            await self.send_error(client, "full", "そのルームは満員です。")
            return
        client.name = self.clean_name(msg.get("name"))
        client.char_id = self.clean_char(msg.get("charId"))
        host = room.clients[0] if room.clients else None
        await self.join_room(client, room, "guest")
        room.started = False
        host.ready = False
        await self.send(client, {
            "type": "joined", "role": "guest", "room": code, "cid": client.cid,
            "you": client.lobby_info(), "peer": host.lobby_info() if host else None,
        })
        if host is not None:
            await self.send(host, {"type": "peer", "peer": client.lobby_info(), "room": code})

    async def handle_quick(self, client: Client, msg: dict):
        if client.room is not None:
            await self.leave_room(client)
        client.name = self.clean_name(msg.get("name"))
        client.char_id = self.clean_char(msg.get("charId"))
        client.ready = False
        # 待機中の有効な相手を探す
        waiting = None
        while self.quick_queue:
            cand = self.quick_queue.pop(0)
            if cand is client:
                continue
            if cand.ws.state.name != "OPEN" or cand.room is not None:
                continue
            waiting = cand
            break
        if waiting is None:
            if client not in self.quick_queue:
                self.quick_queue.append(client)
                await self.send(client, {"type": "queued", "position": len(self.quick_queue)})
            return
        # ペア成立：待っていた方をホスト、後から来た方をゲストにする
        code = self.new_code()
        room = Room(code)
        self.rooms[code] = room
        await self.join_room(waiting, room, "host")
        await self.join_room(client, room, "guest")
        await self.send(waiting, {
            "type": "joined", "role": "host", "room": code, "cid": waiting.cid, "quick": True,
            "you": waiting.lobby_info(), "peer": client.lobby_info(),
        })
        await self.send(client, {
            "type": "joined", "role": "guest", "room": code, "cid": client.cid, "quick": True,
            "you": client.lobby_info(), "peer": waiting.lobby_info(),
        })

    async def handle_lobby(self, client: Client, msg: dict):
        room = client.room
        if room is None:
            return
        if "name" in msg:
            client.name = self.clean_name(msg.get("name"))
        if "charId" in msg:
            client.char_id = self.clean_char(msg.get("charId"))
        if "ready" in msg:
            # ホストは常に開始可能なので ready はゲストのみ保持
            client.ready = bool(msg.get("ready")) if client.role == "guest" else False
        if "items" in msg:
            client.items = bool(msg.get("items"))
        other = room.other(client)
        if other is not None:
            await self.send(other, {"type": "lobby", "peer": client.lobby_info()})
        # 送信者にも正規化後の状態を返す
        await self.send(client, {"type": "lobbyAck", "you": client.lobby_info()})

    async def handle_start(self, client: Client, msg: dict):
        room = client.room
        if room is None or client.role != "host":
            await self.send_error(client, "not_host", "ホストのみ開始できます。")
            return
        other = room.other(client)
        if other is None:
            await self.send_error(client, "no_peer", "対戦相手がまだ参加していません。")
            return
        room.started = True
        payload = dict(msg)
        payload["type"] = "start"
        payload["room"] = room.code
        await self.send(other, payload)

    async def handle_relay(self, client: Client, msg: dict):
        room = client.room
        if room is None:
            return
        other = room.other(client)
        if other is None:
            return
        msg["from"] = client.role
        await self.send(other, msg)

    async def handle_rematch_req(self, client: Client, msg: dict):
        room = client.room
        if room is None:
            return
        other = room.other(client)
        if other is not None:
            await self.send(other, {"type": "rematchReq", "from": client.role})

    # ---------- 切断 ----------
    async def disconnect(self, client: Client):
        if client in self.quick_queue:
            self.quick_queue.remove(client)
        await self.leave_room(client, notify=True)
        self.clients.pop(client.cid, None)

    async def handle_message(self, client: Client, msg: dict):
        t = msg.get("type")
        if t == "ping":
            await self.send(client, {"type": "pong", "t": msg.get("t"), "now": now_ms()})
        elif t == "create":
            await self.handle_create(client, msg)
        elif t == "join":
            await self.handle_join(client, msg)
        elif t == "quick":
            await self.handle_quick(client, msg)
        elif t == "cancelQuick":
            if client in self.quick_queue:
                self.quick_queue.remove(client)
            await self.send(client, {"type": "quickCanceled"})
        elif t == "lobby":
            await self.handle_lobby(client, msg)
        elif t == "start":
            await self.handle_start(client, msg)
        elif t == "rematchReq":
            await self.handle_rematch_req(client, msg)
        elif t == "leave":
            if client in self.quick_queue:
                self.quick_queue.remove(client)
            await self.leave_room(client, notify=True)
            await self.send(client, {"type": "left"})
        elif t in ("in", "snap", "input", "state", "dirty"):
            await self.handle_relay(client, msg)
        elif t == "hello":
            await self.send(client, {
                "type": "welcome", "cid": client.cid, "serverTime": now_ms(),
                "players": len(self.clients), "rooms": len(self.rooms),
            })
        else:
            await self.send_error(client, "bad_type", "不明なメッセージ種別です。")


HUB = Hub()


async def ws_handler(ws):
    client = Client(ws, HUB.next_cid)
    HUB.next_cid += 1
    HUB.clients[client.cid] = client
    try:
        await HUB.send(client, {"type": "welcome", "cid": client.cid, "serverTime": now_ms()})
        async for raw in ws:
            try:
                msg = json.loads(raw)
            except Exception:
                continue
            if not isinstance(msg, dict):
                continue
            try:
                await HUB.handle_message(client, msg)
            except Exception as exc:  # 1メッセージの失敗で接続を落とさない
                print(f"[ws] message error: {exc!r}", file=sys.stderr)
    except ConnectionClosed:
        pass
    except Exception as exc:
        print(f"[ws] connection error: {exc!r}", file=sys.stderr)
    finally:
        try:
            await HUB.disconnect(client)
        except Exception:
            pass


# ---------------------------------------------------------------------------
# 静的ファイル配信
# ---------------------------------------------------------------------------
def guess_type(path: Path) -> str:
    ctype, _ = mimetypes.guess_type(str(path))
    if not ctype:
        ctype = "application/octet-stream"
    if ctype.startswith("text/") or ctype.startswith("application/javascript") or ctype.startswith("application/json"):
        if "charset" not in ctype:
            ctype += "; charset=utf-8"
    return ctype


def make_response(status: int, reason: str, ctype: str, body: bytes, extra: dict | None = None) -> Response:
    headers = Headers()
    headers["Content-Type"] = ctype
    headers["Content-Length"] = str(len(body))
    headers["Cache-Control"] = "no-store"
    headers["X-Content-Type-Options"] = "nosniff"
    if extra:
        for k, v in extra.items():
            headers[k] = v
    return Response(status, reason, headers, body)


def serve_static(connection, request) -> Response:
    # websockets 16 では process_request(connection, request) の2引数で呼ばれる
    path = urlsplit(request.path).path
    if path == "/ws":
        return None  # WebSocket ハンドシェイクへ進む
    if path == "/health":
        body = json.dumps({
            "ok": True, "rooms": len(HUB.rooms), "queue": len(HUB.quick_queue),
            "players": len(HUB.clients), "time": now_ms(),
        }).encode("utf-8")
        return make_response(200, "OK", "application/json; charset=utf-8", body)
    if path == "/api/status":
        body = json.dumps({"ok": True, "rooms": len(HUB.rooms), "queue": len(HUB.quick_queue), "players": len(HUB.clients)}).encode("utf-8")
        return make_response(200, "OK", "application/json; charset=utf-8", body, {"Access-Control-Allow-Origin": "*"})

    decoded = unquote(path)
    # パストラバーサル防止のため posix パスとして正規化
    norm = posixpath.normpath("/" + decoded).lstrip("/")
    if decoded.endswith("/") or norm == "":
        norm = (norm + "/index.html").lstrip("/") if norm else "index.html"
    target = (BASE_DIR / norm).resolve()
    try:
        rel = target.relative_to(BASE_DIR)
    except ValueError:
        return make_response(403, "Forbidden", "text/plain; charset=utf-8", "403 Forbidden".encode("utf-8"))
    # ソースコード・隠しファイルは配信しない
    if any(part.startswith(".") for part in rel.parts) or target.suffix.lower() in {".py", ".pyc", ".bat", ".ps1", ".sh", ".cmd"}:
        return make_response(404, "Not Found", "text/plain; charset=utf-8", "404 Not Found".encode("utf-8"))
    if target.is_dir():
        target = target / "index.html"
    if not target.is_file():
        return make_response(404, "Not Found", "text/plain; charset=utf-8", "404 Not Found".encode("utf-8"))
    try:
        data = target.read_bytes()
    except OSError:
        return make_response(500, "Internal Server Error", "text/plain; charset=utf-8", b"500")
    return make_response(200, "OK", guess_type(target), data)


# ---------------------------------------------------------------------------
# エントリーポイント
# ---------------------------------------------------------------------------
async def main_async(host: str, port: int):
    async with ws_serve(ws_handler, host, port, process_request=serve_static, max_size=2 * 1024 * 1024, ping_interval=20, ping_timeout=20) as server:
        sockets = getattr(server, "sockets", None)
        bound = sockets[0].getsockname() if sockets else (host, port)
        print("=" * 58)
        print(" スマッシュシスターズ オンラインサーバー")
        print(f" ローカル:   http://localhost:{bound[1]}/")
        if host in ("0.0.0.0", "::"):
            print(f" 待受:       {host}:{bound[1]}  (同じLAN内の端末から接続可能)")
            print(f" オンライン: このPCのLAN IP + :{bound[1]} をブラウザで開いてください")
        print(" 終了するには Ctrl+C")
        print("=" * 58)
        await asyncio.Future()


def main():
    parser = argparse.ArgumentParser(description="スマッシュシスターズ サーバー")
    parser.add_argument("--host", default=os.environ.get("HOST", "0.0.0.0"), help="待ち受けホスト (default: 0.0.0.0)")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8000")), help="待ち受けポート (default: 8000)")
    args = parser.parse_args()
    try:
        asyncio.run(main_async(args.host, args.port))
    except KeyboardInterrupt:
        print("\nサーバーを停止しました。")


if __name__ == "__main__":
    main()
