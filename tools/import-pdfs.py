"""Import one project per PDF into the static catalogue. Never remove missing entries."""
from pathlib import Path
import hashlib, json, re, shutil, subprocess, sys, tempfile, unicodedata
from PIL import Image
from collections_import import import_collections, save_manifest

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "projects"
DATA = OUT / "data.js"
PREFIX = "window.portfolioProjects = "
CATEGORIES = {name.lower(): name for name in (
    "Brand Identity", "Illustration Design", "Corporate Design", "Packaging Design",
    "Print Design", "Social Media Design", "Poster & Advertising Design",
    "Typography & Experimental Design", "Merchandise Design", "Creative Design",
)}
CATEGORIES["coporate design"] = "Corporate Design"
CATEGORIES["illustration"] = "Illustration Design"

def slugify(title):
    text = unicodedata.normalize("NFKD", title).encode("ascii","ignore").decode().lower()
    return re.sub("[^a-z0-9]+","-",text).strip("-")

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def render(pdf, stage):
    subprocess.run(["pdftoppm","-scale-to-x","3200","-scale-to-y","-1","-png",str(pdf),str(stage/"sheet")],check=True)
    pages = sorted(stage.glob("sheet-*.png"),key=lambda p:int(p.stem.split("-")[-1]))
    if not pages:
        raise ValueError("PDF has no pages")
    sizes, fingerprint = [], hashlib.sha256()
    for i,page in enumerate(pages,1):
        with Image.open(page) as source:
            im = source.convert("RGB")
        sizes.append(im.size)
        fingerprint.update(im.tobytes())
        for w in ([480] if i==1 else [])+[800,1600,3200]:
            frame = im if w==im.width else im.resize((w,round(w*im.height/im.width)),Image.Resampling.LANCZOS)
            frame.save(stage/f"{i:02}-{w}.webp",quality=94 if w==3200 else 92,method=5)
    return sizes, fingerprint.hexdigest()

def main(folder):
    if not folder.is_dir():
        raise SystemExit("PDF source folder not found")
    if folder.resolve().is_relative_to(ROOT):
        raise SystemExit("Keep the source folder outside the public checkout")
    items = json.loads(DATA.read_text(encoding="utf8").removeprefix(PREFIX).strip().removesuffix(";"))
    notes = json.loads(Path(__file__).with_name("project-notes.json").read_text(encoding="utf8"))
    seen = set()
    additions,managed,manifest = import_collections(folder,OUT,items,slugify,digest)
    for pdf in sorted(folder.rglob("*")):
        if not pdf.is_file() or pdf.suffix.lower()!=".pdf":
            continue
        if pdf.resolve().is_relative_to(ROOT):
            raise SystemExit("Source PDFs must be outside the public checkout")
        category = next((CATEGORIES[p.lower()] for p in reversed(pdf.relative_to(folder).parts[:-1]) if p.lower() in CATEGORIES),None)
        if not category:
            print("Review category:",pdf.name)
            continue
        sha = digest(pdf)
        if sha in managed or any(v["sha256"]==sha for v in items.values()):
            print("Unchanged or duplicate:",pdf.name)
            continue
        # The reviewed corporate anthology is split across multiple projects.
        # A revision needs page mapping before it can replace those sheets.
        if category == "Corporate Design" and slugify(pdf.stem) == "corporate-design":
            print("Review revised corporate collection:", pdf.name)
            continue
        meta = subprocess.check_output(["pdfinfo",str(pdf)]).decode("utf8","replace")
        match = re.search(r"^Title:[ \t]*(.+)$",meta,re.M)
        title = (match[1] if match else pdf.stem).strip()
        key = slugify(pdf.stem)
        slug = next((k for k,v in items.items() if slugify(v.get("sourceTitle",v["title"]))==slugify(title) or v.get("sourceKey")==key),key)
        if not slug or len(slug)>140 or slug in seen or (slug in items and items[slug].get("sourceKey",slug)!=key):
            print("Review conflicting name:",pdf.name)
            continue
        seen.add(slug)
        info = notes.get(slug, {})
        old = items.get(slug,{})
        with tempfile.TemporaryDirectory() as foldername:
            stage = Path(foldername)
            sizes, signature = render(pdf, stage)
            if any(v.get("artHash")==signature for k,v in items.items() if k!=slug):
                print("Duplicate artwork:",pdf.name)
                continue
            pages = info.get("pages",old.get("pages",[]))
            if len(pages)!=len(sizes):
                pages = [[category if len(sizes)==1 else f"Page {i+1}",title] for i in range(len(sizes))]
            entry = dict(title=title,category=category,filter=slugify(category),
                         description=info.get("description",old.get("description","")),
                         width=sizes[0][0],height=sizes[0][1],
                         sizes=sizes,pages=pages,sourceKey=key,sha256=sha,artHash=signature)
            # Retain curated display titles when a source PDF is revised.
            if "sourceTitle" in old:
                entry.update(title=old["title"], sourceTitle=title)
            dest=OUT/slug
            if dest.exists() and not old:
                raise FileExistsError(f"Unmanaged project directory: {dest}")
            dest.mkdir(exist_ok=True)
            for f in stage.glob("*.webp"):
                shutil.copyfile(f,dest/f.name)
            if old.get('primaryType') and old['category']==category:
                entry.update(primaryType=old['primaryType'],additionalTypes=old['additionalTypes'])
                if len(old.get('deliverables',[]))==len(pages):
                    entry['deliverables']=old['deliverables']
                print('Review design types and sheet order:',slug)
            items[slug]=entry
            additions.append(slug)
            print("Updated" if old else "Added",slug,flush=True)
    if additions or items != json.loads(DATA.read_text(encoding="utf8").removeprefix(PREFIX).strip().removesuffix(";")):
        temp=DATA.with_suffix(".tmp")
        temp.write_text(PREFIX+json.dumps(items,ensure_ascii=False,indent=2)+";\n",encoding="utf8")
        temp.replace(DATA)
    save_manifest(manifest)
    # Add new links only. Missing source PDFs never remove an existing page.
    sitemap=ROOT/"sitemap.xml"
    if sitemap.exists():
        xml=sitemap.read_text(encoding="utf8")
        links=[]
        # TVA shares the Studio canonical for each case study.
        for slug in items:
            if slug=="nexora":
                continue
            url=f"https://www.kushportfolio.com/studio/project.html?id={slug}"
            if f"<loc>{url}</loc>" not in xml:
                links.append(f"  <url><loc>{url}</loc></url>")
        if links:
            sitemap.write_text(xml.replace("</urlset>",chr(10).join(links)+chr(10)+"</urlset>"),encoding="utf8")

if __name__=="__main__":
    main(Path(sys.argv[1] if len(sys.argv)>1 else "C:/Users/kusha/Downloads/Pdf Folder"))
