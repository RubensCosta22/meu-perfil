"""Gera dist/ (estático, pronto para Cloudflare Workers) e preview.html (arquivo único)."""
import base64, pathlib, re, shutil
root = pathlib.Path(__file__).parent
src = (root / "src/index.html").read_text(encoding="utf-8")
names = sorted(set(re.findall(r"\{\{([\w-]+)\}\}", src)))
dist = root / "dist"
shutil.rmtree(dist, ignore_errors=True); (dist / "assets").mkdir(parents=True)
out, one = src, src
for n in names:
    shutil.copy(root / f"assets/{n}.webp", dist / f"assets/{n}.webp")
    out = out.replace("{{%s}}" % n, f"assets/{n}.webp")
    b64 = base64.b64encode((root / f"assets/{n}.webp").read_bytes()).decode()
    one = one.replace("{{%s}}" % n, f"data:image/webp;base64,{b64}")
(dist / "index.html").write_text(out, encoding="utf-8")
(root / "preview.html").write_text(one, encoding="utf-8")
print("dist/index.html", len(out), "bytes | preview.html", len(one)//1024, "KB")
