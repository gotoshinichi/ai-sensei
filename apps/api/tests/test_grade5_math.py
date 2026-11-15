import ast
import json
import re
import sys
import unittest
from fractions import Fraction
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from pydantic import ValidationError
from app.ai.grade5_math import grade5_catalog,build_grade5_instructions,grade5_writing_rubrics
from app.api import teacher

def numeric(expression):
    text=expression.replace('×','*').replace('÷','/').replace('−','-').strip()
    tree=ast.parse(text,mode='eval')
    def calc(n):
        if isinstance(n,ast.Constant) and isinstance(n.value,(int,float)): return Fraction(str(n.value))
        if isinstance(n,ast.UnaryOp) and isinstance(n.op,ast.USub): return -calc(n.operand)
        if isinstance(n,ast.BinOp):
            a,b=calc(n.left),calc(n.right)
            if isinstance(n.op,ast.Add): return a+b
            if isinstance(n.op,ast.Sub): return a-b
            if isinstance(n.op,ast.Mult): return a*b
            if isinstance(n.op,ast.Div): return a/b
        raise ValueError(text)
    return calc(tree.body)

class Grade5Tests(unittest.TestCase):
    def test_curriculum_coverage_and_stable_ids(self):
        courses=list(grade5_catalog().values())
        self.assertEqual(len(courses),21)
        self.assertEqual({s for c in courses for s in c['standards']},{f'{d}({i})' for d,count in [('A',6),('B',4),('C',3),('D',2)] for i in range(1,count+1)})
        ids=[]
        for c in courses:
            self.assertEqual(c['grade'],5)
            self.assertEqual(len(c['units']),3)
            self.assertTrue(c['introduction']['scene'])
            for u in c['units']:
                ids.append(u['id'])
                self.assertTrue(u['text'] and u['example']['reason'] and u['goal'])
                self.assertTrue(u['lab']['min']<=u['lab']['initial']<=u['lab']['max'])
                self.assertEqual(len(u['questions']),3)
                self.assertTrue(u['writingTasks'])
            for q in c['reviewQuestions']:
                self.assertEqual(q['topic'],c['topic'])
                self.assertTrue(1<=q['unit']<=len(c['units']))
        self.assertEqual(len(ids),len(set(ids)))

    def test_writing_rubrics_are_complete_and_server_only(self):
        rubrics=grade5_writing_rubrics()
        courses=grade5_catalog()
        self.assertEqual(set(rubrics),set(courses))
        self.assertNotIn('"rubric"',json.dumps(courses))
        for topic,c in courses.items():
            self.assertEqual(set(rubrics[topic]),{u['id'] for u in c['units']})
            for u in c['units']:
                self.assertEqual(set(rubrics[topic][u['id']]),{t['id'] for t in u['writingTasks']})
                self.assertTrue(all(rubrics[topic][u['id']].values()))

    def test_choices_and_all_published_calculations(self):
        ids=[];equations=0
        for c in grade5_catalog().values():
            questions=c['reviewQuestions']+[q for u in c['units'] for q in u['questions']]
            for q in questions:
                ids.append(q['id'])
                self.assertEqual(len(q['options']),4,q['id'])
                self.assertEqual(q['options'].count(q['answer']),1,q['id'])
                self.assertEqual(len(set(q['options'])),4,q['id'])
                values=[]
                for opt in q['options']:
                    if re.fullmatch(r'\d+(?:\.\d+)?(?:/\d+)?',opt):values.append(numeric(opt))
                self.assertEqual(len(values),len(set(values)),q['id'])
                if q.get('expression'):
                    self.assertEqual(len(q['expressionOptions']),4)
                    self.assertEqual(q['expressionOptions'].count(q['expression']),1)
                    answer=re.match(r'[\d./]+',q['answer']).group()
                    self.assertEqual(numeric(q['expression']),numeric(answer),q['id'])
            formulas=[e['formula'] for u in c['units'] for e in [u['example'],*u.get('extraExamples',[])]]+[q['calculation'] for q in questions]
            for formula in formulas:
                for line in formula.splitlines():
                    if not line or any(x in line for x in ('□','△','余り')):continue
                    sides=line.split('=')
                    if len(sides)<2:continue
                    results=[numeric(x) for x in sides]
                    self.assertTrue(all(v==results[0] for v in results),line)
                    equations+=1
        self.assertEqual(len(ids),252)
        self.assertEqual(len(ids),len(set(ids)))
        self.assertGreaterEqual(equations,80)

    def test_grade_scope_and_answer_redaction(self):
        for topic,c in grade5_catalog().items():
            for unit in (0,1,len(c['units'])):
                scope=teacher.ScopeRequest(grade_id='grade5',topic=topic,unit=unit)
                self.assertEqual(scope.scope()[0:3],('grade5','math',topic))
                self.assertGreaterEqual(scope.legacy_unit(),5000)
                text=build_grade5_instructions(topic,unit,'assessment')
                self.assertIn('小学5年生',text)
                for secret in ('"questions"','"reviewQuestions"','"rubric"','"writingTasks"','"expressionOptions"'):
                    self.assertNotIn(secret,text)
            for bad in ({'grade_id':'grade6'},{'grade_id':'grade5','subject_id':'science'},{'grade_id':'grade5','unit':4}):
                with self.assertRaises(ValidationError):teacher.ScopeRequest(**({'topic':topic,'unit':1}|bad))
        with self.assertRaises(ValidationError):teacher.ScopeRequest(grade_id='grade5',topic='g5-../../secret',unit=0)
        with self.assertRaises(ValidationError):teacher.ScopeRequest(grade_id='grade5',topic='g5-curriculum',unit=1)
        self.assertEqual(teacher.ScopeRequest(grade_id='grade5',topic='g5-curriculum',unit=0).scope()[-1],'introduction')

    def test_writing_uses_grade5_server_task(self):
        body=teacher.WritingSubmission(grade_id='grade5',topic='g5-speed',unit=3,task_id='challenge',text='1分あたりにそろえて比べます。')
        teacher.calls.clear()
        with patch.object(teacher,'settings',SimpleNamespace(mode='openai',api_key='test')),patch.object(teacher,'generate',return_value='添削') as generate:
            result=teacher.writing_feedback(body)
        self.assertEqual(result['feedback'],'添削')
        self.assertIn('小学5年生',generate.call_args.args[0])
        self.assertIn('900m',generate.call_args.args[0])
        self.assertEqual(generate.call_args.args[1],[])
        with self.assertRaises(ValidationError):teacher.WritingSubmission(topic='g5-speed',unit=1,task_id='explain',text='文')
        with self.assertRaises(ValidationError):teacher.WritingSubmission(grade_id='grade5',topic='ratio',unit=1,task_id='explain',text='文')
        with self.assertRaises(ValidationError):teacher.WritingSubmission(grade_id='grade5',topic='g5-speed',unit=4,task_id='explain',text='文')

if __name__=='__main__': unittest.main()
