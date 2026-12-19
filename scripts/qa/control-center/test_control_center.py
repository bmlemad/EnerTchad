import copy
import json
from pathlib import Path
import unittest
from control_center import evaluate, render

SAMPLE=json.loads(Path(__file__).with_name("sample.json").read_text())
class TestEvidence(unittest.TestCase):
    def status(self,data,key):
        return next(r for r in evaluate(data)["rows"] if r["id"]==key)["status"]
    def test_mismatch_revision(self): self.assertEqual(self.status(SAMPLE,"revision"),"failure")
    def test_failed_route(self): self.assertEqual(self.status(SAMPLE,"availability"),"failure")
    def test_wrong_revision_not_green(self): self.assertEqual(self.status(SAMPLE,"qa"),"warning")
    def test_freshness(self): self.assertEqual(self.status(SAMPLE,"dns"),"stale")
    def test_missing_mail(self): self.assertEqual(self.status(SAMPLE,"mail"),"unknown")
    def test_thresholds(self):
        d=copy.deepcopy(SAMPLE)
        for score, status in ((89,"warning"),(90,"ok")):
            d["observations"]["performance"]["value"]=score
            self.assertEqual(self.status(d,"performance"),status)
        for days,status in ((0,"failure"),(29,"warning"),(30,"ok")):
            d["observations"]["tls"]["value"]=days
            self.assertEqual(self.status(d,"tls"),status)
    def test_reject_real_mode(self):
        d=copy.deepcopy(SAMPLE);d["mode"]="live"
        with self.assertRaises(ValueError): evaluate(d)
    def test_reject_secret_or_freeform_metadata(self):
        d=copy.deepcopy(SAMPLE);d["observations"]["mail"]={"at":d["as_of"],"value":"pass","email":"not-allowed"}
        with self.assertRaises(ValueError): evaluate(d)
    def test_reject_future_and_invalid_counts(self):
        d=copy.deepcopy(SAMPLE);d["observations"]["qa"]["at"]="2027-01-01T00:00:00Z"
        with self.assertRaises(ValueError): evaluate(d)
        d=copy.deepcopy(SAMPLE);d["observations"]["qa"]["value"]={"passed":19,"total":18}
        with self.assertRaises(ValueError): evaluate(d)
    def test_report(self):
        r=evaluate(SAMPLE);h=render(r);self.assertEqual(len(r["rows"]),10)
        self.assertIn("données fictives",h);self.assertIn("noindex,nofollow",h)
        self.assertNotIn("<script",h);self.assertNotIn("http://",h);self.assertNotIn("https://",h)
if __name__=="__main__": unittest.main()
