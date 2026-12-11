from pathlib import Path
from PIL import Image
import json, hashlib
path=Path("docs/ASSET_PROVENANCE.md")
doc=path.read_text(encoding="utf-8")
rows=json.loads(doc.split(chr(96)*3+"json\n")[1].split(chr(96)*3)[0])
assert len(rows)==48
hashes=set()
sizes={"detail":[],"card":[]}
for r in rows:
 for kind,expected in [("detail",960),("card",480)]:
  entry=r[kind]
  p=Path(entry["file"])
  with Image.open(p) as im:
   assert im.format=="WEBP" and im.size==(expected,expected),(p,im.format,im.size)
   im.verify()
  digest=hashlib.sha256(p.read_bytes()).hexdigest()
  assert digest==entry["sha256"]
  assert digest not in hashes
  hashes.add(digest)
  sizes[kind].append(p.stat().st_size)
assert len(list(Path("static/food/photos").glob("*.webp")))==96
summary={"dishes":len(rows),"files":len(hashes),"all_decode":True,"detail_dimensions":[960,960],"card_dimensions":[480,480],"detail_bytes":{"min":min(sizes["detail"]),"max":max(sizes["detail"]),"total":sum(sizes["detail"])},"card_bytes":{"min":min(sizes["card"]),"max":max(sizes["card"]),"total":sum(sizes["card"])},"sha256_verified":96,"unique_file_hashes":96}
doc+="\n## Encoded asset verification\n\nAll 96 final WebP files decoded successfully with Pillow; all detail files measure 960 x 960, all card files 480 x 480. All recorded SHA-256 checksums match, with 96 distinct encoded hashes across 48 dishes.\n\n"+chr(96)*3+"json\n"+json.dumps(summary,indent=2)+"\n"+chr(96)*3+"\n"
path.write_text(doc,encoding="utf-8")
print(json.dumps(summary))

