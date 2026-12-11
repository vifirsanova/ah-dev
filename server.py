#!/usr/bin/env python3
"""
АркХаб — статический сайт + серверная часть для формы заявки.

Стек: только стандартная библиотека Python 3 (http.server / socketserver),
без внешних зависимостей — достаточно `python3 server.py`.

Что делает сервер:
  * раздаёт статику из ./                       (index.html, assets/**, data/**)
  * POST /api/lead      — приём заявки из формы «Запросите демонстрацию»
  * GET  /api/health    — проверка живости сервиса
  * GET  /api/leads     — последние заявки (только с Bearer-токеном ADMIN_TOKEN)

Заявки сохраняются в data/leads.jsonl (по одной JSON-записи на строку)
и дополнительно уходят на LEAD_EMAIL, если задан SMTP.

Переменные окружения:
  HOST=0.0.0.0  PORT=8000  ADMIN_TOKEN=<секрет>
  LEAD_EMAIL=vifirsanova@gmail.com
  SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASSWORD  (необязательно)

Запуск:  python3 server.py
"""

import json
import os
import re
import smtplib
import threading
import time
import uuid
from datetime import datetime, timezone
from email.message import EmailMessage
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
LEADS_FILE = os.path.join(DATA_DIR, "leads.jsonl")

HOST = os.environ.get("HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "8000"))
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "")
LEAD_EMAIL = os.environ.get("LEAD_EMAIL", "vifirsanova@gmail.com")

MAX_BODY_BYTES = 16 * 1024
RATE_LIMIT_WINDOW = 60          # секунд
RATE_LIMIT_MAX = 5              # заявок с одного IP за окно

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$")

_write_lock = threading.Lock()
_rate_buckets = {}
_rate_lock = threading.Lock()


# --------------------------------------------------------------------------- #
#  Хранилище и уведомления
# --------------------------------------------------------------------------- #

def save_lead(lead: dict) -> None:
    os.makedirs(DATA_DIR, exist_ok=True)
    line = json.dumps(lead, ensure_ascii=False) + "\n"
    with _write_lock:
        with open(LEADS_FILE, "a", encoding="utf-8") as fh:
            fh.write(line)
            fh.flush()
            os.fsync(fh.fileno())


def read_leads(limit: int = 50):
    if not os.path.exists(LEADS_FILE):
        return []
    with _write_lock:
        with open(LEADS_FILE, encoding="utf-8") as fh:
            rows = [json.loads(l) for l in fh if l.strip()]
    return rows[-limit:][::-1]


def notify_by_email(lead: dict) -> None:
    """Отправка заявки на почту. Молча выходит, если SMTP не настроен."""
    host = os.environ.get("SMTP_HOST")
    if not host:
        return
    try:
        msg = EmailMessage()
        msg["Subject"] = f"АркХаб: заявка с сайта — {lead['name']} ({lead['company']})"
        msg["From"] = os.environ.get("SMTP_FROM", os.environ.get("SMTP_USER", "noreply@localhost"))
        msg["To"] = LEAD_EMAIL
        msg["Reply-To"] = lead["email"]
        msg.set_content(
            "Новая заявка с сайта АркХаб\n\n"
            f"Имя:            {lead['name']}\n"
            f"Почта:          {lead['email']}\n"
            f"Компания:       {lead['company']}\n"
            f"Размер команды: {lead['team_size']}\n"
            f"Комментарий:    {lead['message'] or '—'}\n\n"
            f"ID: {lead['id']}\n"
            f"Время (UTC): {lead['created_at']}\n"
        )
        port = int(os.environ.get("SMTP_PORT", "587"))
        with smtplib.SMTP(host, port, timeout=10) as smtp:
            smtp.starttls()
            user = os.environ.get("SMTP_USER")
            if user:
                smtp.login(user, os.environ.get("SMTP_PASSWORD", ""))
            smtp.send_message(msg)
    except Exception as exc:  # noqa: BLE001 — заявка уже сохранена локально
        print(f"[lead] SMTP error: {exc!r}")


def rate_limited(ip: str) -> bool:
    now = time.time()
    with _rate_lock:
        bucket = [t for t in _rate_buckets.get(ip, []) if now - t < RATE_LIMIT_WINDOW]
        if len(bucket) >= RATE_LIMIT_MAX:
            _rate_buckets[ip] = bucket
            return True
        bucket.append(now)
        _rate_buckets[ip] = bucket
        return False


