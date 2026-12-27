#!/usr/bin/env python3
"""AWS Club contact backend.

Receives the "Get in touch" form (POST /api/contact, JSON: name, email, message)
and emails it to the club. Uses only the Python standard library.

Configuration (environment variables):
  SMTP_USER      Gmail address that sends the mail (required)
  SMTP_PASSWORD  Gmail App Password for SMTP_USER (required)
  TO_EMAIL       Where messages are delivered (default: paulbhageeratha7@gmail.com)
  SMTP_HOST      default smtp.gmail.com
  SMTP_PORT      default 587
  ALLOWED_ORIGIN Website origin allowed to call this API (default: *)
  PORT           default 8000
"""
import json
import os
import re
import smtplib
import ssl
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.environ.get("SMTP_PORT", "587"))
SMTP_USER = os.environ.get("SMTP_USER", "")
SMTP_PASSWORD = os.environ.get("SMTP_PASSWORD", "")
TO_EMAIL = os.environ.get("TO_EMAIL", "paulbhageeratha7@gmail.com")
ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*")
PORT = int(os.environ.get("PORT", "8000"))

MAX_LEN = {"name": 100, "email": 200, "message": 3000}
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MAX_BODY_BYTES = 20000


def validate(data):
    """Return (clean_fields, None) or (None, error_message)."""
    if not isinstance(data, dict):
        return None, "invalid data"
    clean = {}
    for field, limit in MAX_LEN.items():
        value = str(data.get(field, "")).strip()
        if not value:
            return None, f"{field} is required"
        if len(value) > limit:
            return None, f"{field} is too long"
        if field in ("name", "email") and re.search(r"[\r\n]", value):
            return None, f"{field} is invalid"
        clean[field] = value
    if not EMAIL_RE.match(clean["email"]):
        return None, "email is not valid"
    return clean, None


def build_message(d):
    msg = EmailMessage()
    msg["Subject"] = f"AWS Club contact from {d['name']}"
    msg["From"] = SMTP_USER
    msg["To"] = TO_EMAIL
    msg["Reply-To"] = d["email"]
    msg.set_content(
        f"Name: {d['name']}\nEmail: {d['email']}\n\nMessage:\n{d['message']}\n"
    )
    return msg


def send_email(d):
    msg = build_message(d)
    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=20) as smtp:
        smtp.starttls(context=ssl.create_default_context())
        smtp.login(SMTP_USER, SMTP_PASSWORD)
        smtp.send_message(msg)


class Handler(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _json(self, code, payload):
        body = json.dumps(payload).encode()
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_POST(self):
        if self.path != "/api/contact":
            return self._json(404, {"ok": False, "error": "not found"})
        length = int(self.headers.get("Content-Length", 0) or 0)
        if length > MAX_BODY_BYTES:
            return self._json(413, {"ok": False, "error": "request too large"})
        try:
            data = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            return self._json(400, {"ok": False, "error": "invalid JSON"})
        clean, error = validate(data)
        if error:
            return self._json(400, {"ok": False, "error": error})
        try:
            send_email(clean)
        except Exception as exc:  # keep details in the server log, not the response
            print("send failed:", exc)
            return self._json(502, {"ok": False, "error": "could not send email"})
        self._json(200, {"ok": True})

    def log_message(self, fmt, *args):
        print("%s - %s" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    if not SMTP_USER or not SMTP_PASSWORD:
        raise SystemExit("Set SMTP_USER and SMTP_PASSWORD before starting the server.")
    print(f"Contact API on port {PORT}, sending to {TO_EMAIL}")
    ThreadingHTTPServer(("", PORT), Handler).serve_forever()
