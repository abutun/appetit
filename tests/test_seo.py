"""Crawlable catalog must accurately reflect the existing public inventory."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import unittest
from xml.etree import ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
HOST="https://apps.ahmet.sh/"
APPS=json.loads((ROOT/"apps.json").read_text())["apps"]

class Document(HTMLParser):
    def __init__(self,html):
        super().__init__(convert_charrefs=True)
        self.canonical=[]; self.meta={}; self.entries=[]; self.h1=0; self.ld=[]; self.entry=None; self.jsonld=False
        self.feed(html)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="link" and a.get("rel")=="canonical":self.canonical.append(a["href"])
        if tag=="meta" and a.get("property"):self.meta[a["property"]]=a.get("content")
        if tag=="h1":self.h1+=1
        if tag=="li" and "data-catalog-id" in a:self.entry={"id":a["data-catalog-id"],"href":None,"text":""}
        if tag=="a" and self.entry is not None:self.entry["href"]=a.get("href")
        if tag=="script" and a.get("type")=="application/ld+json":self.jsonld=True
    def handle_data(self,text):
        if self.entry is not None:self.entry["text"]+=text
        if self.jsonld:self.ld.append(text)
    def handle_endtag(self,tag):
        if tag=="li" and self.entry is not None:self.entries.append(self.entry);self.entry=None
        if tag=="script":self.jsonld=False

class SEOTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):cls.page=Document((ROOT/"index.html").read_text())
    def test_static_visible_list_matches_public_inventory(self):
        self.assertEqual(self.page.h1,1)
        self.assertEqual(len(self.page.entries),len(APPS))
        self.assertEqual({r["id"] for r in self.page.entries},{a["id"] for a in APPS})
        for a in APPS:
            with self.subTest(app=a["id"]):
                row=next(r for r in self.page.entries if r["id"]==a["id"])
                self.assertIn(a["name"],row["text"]);self.assertIn(a["subtitle"],row["text"])
                self.assertEqual(row["href"],a.get("homepage") or a["github"])
    def test_canonical_social_root_only(self):
        self.assertEqual(self.page.canonical,[HOST])
        self.assertEqual(self.page.meta.get("og:url"),HOST)
        self.assertTrue(self.page.meta["og:title"]);self.assertTrue(self.page.meta["og:description"])
        img=self.page.meta["og:image"]; self.assertTrue(img.startswith(HOST))
        self.assertTrue((ROOT/urlsplit(img).path.lstrip("/")).is_file())
    def test_sitemap_and_robots(self):
        self.assertTrue((ROOT/"sitemap.xml").is_file())
        tree=ET.parse(ROOT/"sitemap.xml")
        ns={"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
        self.assertEqual([el.text for el in tree.findall("s:url/s:loc",ns)],[HOST])
        self.assertEqual((ROOT/"robots.txt").read_text(),"User-agent: *\nAllow: /\n\nSitemap: "+HOST+"sitemap.xml\n")
    def test_structured_list_is_only_existing_products(self):
        self.assertTrue(self.page.ld)
        ld=json.loads("".join(self.page.ld)); self.assertEqual(ld["@type"],"ItemList")
        items=ld["itemListElement"]
        products=[a for a in APPS if a.get("sourceAvailable") is False]
        self.assertEqual([(i["position"],i["name"],i["url"]) for i in items],[(n,a["name"],a["homepage"]) for n,a in enumerate(products,1)])
        self.assertEqual(ld["numberOfItems"],len(products))
        self.assertNotIn("aggregateRating",json.dumps(ld)); self.assertNotIn("offers",json.dumps(ld))

if __name__=="__main__":unittest.main()