# --------------------------------------------------------------------------- #
#  Валидация
# --------------------------------------------------------------------------- #

def clean(value, limit: int) -> str:
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", str(value or "")).strip()[:limit]


def validate(payload: dict):
    """Возвращает (lead, errors)."""
    lead = {
        "name": clean(payload.get("name"), 80),
        "email": clean(payload.get("email"), 120).lower(),
        "company": clean(payload.get("company"), 120),
        "team_size": clean(payload.get("team_size"), 40),
        "message": clean(payload.get("message"), 2000),
    }
    errors = {}
    if len(lead["name"]) < 2:
        errors["name"] = "Укажите имя (минимум 2 символа)."
    if not EMAIL_RE.match(lead["email"]):
        errors["email"] = "Укажите корректный адрес электронной почты."
    if len(lead["company"]) < 2:
        errors["company"] = "Укажите название компании."
    if lead["team_size"] not in {"1–10", "11–50", "51–200", "200+"}:
        errors["team_size"] = "Выберите размер команды из списка."
    return lead, errors


# --------------------------------------------------------------------------- #
#  HTTP
# --------------------------------------------------------------------------- #

class ArkHubHandler(SimpleHTTPRequestHandler):

    server_version = "ArkHub/1.0"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    # -- helpers ----------------------------------------------------------- #
    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def _client_ip(self) -> str:
        fwd = self.headers.get("X-Forwarded-For", "")
        return (fwd.split(",")[0].strip() if fwd else self.client_address[0]) or "unknown"

    def _read_json(self):
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return None, "Некорректная длина тела запроса."
        if length <= 0:
            return None, "Пустой запрос."
        if length > MAX_BODY_BYTES:
            return None, "Слишком большой запрос."
        raw = self.rfile.read(length)
        try:
            payload = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None, "Ожидается JSON."
        if not isinstance(payload, dict):
            return None, "Ожидается JSON-объект."
        return payload, None

    def end_headers(self):
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        super().end_headers()

    # -- routing ----------------------------------------------------------- #
    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/health":
            return self._send_json(200, {"ok": True, "service": "arkhub", "time": _now()})
        if path == "/api/leads":
            token = ""
            auth = self.headers.get("Authorization", "")
            if auth.startswith("Bearer "):
                token = auth[7:].strip()
            if not ADMIN_TOKEN or token != ADMIN_TOKEN:
                return self._send_json(401, {"ok": False, "error": "Требуется авторизация."})
            return self._send_json(200, {"ok": True, "leads": read_leads()})
        if path == "/":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        path = urlparse(self.path).path
        if path != "/api/lead":
            return self._send_json(404, {"ok": False, "error": "Не найдено."})

        if rate_limited(self._client_ip()):
            return self._send_json(429, {"ok": False, "error": "Слишком много заявок. Попробуйте через минуту."})

        payload, err = self._read_json()
        if err:
            return self._send_json(400, {"ok": False, "error": err})

        # Honeypot: скрытое поле, которое заполняют только боты.
        if clean(payload.get("website"), 100):
            return self._send_json(200, {"ok": True, "id": None})  # тихо игнорируем

        lead, errors = validate(payload)
        if errors:
            return self._send_json(422, {"ok": False, "error": "Проверьте поля формы.", "fields": errors})

        lead["id"] = uuid.uuid4().hex
        lead["created_at"] = _now()
        lead["ip"] = self._client_ip()
        lead["user_agent"] = clean(self.headers.get("User-Agent"), 300)

        try:
            save_lead(lead)
        except OSError as exc:
            print(f"[lead] save error: {exc!r}")
            return self._send_json(500, {"ok": False, "error": "Не удалось сохранить заявку."})

        threading.Thread(target=notify_by_email, args=(lead,), daemon=True).start()
        print(f"[lead] {lead['id']} · {lead['name']} · {lead['email']} · {lead['company']}")
        return self._send_json(201, {"ok": True, "id": lead["id"]})

    def log_message(self, fmt, *args):
        print(f"{self.address_string()} — {fmt % args}")


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main() -> None:
    os.makedirs(DATA_DIR, exist_ok=True)
    httpd = Server((HOST, PORT), ArkHubHandler)
    print(f"АркХаб запущен на http://{HOST}:{PORT}")
    print(f"Заявки сохраняются в {LEADS_FILE}")
    print(f"Уведомления о заявках: {LEAD_EMAIL}" if LEAD_EMAIL else "Уведомления отключены")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nОстановка сервера.")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
