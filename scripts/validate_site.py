#!/usr/bin/env python3
"""Lightweight, dependency-free checks for the static portfolio."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote
import sys

ROOT = Path(__file__).resolve().parents[1]
PAGES = [ROOT / "index.html", ROOT / "resume.html"]


class AuditParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.duplicates = []
        self.references = []
        self.image_errors = []
        self.tags = []
        self.has_viewport = False
        self.has_title = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.append(tag)
        element_id = attrs.get("id")
        if element_id:
            if element_id in self.ids:
                self.duplicates.append(element_id)
            self.ids.add(element_id)

        if tag in ("a", "link", "script", "img", "source"):
            for key in ("href", "src"):
                value = attrs.get(key)
                if value:
                    self.references.append((tag, key, value))

        if tag == "img" and not attrs.get("alt", "").strip():
            self.image_errors.append("img element is missing descriptive alt text")

        if tag == "meta" and attrs.get("name", "").lower() == "viewport":
            self.has_viewport = True

    def handle_endtag(self, tag):
        if tag == "title":
            self.has_title = True


def fail(message):
    print("FAIL:", message)
    return False


def main():
    ok = True
    page_parsers = {}

    for page in PAGES:
        if not page.exists():
            ok = fail(f"missing page: {page.relative_to(ROOT)}") and ok
            continue
        parser = AuditParser()
        parser.feed(page.read_text(encoding="utf-8"))
        parser.close()
        page_parsers[page.resolve()] = parser

        if not parser.has_viewport:
            ok = fail(f"{page.name}: missing viewport meta") and ok
        if not parser.duplicates:
            print(f"PASS: {page.name}: no duplicate IDs")
        else:
            ok = fail(f"{page.name}: duplicate IDs {parser.duplicates}") and ok
        if parser.image_errors:
            ok = fail(f"{page.name}: {'; '.join(parser.image_errors)}") and ok

        for tag, attr, raw in parser.references:
            parsed = urlparse(raw)
            if parsed.scheme or raw.startswith("//"):
                if parsed.scheme.lower() == "javascript":
                    ok = fail(f"{page.name}: javascript URL is not allowed") and ok
                continue

            target_path = unquote(parsed.path)
            if not target_path:
                target = page
            elif target_path.startswith("/"):
                target = ROOT / target_path.lstrip("/")
            else:
                target = page.parent / target_path

            if target.is_dir():
                target = target / "index.html"

            if not target.exists():
                ok = fail(f"{page.name}: broken local {attr} reference: {raw}") and ok
                continue

            if parsed.fragment and target.suffix.lower() == ".html":
                target_parser = page_parsers.get(target.resolve())
                if target_parser is None:
                    target_parser = AuditParser()
                    target_parser.feed(target.read_text(encoding="utf-8"))
                    target_parser.close()
                    page_parsers[target.resolve()] = target_parser
                if parsed.fragment not in target_parser.ids:
                    ok = fail(f"{page.name}: missing anchor #{parsed.fragment} in {target.name}") and ok

        print(f"CHECKED: {page.name}")

    js_file = ROOT / "assets" / "site.js"
    css_file = ROOT / "assets" / "site.css"
    icon_file = ROOT / "assets" / "favicon.svg"
    for required in (js_file, css_file, icon_file):
        if not required.exists():
            ok = fail(f"missing required asset: {required.relative_to(ROOT)}") and ok

    if ok:
        print("PASS: static portfolio checks completed")
        return 0
    print("One or more portfolio checks failed.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
