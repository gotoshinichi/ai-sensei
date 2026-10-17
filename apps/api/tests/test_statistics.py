import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.main import Numbers, Submission, statistics, submit
from pydantic import ValidationError

class StatisticsTests(unittest.TestCase):
    def test_reference(self):
        result = statistics(Numbers(values=[2,4,4,6,9]))
        self.assertEqual((result['mean'], result['median'], result['modes']), (5,4,[4]))
    def test_even_and_ties(self):
        self.assertEqual(statistics(Numbers(values=[2,4,6,8]))['median'], 5)
        self.assertEqual(statistics(Numbers(values=[2,2,4,4,6]))['modes'], [2,4])
        self.assertEqual(statistics(Numbers(values=[2,4,6]))['modes'], [])
    def test_invalid(self):
        for values in ([], [-1], [float('nan')], [float('inf')]):
            with self.assertRaises(ValidationError): Numbers(values=values)
    def test_grading(self):
        self.assertEqual(submit(Submission(answer=5, explanation='ならす'))['score'],4)
        self.assertEqual(submit(Submission(answer=6, explanation='考えた'))['score'],0)
