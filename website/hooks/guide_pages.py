"""MkDocs hook: builds the documentation pages from README.md and docs/GUIDE.md.

The README and the guide stay the single source of truth. At build time this
hook cuts them into pages by heading (see PAGES below), fixes the links
between them, and adds the pages to the site. Nothing is written to disk.

To move a section to another page, or add a page, edit PAGES and the nav in
mkdocs.yml. A heading that is not listed in PAGES is kept inside its parent
section, or left out of the site if its parent is not listed either.
"""

import json
import posixpath
import re
from pathlib import Path

from mkdocs.structure.files import File, InclusionLevel

REPO_BLOB = "https://github.com/ngolston/JusttPrint/blob/main/"
CHANGELOG_RELEASES = 15

# Source files, with the folder their relative links start from.
SOURCES = {
    "README": ("README.md", ""),
    "GUIDE": ("docs/GUIDE.md", "docs"),
}

# (page file, page title, [(source, heading in that source, heading on the page)])
# Heading on the page: None drops the heading (the page title stands in for it);
# a string replaces it (as a ## heading). Subheadings keep their nesting below it.
PAGES = [
    ("install.md", "Install with Docker", [
        ("README", "Quick Start", "Docker Compose"),
        ("README", "Docker Run", "Docker Run"),
        ("README", "Unraid", "Unraid"),
    ]),
    ("first-steps.md", "First steps", [
        ("GUIDE", "Getting started", None),
        ("GUIDE", "Finding your way around", "Finding your way around"),
    ]),
    ("configuration.md", "Configuration", [
        ("README", "Docker Compose options explained", "Docker Compose options"),
        ("README", "Environment variables", "Environment variables"),
    ]),
    ("network-shares.md", "Network shares", [("README", "Network Shares", None)]),
    ("gpu.md", "NVIDIA GPU", [("README", "NVIDIA GPU (optional)", None)]),
    ("updating.md", "Updating and managing", [
        ("README", "Managing the Container", "Managing the container"),
        ("README", "Upgrading to 10.0", "Upgrading to 10.0"),
        ("README", "Upgrading to 8.0", "Upgrading to 8.0"),
        ("README", "Upgrading to 7.0", "Upgrading to 7.0"),
        ("README", "Upgrading to 6.2", "Upgrading to 6.2"),
        ("README", "Upgrading to 6.0", "Upgrading to 6.0"),
        ("README", "Upgrading to 5.0", "Upgrading to 5.0"),
        ("README", "Upgrading from Printventory", "Upgrading from Printventory"),
    ]),
    ("home.md", "Home", [("GUIDE", "Home", None)]),
    ("models.md", "Models", [("GUIDE", "Models", None)]),
    ("model-details.md", "Model details", [("GUIDE", "Model details", None)]),
    ("uploading.md", "Uploading and adding models", [
        ("GUIDE", "Uploading models", "Uploading models"),
        ("GUIDE", "Adding models from links", "Adding models from links"),
        ("GUIDE", "MakerWorld, Printables and Thingiverse models", "MakerWorld, Printables and Thingiverse models"),
    ]),
    ("collections.md", "Collections and sharing", [
        ("GUIDE", "Collections", "Collections"),
        ("GUIDE", "Sharing", "Sharing"),
    ]),
    ("library.md", "Managing the library", [
        ("GUIDE", "Managing the library", None),
        ("GUIDE", "Undo", "Undo"),
        ("GUIDE", "Several people at once", "Several people at once"),
        ("GUIDE", "Notifications", "Notifications"),
    ]),
    ("keyboard.md", "Keyboard and tips", [
        ("GUIDE", "Keyboard", "Keyboard"),
        ("GUIDE", "Tips", "Tips"),
    ]),
    ("printing.md", "Printing and the queue", [("GUIDE", "Printing", None)]),
    ("filament.md", "Filament", [
        ("GUIDE", "Filament", None),
        ("GUIDE", "Filament catalogue", "Filament catalogue"),
    ]),
    ("statistics.md", "Statistics", [("GUIDE", "Statistics", None)]),
    ("ai-tagging.md", "AI tagging", [
        ("GUIDE", "AI tagging", None),
        ("README", "AI Tagging", "Setting it up"),
    ]),
    ("slicers.md", "Slicers and OrcaSlicer", [
        ("GUIDE", "Send to Slicer", "Send to Slicer"),
        ("GUIDE", "JusttPrint plugin for OrcaSlicer", "JusttPrint plugin for OrcaSlicer"),
    ]),
    ("home-assistant.md", "Home Assistant", [("GUIDE", "Home Assistant", None)]),
    ("mcp.md", "MCP server", [
        ("GUIDE", "MCP server", None),
        ("README", "MCP Server", "Setting it up"),
    ]),
    ("settings.md", "Settings", [("GUIDE", "Settings", None)]),
    ("users.md", "Users and roles", [("GUIDE", "Users and roles", None)]),
    ("your-data.md", "Your data and privacy", [
        ("GUIDE", "Your data", None),
        ("README", "Privacy", "Privacy"),
    ]),
    ("troubleshooting.md", "Troubleshooting", [
        ("README", "Troubleshooting", None),
        ("README", "Support", "Support"),
    ]),
    ("building.md", "Building from source", [("README", "Building from Source", None)]),
]

# Where a link to the whole file (no #anchor) goes.
GENERATED = {p[0] for p in PAGES} | {"changelog.md", "assets/logo.png"}

FILE_LANDING = {"README.md": "install.md", "docs/GUIDE.md": "first-steps.md", "CHANGELOG.md": "changelog.md"}

FENCE = re.compile(r"^\s*(```|~~~)")
HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")
LINK = re.compile(r"(\]\()([^)\s]+)(\))")


