from pathlib import Path
import hashlib, json, re, shutil, subprocess, tempfile
from PIL import Image, ImageOps

MANIFEST = Path(__file__).with_name('artwork-manifest.json')
TYPES = {'.png','.jpg','.jpeg','.webp','.tif','.tiff','.bmp','.pdf'}

def scan(folder, root, digest):
    files = {}
    for p in sorted(folder.rglob('*')):
        if not p.is_file() or p.suffix.lower() not in TYPES:
            continue
        if p.resolve().is_relative_to(root):
            raise ValueError('Artwork must be outside the public checkout')
        files[p.relative_to(folder).as_posix()] = digest(p)
    return files

def export_sheet(source, sheet, spec, stage, index, signature):
    if source.suffix.lower() == '.pdf':
        page = str(sheet['page'])
        subprocess.run(['pdftoppm','-f',page,'-l',page,'-singlefile','-png',
                        '-scale-to-x',str(spec['renderWidth']),'-scale-to-y','-1',
                        str(source),str(stage/'render')],check=True)
        source = stage/'render.png'
    with Image.open(source) as raw:
        im = ImageOps.exif_transpose(raw).convert('RGBA' if raw.has_transparency_data else 'RGB')
    signature.update(im.tobytes())
    widths = sorted({min(w,im.width) for w in ([480] if index==1 else [])+[800,1600,im.width]})
    for w in widths:
        frame = im if w==im.width else im.resize((w,max(1,round(w*im.height/im.width))),Image.Resampling.LANCZOS)
        frame.save(stage/f'{index:02}-{w}.webp',quality=95 if w==im.width else 92,
                   method=5,icc_profile=im.info.get('icc_profile',b''))
    return im.size, widths

def import_collections(folder, out, items, slugify, digest):
    manifest = json.loads(MANIFEST.read_text('utf8'))
    files = scan(folder,out.parent,digest)
    hashes = manifest['hashes']
    claimed,used,updates = set(),set(),{}
    for key,spec in manifest['projects'].items():
        sheets = spec['sheets']
        names = [s['file'] for s in sheets]
        claimed.update(names)
        if not all(name in files for name in names):
            print('Retained, missing sources:',key)
            continue
        if not re.fullmatch('[a-z0-9-]+',key):
            raise ValueError(key)
        identities = [(files[s['file']],s.get('page',1)) for s in sheets]
        sequence = [h+':'+str(n) for h,n in identities]
        sequences = manifest.setdefault('sequences',{})
        if len(set(identities))!=len(sheets) or used.intersection(identities):
            raise ValueError('Duplicate sheet in manifest: '+key)
        used.update(identities)
        previous = items.get(key)
        if previous and (previous.get('sourceKey') != key or previous['category'] != spec['category']):
            raise ValueError('Project ID conflict: '+key)
        if previous and all(files[name]==hashes.get(name) for name in names) and sequences.get(key,sequence)==sequence:
            sequences[key] = sequence
            previous['title'] = spec['title']
            previous['description'] = spec['description']
            previous['pages'] = [[s['caption'],s.get('alt',spec['title']+' — '+s['caption'])] for s in sheets]
            continue
        if any(name.lower().endswith('.pdf') and name in hashes and files[name]!=hashes[name] for name in names):
            raise ValueError('Review revised PDF page mapping before clearing its old manifest hash: '+key)
        dest=out/key
        if dest.exists() and key not in items:
            raise FileExistsError(dest)
        signature=hashlib.sha256()
        sizes,widths,pages=[],[],[]
        with tempfile.TemporaryDirectory() as tmp:
            stage=Path(tmp)
            for i,s in enumerate(sheets,1):
                size,variants=export_sheet(folder/s['file'],s,spec,stage,i,signature)
                sizes.append(size)
                widths.append(variants)
                pages.append([s['caption'],s.get('alt',spec['title']+' â€” '+s['caption'])])
            art=signature.hexdigest()
            if any(k!=key and v.get('artHash')==art for k,v in items.items()):
                raise ValueError('Duplicate artwork: '+key)
            dest.mkdir(exist_ok=True)
            for f in stage.glob('*.webp'):
                shutil.copyfile(f,dest/f.name)
        sha=identities[0][0] if len(names)==1 else hashlib.sha256(''.join(h for h,_ in identities).encode()).hexdigest()
        items[key]=dict(title=spec['title'],category=spec['category'],filter=slugify(spec['category']),
                        description=spec['description'],width=sizes[0][0],height=sizes[0][1],sizes=sizes,
                        widths=widths,pages=pages,sourceKey=key,sha256=sha,artHash=art)
        if previous and previous.get('slug'):
            items[key]['slug']=previous['slug']
        if previous and previous.get('primaryType'):
            items[key].update(primaryType=previous['primaryType'],additionalTypes=previous['additionalTypes'])
            if len(previous.get('deliverables',[])) == len(sheets):
                items[key]['deliverables']=previous['deliverables']
            print('Review design types and sheet order:', key)
        sequences[key] = sequence
        updates[key]=names
        print('Processed',key,flush=True)
    managed={files[name] for name in claimed if name in files}
    for name,sha in files.items():
        if name not in claimed and not name.lower().endswith('.pdf'):
            print('Duplicate:' if sha in managed else 'Review new artwork:',name)
    for names in updates.values():
        hashes.update({name:files[name] for name in names})
    return list(updates),managed,manifest

def save_manifest(manifest):
    tmp=MANIFEST.with_suffix('.tmp')
    tmp.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n','utf8')
    tmp.replace(MANIFEST)
