#!/usr/bin/env python3
"""Local test server that mirrors the static Vercel response headers."""

from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path


class PortfolioHandler(SimpleHTTPRequestHandler):
    extra_headers = ()

    def end_headers(self):
        for key, value in self.extra_headers:
            self.send_header(key, value)
        super().end_headers()


def main():
    parser = ArgumentParser()
    parser.add_argument("--port", type=int, default=4173)
    parser.add_argument("--directory", default=".")
    args = parser.parse_args()

    root = Path(args.directory).resolve()
    config = json.loads((root / "vercel.json").read_text(encoding="utf-8"))
    headers = []
    for rule in config.get("headers", []):
        for item in rule.get("headers", []):
            headers.append((item["key"], item["value"]))
    PortfolioHandler.extra_headers = tuple(headers)

    handler = partial(PortfolioHandler, directory=str(root))
    server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    print(f"Serving {root} on http://127.0.0.1:{args.port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
