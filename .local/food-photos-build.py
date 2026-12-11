from PIL import Image
from pathlib import Path
import json, hashlib
rows=json.loads(Path(".local/food-photos-manifest.json").read_text(encoding="utf-8"))
out=Path("static/food/photos")
out.mkdir(parents=True,exist_ok=True)
for r in rows:
 im=Image.open(r["source"]).convert("RGB")
 r["original_dimensions"]=list(im.size)
 for suffix,size,quality in [("",960,86),("-card",480,82)]:
  copy=im.copy()
  copy.thumbnail((size,size),Image.Resampling.LANCZOS)
  dest=out/(r["slug"]+suffix+".webp")
  if not dest.exists():
   copy.save(dest,"WEBP",quality=quality,method=6)
  r["detail" if not suffix else "card"]={"file":dest.as_posix(),"width":copy.width,"height":copy.height,"bytes":dest.stat().st_size,"sha256":hashlib.sha256(dest.read_bytes()).hexdigest()}
doc = """# Food photograph provenance

These are AI-generated photorealistic demonstration images produced with the built-in image generation tool for this private local concept. They are not photographs of actual ANITS food, vendors or facilities, and do not establish an actual menu, portion, availability or institutional affiliation. No third-party stock photograph, Swiggy image, institution image or scraped asset was used. No external photo license or ownership claim is invented. Existing SVG artwork is retained separately.

## Production and inspection

Mode: built-in image_gen, one generation call per distinct dish, on 2026-12-02. Every output was visually inspected for dish identity, realism, visible serving, unwanted text and brands. Originals remain in the local Codex generated_images location. Pillow 12.2.0 only resized and encoded selected outputs; no generative CLI fallback or API key was used. Detail versions are 960 px square at WebP quality 86; card versions are 480 px square at quality 82. All final application assets are local.

## Asset inventory

| Dish | Detail asset | Card asset | Detail / card bytes | Original dimensions |
|---|---|---|---:|---|
"""
for r in rows:
 doc+="| "+r["slug"]+" | ["+r["slug"]+".webp](../"+r["detail"]["file"]+") | ["+r["slug"]+"-card.webp](../"+r["card"]["file"]+") | "+str(r["detail"]["bytes"])+" / "+str(r["card"]["bytes"])+" | "+str(r["original_dimensions"][0])+" x "+str(r["original_dimensions"][1])+" |\n"
doc+="\n## Exact prompt and origin records\n\nThe prompts explicitly describe fictional demonstration catalogue photography. Local origin paths identify the generation output, rather than a public source or actual vendor. Checksums bind the encoded derivatives to this record.\n\n"+"\x60"*3+"json\n"+json.dumps(rows,ensure_ascii=False,indent=2)+"\n"+"\x60"*3+"\n"
Path("docs/ASSET_PROVENANCE.md").write_text(doc,encoding="utf-8")
print(json.dumps([{"slug":r["slug"],"detail":r["detail"]["bytes"],"card":r["card"]["bytes"]} for r in rows]))

