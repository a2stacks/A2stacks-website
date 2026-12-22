"""Serve only generated files. Serverless functions run separately."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Static(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory="dist/public")

    def translate_path(self, path):
        target = Path(super().translate_path(path))
        return str(target / "index.html" if target.is_dir() else target)


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 4173), Static).serve_forever()
