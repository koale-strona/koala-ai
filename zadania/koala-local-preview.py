"""Local Koala preview with a loopback-only proxy to the Koala Netlify function."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
import json
import webbrowser


PAGE_PATH = Path(__file__).with_name("index.html")
API_URL = "https://koale.netlify.app/.netlify/functions/koala"
MAX_BODY_BYTES = 180_000
PORTS = (8888, 8889, 8890, 8765)


class KoalaLocalPreviewHandler(BaseHTTPRequestHandler):
    server_version = "KoalaLocalPreview/1.0"
    sys_version = ""

    def send_payload(self, status, payload, content_type="application/json; charset=utf-8"):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        if path not in ("/", "/zadania", "/zadania/"):
            self.send_payload(404, b"Nie znaleziono strony.", "text/plain; charset=utf-8")
            return
        try:
            self.send_payload(200, PAGE_PATH.read_bytes(), "text/html; charset=utf-8")
        except OSError:
            self.send_payload(500, b"Nie udalo sie odczytac zadania/index.html.", "text/plain; charset=utf-8")

    def do_OPTIONS(self):
        if self.path != "/.netlify/functions/koala":
            self.send_payload(404, b"Nie znaleziono funkcji.", "text/plain; charset=utf-8")
            return
        self.send_response(204)
        self.send_header("Allow", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_POST(self):
        if self.path != "/.netlify/functions/koala":
            self.send_payload(404, b"Nie znaleziono funkcji.", "text/plain; charset=utf-8")
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            content_length = MAX_BODY_BYTES + 1
        if content_length <= 0 or content_length > MAX_BODY_BYTES:
            self.send_payload(413, json.dumps({"answer": "Żądanie jest puste albo za duże."}).encode("utf-8"))
            return

        body = self.rfile.read(content_length)
        upstream_request = Request(
            API_URL,
            data=body,
            headers={
                "Content-Type": self.headers.get("Content-Type", "application/json"),
                "Accept": "application/json",
                "User-Agent": "KoalaLocalPreview/1.0",
            },
            method="POST",
        )

        try:
            with urlopen(upstream_request, timeout=35) as response:
                response_body = response.read(MAX_BODY_BYTES + 1)
                response_type = response.headers.get("Content-Type", "application/json; charset=utf-8")
                self.send_payload(response.status, response_body[:MAX_BODY_BYTES], response_type)
        except HTTPError as error:
            response_body = error.read(MAX_BODY_BYTES + 1)
            response_type = error.headers.get("Content-Type", "application/json; charset=utf-8")
            self.send_payload(error.code, response_body[:MAX_BODY_BYTES], response_type)
        except (URLError, TimeoutError, OSError):
            message = {
                "answer": "Nie udało się połączyć z funkcją Koali. Sprawdź internet i spróbuj ponownie."
            }
            self.send_payload(502, json.dumps(message, ensure_ascii=False).encode("utf-8"))


class LoopbackPreviewServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    server = None
    for port in PORTS:
        try:
            server = LoopbackPreviewServer(("127.0.0.1", port), KoalaLocalPreviewHandler)
            break
        except OSError:
            continue

    if server is None:
        raise SystemExit("Nie udało się znaleźć wolnego portu localhost.")

    address = f"http://127.0.0.1:{server.server_port}/"
    print(f"Lokalna strona Koali: {address}", flush=True)
    print("Zamknij to okno, aby zatrzymać lokalny serwer.", flush=True)
    webbrowser.open(address)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nZatrzymano lokalny podgląd Koali.", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
