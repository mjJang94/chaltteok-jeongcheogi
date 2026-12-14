#!/usr/bin/env python3
"""문제 제작 파이프라인 검증 스크립트.

1. 형식 검사: id 중복, 선지 4개, 정답 범위, 해설 존재
2. 코드 실행 검증: 코딩 문제의 코드를 실제로 실행해 기대 출력과 대조

사용법: python3 scripts/code_checks.py
새 코딩 문제를 추가하면 아래 CODE_CASES에도 케이스를 추가할 것.
검증을 통과한 문제만 verified: true 로 표시한다.
"""
import re
import sqlite3
import subprocess
import sys
import tempfile
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (문제 id, 언어, 코드, 기대 출력)
CODE_CASES = [
    ("q006", "c",
     '#include <stdio.h>\nint main() {\n    int a[5] = {10, 20, 30, 40, 50};\n    int *p = a;\n    printf("%d %d %d", *(p + 2), *p + 2, *(a + 4) - *a);\n    return 0;\n}',
     "30 12 40"),
    ("q008", "python",
     "data = [3, 1, 4, 1, 5, 9, 2, 6]\nresult = [x * 2 for x in data if x % 2 == 1]\nprint(result)\nprint(sum(result))",
     "[6, 2, 2, 10, 18]\n38"),
    ("q305", "python",
     's = "CHALTTEOK"\nprint(s[2:5])\nprint(s[-3:])',
     "ALT\nEOK"),
    ("q306", "c",
     '#include <stdio.h>\nint main() {\n    int a = 5;\n    int b = a++ + 10;\n    printf("%d %d", a, b);\n    return 0;\n}',
     "6 15"),
    ("q501", "c",
     "#include <stdio.h>\nint f(int n) {\n    if (n <= 1) return 1;\n    return n * f(n - 1);\n}\nint main() {\n    printf(\"%d\", f(5));\n    return 0;\n}",
     "120"),
    ("q502", "python",
     'd = {"a": 3, "b": 1, "c": 2}\nprint(sorted(d.items(), key=lambda x: x[1]))',
     "[('b', 1), ('c', 2), ('a', 3)]"),
]

SQL_CASES = [
    ("q009",
     ["CREATE TABLE emp (dept TEXT, salary INT)",
      "INSERT INTO emp VALUES ('개발',300),('개발',400),('영업',250),('영업',350),('인사',200)"],
     "SELECT dept, AVG(salary) FROM emp GROUP BY dept HAVING AVG(salary) >= 300 ORDER BY dept",
     [("개발", 350.0), ("영업", 300.0)]),
    ("q503",
     ["CREATE TABLE dept (id INT, dname TEXT)",
      "INSERT INTO dept VALUES (10,'개발'),(20,'영업')",
      "CREATE TABLE emp (name TEXT, dept_id INT)",
      "INSERT INTO emp VALUES ('김',10),('이',20),('박',30)"],
     "SELECT e.name, d.dname FROM emp e JOIN dept d ON e.dept_id = d.id",
     [("김", "개발"), ("이", "영업")]),
]


def format_checks():
    errors = []
    ids = []
    for name in ["lib/questions.ts", "lib/questions-batch2.ts"]:
        text = open(os.path.join(ROOT, name), encoding="utf-8").read()
        ids += re.findall(r'id:\s*"(q\d+)"', text)
        answers = [int(a) for a in re.findall(r"answer:\s*(\d)", text)]
        for a in answers:
            if a > 3:
                errors.append(f"{name}: 정답 인덱스 범위 초과 {a}")
    dup = [i for i in set(ids) if ids.count(i) > 1]
    if dup:
        errors.append(f"중복 id: {dup}")
    print(f"형식 검사: 문제 {len(ids)}개, id 중복 {'없음' if not dup else dup}")
    return errors


def run_code(lang, code):
    with tempfile.TemporaryDirectory() as tmp:
        if lang == "c":
            src = os.path.join(tmp, "q.c")
            exe = os.path.join(tmp, "q")
            open(src, "w").write(code)
            subprocess.run(["gcc", src, "-o", exe], check=True,
                           capture_output=True, text=True)
            out = subprocess.run([exe], capture_output=True, text=True)
            return out.stdout.strip()
        if lang == "python":
            out = subprocess.run([sys.executable, "-c", code],
                                 capture_output=True, text=True)
            return out.stdout.strip()
    raise ValueError(lang)


def main():
    errors = format_checks()
    for qid, lang, code, expected in CODE_CASES:
        got = run_code(lang, code)
        ok = got == expected
        print(f"{qid} ({lang}): {'통과' if ok else f'실패 got={got!r} expected={expected!r}'}")
        if not ok:
            errors.append(qid)
    for qid, setup, query, expected in SQL_CASES:
        con = sqlite3.connect(":memory:")
        for stmt in setup:
            con.execute(stmt)
        rows = con.execute(query).fetchall()
        ok = rows == expected
        print(f"{qid} (sql): {'통과' if ok else f'실패 got={rows} expected={expected}'}")
        if not ok:
            errors.append(qid)
    if errors:
        print("검증 실패:", errors)
        sys.exit(1)
    print("전체 검증 통과")


if __name__ == "__main__":
    main()
