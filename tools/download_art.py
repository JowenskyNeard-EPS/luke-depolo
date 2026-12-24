#!/usr/bin/env python3
"""Download every image from Luke's website. Python 3 standard library only.

Usage:  python3 download_art.py https://lukedepoloart.com
Output: ./luke-images/  and  ./luke-images/manifest.csv
"""
import csv, hashlib, re, subprocess, sys, tempfile, time
import urllib.parse as urls
import urllib.error as urls_error
import urllib.request as request
import urllib.robotparser as robotparser
from html.parser import HTMLParser
from pathlib import Path

USER_AGENT = "DePoloSiteBuilder/1.0 (site rebuild for the artist)"
OUTPUT_FOLDER = Path("luke-images")
MAXIMUM_PAGES = 200
MINIMUM_BYTES = 10_000  # skips icons and tracking pixels
IMAGE_PATTERN = re.compile(r"""https?:\\?/\\?/[^"'\s<>()]+?\.(?:jpe?g|png|webp)[^"'\s<>()]*""", re.I)


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.images = [], []  # images: (address, alt text)

    def handle_starttag(self, tag, attributes):
        values = {name: value or "" for name, value in attributes}
        if tag == "a" and values.get("href"):
            self.links.append(values["href"])
        if tag in ("img", "source"):
            alt_text = values.get("alt", "")
            for name in ("src", "data-src", "data-image"):
                if values.get(name):
                    self.images.append((values[name], alt_text))
            for name in ("srcset", "data-srcset"):
                # Wix addresses contain commas, so split only at "comma + space"
                # or at a comma that follows a width such as "640w".
                for part in re.split(r",\s+|(?<=\dw),|(?<=\dx),", values.get(name, "")):
                    if part.strip():
                        self.images.append((part.split()[0], alt_text))
        if tag == "meta" and values.get("property") == "og:image":
            self.images.append((values.get("content", ""), ""))


def largest_version(address):
    """Ask the common site builders for the original, not a thumbnail."""
    parsed = urls.urlparse(address)
    host, path = parsed.netloc, parsed.path
    if "wixstatic.com" in host:
        path = path.split("/v1/")[0]
        return f"{parsed.scheme}://{host}{path}"
    if "squarespace" in host:
        return f"{parsed.scheme}://{host}{path}?format=2500w"
    if "shopify" in host:
        path = re.sub(r"_(\d+x\d*|x\d+)(?=\.\w+$)", "", path)
        return f"{parsed.scheme}://{host}{path}"
    return address


def fetch_with_curl(address):
    """macOS python3 can have an old SSL library that some sites refuse. curl is newer."""
    with tempfile.NamedTemporaryFile() as download:
        result = subprocess.run(
            ["curl", "-sSL", "--fail", "--max-time", "30", "-A", USER_AGENT,
             "-o", download.name, "-w", "%{content_type}", address],
            capture_output=True, text=True)
        if result.returncode != 0:
            raise OSError(result.stderr.strip() or f"curl exit code {result.returncode}")
        return Path(download.name).read_bytes(), result.stdout


def fetch(address):
    # quote() keeps addresses with spaces or accents from failing
    safe_address = urls.quote(address, safe=":/?&=%#,~+@!$;*'()[]-._")
    message = request.Request(safe_address, headers={"User-Agent": USER_AGENT})
    try:
        with request.urlopen(message, timeout=30) as response:
            return response.read(), response.headers.get("Content-Type", "")
    except urls_error.HTTPError:
        raise
    except (urls_error.URLError, OSError):
        return fetch_with_curl(safe_address)


def main(start_address):
    start_address = start_address.rstrip("/") + "/"
    site = urls.urlparse(start_address).netloc.removeprefix("www.")
    robots = robotparser.RobotFileParser()
    try:
        robots.parse(fetch(urls.urljoin(start_address, "/robots.txt"))[0].decode("utf-8", "ignore").splitlines())
    except Exception:
        robots.parse([])

    waiting, visited, images = [start_address], set(), {}
    while waiting and len(visited) < MAXIMUM_PAGES:
        page_address = waiting.pop(0)
        if page_address in visited or not robots.can_fetch(USER_AGENT, page_address):
            continue
        visited.add(page_address)
        try:
            body, content_type = fetch(page_address)
        except Exception as error:
            print(f"  skipped page {page_address}: {error}")
            continue
        if "html" not in content_type:
            continue
        print(f"page {page_address}")
        page_text = body.decode("utf-8", "ignore")
        parser = PageParser()
        parser.feed(page_text)

        found = parser.images + [(match.replace("\\/", "/"), "") for match in IMAGE_PATTERN.findall(page_text)]
        for address, alt_text in found:
            if not address or address.startswith("data:"):
                continue
            full_address = largest_version(urls.urljoin(page_address, address))
            record = images.setdefault(full_address, {"page": page_address, "alt": alt_text})
            record["alt"] = record["alt"] or alt_text

        for link in parser.links:
            next_address = urls.urljoin(page_address, link).split("#")[0]
            is_same_site = urls.urlparse(next_address).netloc.removeprefix("www.") == site
            is_file = re.search(r"\.(jpe?g|png|webp|gif|pdf|zip|mp4)$", next_address, re.I)
            if is_same_site and not is_file:
                waiting.append(next_address)
        time.sleep(0.5)  # be polite to the server

    OUTPUT_FOLDER.mkdir(exist_ok=True)
    saved_fingerprints, rows = set(), []
    for address, record in images.items():
        try:
            body, content_type = fetch(address)
        except Exception as error:
            print(f"  skipped image {address}: {error}")
            continue
        fingerprint = hashlib.sha256(body).hexdigest()
        if not content_type.startswith("image/") or len(body) < MINIMUM_BYTES or fingerprint in saved_fingerprints:
            continue
        saved_fingerprints.add(fingerprint)
        extension = content_type.split("/")[1].split(";")[0].replace("jpeg", "jpg")
        name = re.sub(r"[^A-Za-z0-9]+", "-", urls.unquote(Path(urls.urlparse(address).path).stem))[:60]
        file_name = f"{name}-{fingerprint[:6]}.{extension}"
        (OUTPUT_FOLDER / file_name).write_bytes(body)
        rows.append([file_name, record["alt"], record["page"], address, len(body)])
        print(f"saved {file_name}")

    with open(OUTPUT_FOLDER / "manifest.csv", "w", newline="", encoding="utf-8") as manifest:
        writer = csv.writer(manifest)
        writer.writerow(["file", "alt_text", "page", "source", "bytes"])
        writer.writerows(rows)
    print(f"\nDone: {len(rows)} images from {len(visited)} pages.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python3 download_art.py https://lukedepoloart.com")
    main(sys.argv[1])
