#!/usr/bin/env python3
"""Fetch the official Windows x64 CPython embeddable ZIP pinned for reproducible packaging."""
import base64,hashlib,json,zipfile
from pathlib import Path
from urllib.request import urlopen
ROOT=Path(__file__).resolve().parent;NAME='python-3.13.11-embed-amd64.zip';BASE='https://www.python.org/ftp/python/3.13.11/';SHA='1ec066fb61ba5e8c73e29e048cd07c26850f74585e3a116005135b31b8004890'
for name in (NAME,NAME+'.sigstore'):
 with urlopen(BASE+name,timeout=60) as response:data=response.read()
 (ROOT/name).write_bytes(data)
assert hashlib.sha256((ROOT/NAME).read_bytes()).hexdigest()==SHA
bundle=json.loads((ROOT/(NAME+'.sigstore')).read_text());assert base64.b64decode(bundle['messageSignature']['messageDigest']['digest']).hex()==SHA
with zipfile.ZipFile(ROOT/NAME) as z:assert z.testzip() is None
print('Official portable CPython ZIP digest and CRC verified.')
