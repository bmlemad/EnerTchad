#!/usr/bin/env python3
"""Read-only local restore rehearsal of a public OVH export ZIP; never contacts OVH."""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import tempfile
import zipfile

def digest(data):return hashlib.sha256(data).hexdigest()

p=argparse.ArgumentParser(description=__doc__)
p.add_argument("--archive",type=Path,required=True)
p.add_argument("--revision",required=True)
p.add_argument("--sitemap-sha256",required=True)
args=p.parse_args()
with zipfile.ZipFile(args.archive) as z, tempfile.TemporaryDirectory(prefix="et-restore-") as tmp:
    assert z.testzip() is None,"archive CRC failure"
    entries=[i for i in z.infolist() if not i.is_dir()]
    # Support a GitHub codeload ZIP (single root) as well as a packaged export.
    prefixes={PurePosixPath(i.filename).parts[0] for i in entries}
    prefix=next(iter(prefixes)) if len(prefixes)==1 and "/" in entries[0].filename else ""
    manifest={}
    for item in entries:
        path=PurePosixPath(item.filename)
        assert not path.is_absolute() and ".." not in path.parts
        assert (item.external_attr >> 16) & 0o170000 != 0o120000, "symlink forbidden"
        rel=PurePosixPath(*path.parts[1:]) if prefix else path
        assert rel.as_posix() not in manifest
        data=z.read(item); manifest[rel.as_posix()]=digest(data)
        target=Path(tmp)/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
    root=Path(tmp)
    assert (root/"deploy-version.txt").read_text().strip()==args.revision
    assert digest((root/"sitemap.xml").read_bytes())==args.sitemap_sha256
    for name in ("index.html","ar.html",".htaccess","contact-handler.php","dataroom.php"):
        assert (root/name).is_file(), name
    assert all(digest((root/path).read_bytes())==expected for path,expected in manifest.items())
    print(json.dumps({"status":"passed","restored_files":len(manifest),"revision":args.revision,"archive_sha256":digest(args.archive.read_bytes()),"sitemap_sha256":args.sitemap_sha256,"scope":"local public export only; not an OVH backup or remote restoration"}))
