"""Local Koala preview using the repository's own Koala function code."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import shutil
import subprocess
import webbrowser


PAGE_PATH = Path(__file__).with_name("index.html")
KOALA_PAGE_PATH = Path(__file__).with_name("koala.html")
REPO_ROOT = PAGE_PATH.parent.parent
MAX_BODY_BYTES = 180_000
PORTS = (8888, 8889, 8890, 8765)
NODE_HANDLER_SCRIPT = r'''
import handler from "./netlify/functions/koala.mjs";
let body = "";
for await (const chunk of process.stdin) body += chunk;
try {
  const request = new Request("http://127.0.0.1/.netlify/functions/koala", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body
  });
  const response = await handler(request);
  process.stdout.write(JSON.stringify({
    status: response.status,
    contentType: response.headers.get("content-type") || "application/json; charset=utf-8",
    body: await response.text()
  }));
} catch (error) {
  process.stderr.write(String(error?.stack || error));
  process.exitCode = 1;
}
'''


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
        if path in ("/koala", "/koala/"):
            page_path = KOALA_PAGE_PATH
        elif path in ("/", "/zadania", "/zadania/"):
            page_path = PAGE_PATH
        else:
            self.send_payload(404, b"Nie znaleziono strony.", "text/plain; charset=utf-8")
            return
        try:
            self.send_payload(200, page_path.read_bytes(), "text/html; charset=utf-8")
        except OSError:
            self.send_payload(500, b"Nie udalo sie odczytac lokalnej strony.", "text/plain; charset=utf-8")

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
        node_path = shutil.which("node")
        if not node_path:
            message = {"answer": "Do lokalnego silnika Koali potrzebny jest Node.js."}
            self.send_payload(503, json.dumps(message, ensure_ascii=False).encode("utf-8"))
            return
        try:
            result = subprocess.run(
                [node_path, "--input-type=module", "-e", NODE_HANDLER_SCRIPT],
                input=body,
                capture_output=True,
                timeout=25,
                cwd=REPO_ROOT,
                check=False,
            )
            if result.returncode != 0:
                raise RuntimeError(result.stderr.decode("utf-8", errors="replace")[:1200])
            envelope = json.loads(result.stdout.decode("utf-8"))
            response_body = str(envelope.get("body", "{}")).encode("utf-8")[:MAX_BODY_BYTES]
            response_type = envelope.get("contentType", "application/json; charset=utf-8")
            self.send_payload(int(envelope.get("status", 200)), response_body, response_type)
        except subprocess.TimeoutExpired:
            message = {"answer": "Koala potrzebuje więcej czasu. Spróbuj krótszego pytania."}
            self.send_payload(504, json.dumps(message, ensure_ascii=False).encode("utf-8"))
        except (OSError, RuntimeError, json.JSONDecodeError, ValueError):
            message = {"answer": "Lokalny silnik Koali nie uruchomił się poprawnie. Sprawdź Node.js i spróbuj ponownie."}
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
    print(f"Lokalna strona Koali: {address}koala", flush=True)
    print("Zamknij to okno, aby zatrzymać lokalny serwer.", flush=True)
    webbrowser.open(address + "koala")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nZatrzymano lokalny podgląd Koali.", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
