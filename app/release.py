#!/usr/bin/env python3
# Build, then copy the app shell into ../site (the folder Cloudflare serves). The ECG library ../site/real is not touched.
import os,shutil,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__));SITE=os.path.join(H,'..','site')
if not os.path.exists(os.path.join(H,'real-src')):os.symlink(os.path.join('..','site','real'),os.path.join(H,'real-src'))
r=subprocess.run([sys.executable,os.path.join(H,'build.py')]);
if r.returncode:sys.exit(r.returncode)
for f in os.listdir(os.path.join(H,'dist')):
    if f=='real':continue
    s,d=os.path.join(H,'dist',f),os.path.join(SITE,f)
    if os.path.isdir(s):shutil.rmtree(d,ignore_errors=True);shutil.copytree(s,d)
    else:shutil.copy(s,d)
print('site/ updated')
