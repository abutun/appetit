"""Offline catalog integrity and GitHub statistics regression checks."""
import json
import os
import shutil
import struct
import subprocess
import tempfile
import unittest
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree

ROOT=Path(__file__).resolve().parents[1]
DATA=json.loads((ROOT/'apps.json').read_text())
PRODUCTS={'vynix','moodjot','glow-spin','swipe-slip','cosmicmeta-ai','u2m-io','gridzle','hivedue','astralpost','buhane-works','hoskin','the-kryovant','lastimo','leaselore','mintropolis','rulr','shotidy'}
PROJECTS={'generic-nft-mint','worldmonitor','galactic-striker','aso-screenshot-generator'}

class CatalogTests(unittest.TestCase):
    def test_inventory_and_destinations(self):
        apps=DATA['apps']; ids={a['id'] for a in apps}; cats={c['id'] for c in DATA['categories']}
        self.assertEqual(len(apps),len(ids)); self.assertTrue(PRODUCTS | PROJECTS <= ids)
        self.assertTrue({f['id'] for f in DATA['featured']} <= ids)
        for app in apps:
            with self.subTest(app=app['id']):
                self.assertTrue({'id','name','subtitle','description','category','platform','price','github'} <= app.keys())
                self.assertTrue(set(app['category']) <= cats)
                if app['id'] in PRODUCTS:
                    self.assertIs(app['sourceAvailable'],False)
                    self.assertEqual(urlparse(app['homepage']).scheme,'https')
                    self.assertNotIn('stars',app); self.assertNotIn('forks',app)
                if app['id'] in PROJECTS:
                    self.assertIsNot(app.get('sourceAvailable'),False)
                    self.assertNotEqual(app['github'],'https://github.com/abutun/appetit')
                    self.assertEqual(urlparse(app['github']).netloc,'github.com')

    def test_all_icons_are_unique_square_and_local(self):
        icons=set()
        for app in DATA['apps']:
            with self.subTest(app=app['id']):
                url=urlparse(app['icon'])
                self.assertEqual((url.scheme,url.netloc),('https','apps.ahmet.sh'))
                self.assertTrue(url.path.startswith('/icons/'))
                self.assertNotIn(url.path,icons); icons.add(url.path)
                path=ROOT/url.path.lstrip('/'); self.assertTrue(path.is_file())
                if path.suffix=='.png':
                    b=path.read_bytes();self.assertEqual(b[:8],b'\x89PNG\r\n\x1a\n')
                    w,h=struct.unpack('>II',b[16:24]); self.assertEqual(w,h); self.assertGreaterEqual(w,180)
                else:
                    v=ElementTree.parse(path).getroot().attrib['viewBox'].split(); self.assertEqual(v[2],v[3])
                self.assertGreater(path.stat().st_size,100)

    @unittest.skipUnless(shutil.which('jq') and shutil.which('bash'),'requires jq and bash')
    def test_stats_never_queries_closed_products(self):
        with tempfile.TemporaryDirectory() as path:
            tmp=Path(path); shutil.copy(ROOT/'apps.json',tmp/'apps.json'); shutil.copy(ROOT/'update-stats.sh',tmp/'update-stats.sh')
            shim=tmp/'curl'; shim.write_text('#!/bin/sh\nprintf "%s\\n" "$*" >> "$CATALOG_TEST_LOG"\nprintf \'{"stargazers_count":12,"forks_count":3}\\n\'\n'); shim.chmod(0o755)
            env=dict(os.environ,PATH=str(tmp)+os.pathsep+os.environ['PATH'],CATALOG_TEST_LOG=str(tmp/'calls.log')); env.pop('GITHUB_TOKEN',None)
            subprocess.run(['bash','update-stats.sh'],cwd=tmp,env=env,check=True,capture_output=True,text=True)
            updated=json.loads((tmp/'apps.json').read_text())['apps']; expected=[a for a in DATA['apps'] if a.get('sourceAvailable') is not False]
            calls=(tmp/'calls.log').read_text().splitlines(); self.assertEqual(len(calls),len(expected))
            self.assertFalse(any('/repos/abutun/appetit' in c for c in calls))
            for app in updated:
                if app.get('sourceAvailable') is False:
                    self.assertNotIn('stars',app); self.assertNotIn('forks',app)
                else:
                    self.assertEqual((app['stars'],app['forks']),(12,3))

if __name__=='__main__': unittest.main()
