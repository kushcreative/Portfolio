from pathlib import Path
import json, re
from html import escape

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://www.kushportfolio.com"
SITES = ("studio", "tva")


def build_routes(items):
    """Emit static link previews from the existing case templates for social crawlers."""
    routes = ["studio", "studio/work", "studio/creative-os", "studio/about", "studio/contact"]
    used = {"work", "about", "contact", "creative-os", "lab", "project", "index",
            "project-nexora", "project-chronex", "project-echoes", "project-poster"}
    templates = {site: (ROOT/site/"project.html").read_text(encoding="utf8") for site in SITES}
    for key, item in items.items():
        slug = item.get("slug", key)
        if slug in used or not re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", slug):
            raise ValueError(f"Invalid or duplicate project slug {slug}")
        used.add(slug)
        routes.append(f"studio/{slug}")
        if key == "nexora":  # Dedicated pages already have static metadata.
            continue
        canonical = f"{ORIGIN}/studio/{slug}"
        description = " · ".join([item["title"], item.get("description") or item["pages"][0][1],
                                  item["category"] + " by Kushal Gahlot"])
        cover = f"projects/{key}/01-{min(800, item['width'])}.webp"
        if not (ROOT/cover).is_file():
            raise ValueError(f"Missing project cover {cover}")
        for site, template in templates.items():
            title = item["title"] + " — " + item["category"] + " | Kushal Gahlot"
            if site == "tva":
                title += " · TVA"
            tags = dict(title=title, description=description, type="website",
                        url=f"{ORIGIN}/{site}/{slug}", image=f"{ORIGIN}/{cover}")
            head = [f"<title>{escape(title)}</title>",
                    f'<meta name="description" content="{escape(description)}">',
                    f'<link rel="canonical" href="{canonical}">']
            head.extend(f'<meta property="og:{name}" content="{escape(value)}">' for name, value in tags.items())
            html, count = re.subn(r'<title>.*?(?=<meta name="twitter:card")',
                                  lambda _: "\n".join(head) + "\n", template, flags=re.S)
            if count != 1:
                raise ValueError(f"Check metadata block in {site}/project.html")
            page = ROOT/"projects"/"routes"/site/f"{slug}.html"
            page.parent.mkdir(parents=True, exist_ok=True)
            page.write_bytes(html.encode("utf8"))

    # The two variants share one indexed Studio URL per case study.
    xml = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    xml.extend(f"  <url><loc>{ORIGIN}/{route}</loc></url>" for route in routes)
    (ROOT/"sitemap.xml").write_bytes(("\n".join(xml) + "\n</urlset>\n").encode("utf8"))


if __name__ == "__main__":
    data = (ROOT/"projects"/"data.js").read_text(encoding="utf8")
    build_routes(json.loads(data.removeprefix("window.portfolioProjects = ").strip().removesuffix(";")))