def slugify(text):
    text = re.sub(r"[^\w\s-]", "", text).strip().lower()
    return re.sub(r"[-\s]+", "-", text)


LIST_ITEM = re.compile(r"^\d+\.\s")


def fix_list_indent(lines):
    """GitHub accepts 3-space continuation lines under "1. " items; Python-Markdown
    needs 4, or code blocks break the list and its numbering restarts. Indented lines
    under an item get one more space (the whole block, so code inside keeps its shape)."""
    out, in_item = [], False
    for line in lines:
        if LIST_ITEM.match(line):
            in_item = True
        elif line.strip() and not line.startswith(" "):
            in_item = False
        elif in_item and line.startswith("   "):
            line = " " + line
        out.append(line)
    return out


def parse(text):
    """Return (lines, headings); each heading is a dict with level, title, start, end."""
    lines = fix_list_indent(text.splitlines())
    heads, in_fence = [], False
    for i, line in enumerate(lines):
        if FENCE.match(line):
            in_fence = not in_fence
            continue
        m = None if in_fence else HEADING.match(line)
        if m:
            heads.append({"level": len(m.group(1)), "title": m.group(2), "start": i})
    for n, h in enumerate(heads):
        h["end"] = next((o["start"] for o in heads[n + 1:] if o["level"] <= h["level"]), len(lines))
    return lines, heads


def build(repo_root):
    docs = {}
    for key, (path, _) in SOURCES.items():
        docs[key] = parse((repo_root / path).read_text(encoding="utf-8"))

    def find(src, title):
        for h in docs[src][1]:
            if h["title"] == title:
                return h
        raise ValueError(f"guide_pages: heading '{title}' not found in {SOURCES[src][0]}")

    claimed = {(src, title) for _, _, parts in PAGES for src, title, _ in parts}

    # First pass: which page each anchor lands on.
    anchors, pages = {}, []
    for filename, title, parts in PAGES:
        chunks = []
        for src, heading, new_heading in parts:
            h = find(src, heading)
            lines, heads = docs[src]
            # A dropped heading's subsections become ##; under a kept heading, ###.
            body, skip_until = [], -1
            shift = (1 if new_heading is None else 2) - h["level"]
            anchors[(src, slugify(h["title"]))] = (filename, None if new_heading is None else slugify(new_heading))
            for sub in heads:
                if h["start"] < sub["start"] < h["end"] and (src, sub["title"]) not in claimed:
                    anchors.setdefault((src, slugify(sub["title"])), (filename, slugify(sub["title"])))
            for i in range(h["start"] + 1, h["end"]):
                if i < skip_until:
                    continue
                sub = next((s for s in heads if s["start"] == i), None)
                if sub and (src, sub["title"]) in claimed:
                    skip_until = sub["end"]
                    continue
                line = lines[i]
                if sub:
                    line = "#" * max(2, sub["level"] + shift) + " " + sub["title"]
                body.append(line)
            if new_heading is not None:
                body = [f"## {new_heading}", ""] + body
            chunks.append((src, "\n".join(body).strip("\n")))
        pages.append((filename, title, chunks))

    def fix_link(src, target):
        if re.match(r"^[a-z]+:", target) or target.startswith("//"):
            return target
        path, _, frag = target.partition("#")
        if not path:
            repo_path = SOURCES[src][0]
        else:
            repo_path = posixpath.normpath(posixpath.join(SOURCES[src][1], path))
        if repo_path.startswith("docs/images/"):
            return repo_path[len("docs/"):] + (f"#{frag}" if frag else "")
        source_key = next((k for k, (p, _) in SOURCES.items() if p == repo_path), None)
        if source_key and frag:
            hit = anchors.get((source_key, frag))
            if hit:
                page, anchor = hit
                return page + (f"#{anchor}" if anchor else "")
        if repo_path in FILE_LANDING and not frag:
            return FILE_LANDING[repo_path]
        return REPO_BLOB + repo_path + (f"#{frag}" if frag else "")

    out = {}
    for filename, title, chunks in pages:
        text = [f"# {title}", ""]
        for src, body in chunks:
            text.append(LINK.sub(lambda m, s=src: m.group(1) + fix_link(s, m.group(2)) + m.group(3), body))
            text.append("")
        out[filename] = "\n".join(text)
    return out


def changelog_page(repo_root):
    lines, heads = parse((repo_root / "CHANGELOG.md").read_text(encoding="utf-8"))
    releases = [h for h in heads if h["level"] == 2][:CHANGELOG_RELEASES]
    end = releases[-1]["end"] if releases else len(lines)
    body = "\n".join(lines[releases[0]["start"]:end]) if releases else ""
    return (
        "# Changelog\n\n"
        f"The last {len(releases)} releases. Older ones are in the "
        f"[full changelog on GitHub]({REPO_BLOB}CHANGELOG.md).\n\n" + body + "\n"
    )


def _repo_root(config):
    return Path(config["config_file_path"]).resolve().parent


def on_config(config):
    pkg = json.loads((_repo_root(config) / "package.json").read_text(encoding="utf-8"))
    config["extra"]["version"] = pkg.get("version", "")
    return config


def on_files(files, config):
    root = _repo_root(config)
    for filename, content in build(root).items():
        files.append(File.generated(config, filename, content=content))
    files.append(File.generated(config, "changelog.md", content=changelog_page(root)))
    files.append(File.generated(config, "assets/logo.png", abs_src_path=str(root / "assets" / "logo.png")))
    # exclude_docs leaves out every other .md in docs/; these generated pages stay in.
    for f in files:
        if f.src_uri in GENERATED:
            f.inclusion = InclusionLevel.INCLUDED
    return files
