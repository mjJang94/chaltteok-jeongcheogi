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

CODE_CASES += [
    ("q307", "c",
     "#include <stdio.h>\nint main() {\n    int sum = 0;\n    for (int i = 1; i <= 10; i++) {\n        if (i % 2 == 0) sum += i;\n    }\n    printf(\"%d\", sum);\n    return 0;\n}",
     "30"),
    ("q310", "python",
     "nums = [5, 2, 8, 1]\nnums.sort()\nprint(nums[0], nums[-1])",
     "1 8"),
    ("q314", "c",
     '#include <stdio.h>\nint main() {\n    char s[] = "HELLO";\n    printf("%d", (int)sizeof(s));\n    return 0;\n}',
     "6"),
    ("q507", "c",
     "#include <stdio.h>\nint main() {\n    int a[3][3] = {{1,2,3},{4,5,6},{7,8,9}};\n    int sum = 0;\n    for (int i = 0; i < 3; i++) sum += a[i][i];\n    printf(\"%d\", sum);\n    return 0;\n}",
     "15"),
    ("q508", "python",
     'words = ["apple", "banana", "kiwi"]\nresult = [w.upper() for w in words if len(w) > 4]\nprint(result)',
     "['APPLE', 'BANANA']"),
    ("q513", "c",
     "#include <stdio.h>\nint main() {\n    int x = 10;\n    int *p = &x;\n    *p = 20;\n    printf(\"%d\", x);\n    return 0;\n}",
     "20"),
]

SQL_CASES = [
    ("q009",
     ["CREATE TABLE emp (dept TEXT, salary INT)",
      "INSERT INTO emp VALUES ('개발',300),('개발',400),('영업',250),('영업',350),('인사',200)"],
     "SELECT dept, AVG(salary) FROM emp GROUP BY dept HAVING AVG(salary) >= 300 ORDER BY dept",
     [("개발", 350.0), ("영업", 300.0)]),
    ("q207",
     ["CREATE TABLE emp (salary INT)",
      "INSERT INTO emp VALUES (300),(400),(500)"],
     "SELECT COUNT(*), SUM(salary) FROM emp WHERE salary >= 400",
     [(2, 900)]),
    ("q509",
     ["CREATE TABLE emp (name TEXT, salary INT)",
      "INSERT INTO emp VALUES ('김',300),('이',500),('박',400)"],
     "SELECT name FROM emp ORDER BY salary DESC LIMIT 1",
     [("이",)]),
    ("q503",
     ["CREATE TABLE dept (id INT, dname TEXT)",
      "INSERT INTO dept VALUES (10,'개발'),(20,'영업')",
      "CREATE TABLE emp (name TEXT, dept_id INT)",
      "INSERT INTO emp VALUES ('김',10),('이',20),('박',30)"],
     "SELECT e.name, d.dname FROM emp e JOIN dept d ON e.dept_id = d.id",
     [("김", "개발"), ("이", "영업")]),
]


# 배치 4 (2026-12-15) + 기존 Java 문제 소급 검증 (JDK 설치 후)
CODE_CASES += [
    ("q007", "java",
     'class A { void show() { System.out.println("A"); } }\nclass B extends A { void show() { System.out.println("B"); } }\npublic class Main {\n    public static void main(String[] args) {\n        A obj = new B();\n        obj.show();\n    }\n}',
     "B"),
    ("q504", "java",
     'class Calc {\n    int add(int a, int b) { return a + b; }\n    double add(double a, double b) { return a + b; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Calc c = new Calc();\n        System.out.println(c.add(1, 2));\n    }\n}',
     "3"),
    ("q510", "java",
     'public class Main {\n    public static void main(String[] args) {\n        String s1 = "JAVA";\n        String s2 = new String("JAVA");\n        System.out.println(s1.equals(s2));\n        System.out.println(s1 == s2);\n    }\n}',
     "true\nfalse"),
    ("q519", "c",
     "#include <stdio.h>\nstruct Item { int price; int qty; };\nint main() {\n    struct Item items[3] = {{100, 2}, {200, 3}, {300, 1}};\n    struct Item *p = items;\n    p += 1;\n    printf(\"%d\", p->price * p->qty + (p - 1)->price);\n    return 0;\n}",
     "700"),
    ("q520", "c",
     "#include <stdio.h>\nint main() {\n    int x = 7;\n    int *p = &x;\n    int **pp = &p;\n    **pp += 5;\n    printf(\"%d %d\", x, *p);\n    return 0;\n}",
     "12 12"),
    ("q521", "c",
     '#include <stdio.h>\nint main() {\n    char *names[] = {"kim", "lee", "park"};\n    printf("%c %s", names[1][0], names[2]);\n    return 0;\n}',
     "l park"),
    ("q522", "java",
     'class Parent {\n    int x = 10;\n    int get() { return x; }\n}\nclass Child extends Parent {\n    int x = 20;\n    void print() {\n        System.out.println(x + " " + super.x + " " + get());\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Child().print();\n    }\n}',
     "20 10 10"),
    ("q523", "java",
     'public class Main {\n    public static void main(String[] args) {\n        int[][] a = {{1, 2}, {3, 4}};\n        int[] row = a[0];\n        row[1] = 99;\n        a[1] = a[0];\n        a[1][0] = 77;\n        System.out.println(a[0][0] + " " + a[0][1] + " " + a[1][1]);\n    }\n}',
     "77 99 99"),
    ("q524", "java",
     'class Box {\n    int w, h;\n    Box(int w) { this(w, w); }\n    Box(int w, int h) { this.w = w; this.h = h; }\n    int area() { return w * h; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new Box(3).area() + " " + new Box(3, 4).area());\n    }\n}',
     "9 12"),
    ("q525", "python",
     "def add(item, box=[]):\n    box.append(item)\n    return box\n\nprint(add(1))\nprint(add(2))\nprint(add(3, []))",
     "[1]\n[1, 2]\n[3]"),
    ("q526", "python",
     "a = {1, 2, 3, 4}\nb = {3, 4, 5}\nprint(sorted(a - b), sorted(a & b), sorted(a | b))",
     "[1, 2] [3, 4] [1, 2, 3, 4, 5]"),
    ("q544", "c",
     '#include <stdio.h>\nint main() {\n    int a = 12, b = 10;\n    printf("%d %d %d", a & b, a | b, a ^ b);\n    return 0;\n}',
     "8 14 6"),
    ("q545", "java",
     "interface Shape {\n    int area();\n}\nclass Square implements Shape {\n    int s;\n    Square(int s) { this.s = s; }\n    public int area() { return s * s; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Shape sh = new Square(5);\n        System.out.println(sh.area());\n    }\n}",
     "25"),
    ("q546", "python",
     "a, b, *rest = [1, 2, 3, 4, 5]\nprint(a, b, rest)\nprint(rest[-1] + a)",
     "1 2 [3, 4, 5]\n6"),
    ("q548", "java",
     'enum Level { LOW, MEDIUM, HIGH }\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(Level.MEDIUM.ordinal() + " " + Level.values().length);\n    }\n}',
     "1 3"),
]

SQL_CASES += [
    ("q527",
     ["CREATE TABLE dept (id INT, dname TEXT)",
      "INSERT INTO dept VALUES (10,'개발'),(20,'영업'),(30,'인사')",
      "CREATE TABLE emp (name TEXT, dept_id INT)",
      "INSERT INTO emp VALUES ('김',10),('이',20),('박',20)"],
     "SELECT COUNT(*) FROM dept d LEFT JOIN emp e ON e.dept_id = d.id WHERE e.name IS NULL",
     [(1,)]),
    ("q528",
     ["CREATE TABLE emp (salary INT)",
      "INSERT INTO emp VALUES (300),(400),(500),(600)"],
     "SELECT COUNT(*) FROM emp WHERE salary > (SELECT AVG(salary) FROM emp)",
     [(2,)]),
    ("q529",
     ["CREATE TABLE student (name TEXT, score INT)",
      "INSERT INTO student VALUES ('김',90),('이',90),('박',80)"],
     "SELECT name FROM student ORDER BY score DESC, name ASC",
     [("김",), ("이",), ("박",)]),
    ("q547",
     ["CREATE TABLE emp (name TEXT, salary INT)",
      "INSERT INTO emp VALUES ('김',300),('이',450),('최',200)",
      "UPDATE emp SET salary = salary + 100 WHERE name = '김'",
      "INSERT INTO emp VALUES ('박', 500)",
      "DELETE FROM emp WHERE salary < 400"],
     "SELECT name, salary FROM emp ORDER BY salary",
     [("김", 400), ("이", 450), ("박", 500)]),
]


CODE_CASES += [
    ('q601', 'c',
     '#include <stdio.h>\nint main() {\n    int a[] = {5, 3, 8, 1};\n    int *p = a + 3;\n    printf("%d %d", *p, *(p - 2));\n    return 0;\n}',
     '1 3'),
    ('q602', 'c',
     '#include <stdio.h>\nint f() {\n    static int n = 0;\n    n += 2;\n    return n;\n}\nint main() {\n    printf("%d ", f());\n    printf("%d", f());\n    return 0;\n}',
     '2 4'),
    ('q603', 'c',
     '#include <stdio.h>\nint main() {\n    char s[] = "KOREA";\n    char *p = s;\n    p += 2;\n    printf("%s %c", p, *s);\n    return 0;\n}',
     'REA K'),
    ('q604', 'java',
     'class Animal {\n    String sound() { return "동물 소리"; }\n}\nclass Dog extends Animal {\n    String sound() { return "멍멍"; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        System.out.println(a.sound());\n    }\n}',
     '멍멍'),
    ('q605', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        String s = "Java";\n        String t = s;\n        s = s.concat("21");\n        System.out.println(s + " " + t);\n    }\n}',
     'Java21 Java'),
    ('q606', 'java',
     'public class Main {\n    static int f() {\n        try {\n            return 1;\n        } finally {\n            System.out.print("F");\n        }\n    }\n    public static void main(String[] args) {\n        System.out.print(f());\n    }\n}',
     'F1'),
    ('q607', 'python',
     'd = {"a": 1, "b": 3}\nprint(d.get("b"), d.get("d", 0))',
     '3 0'),
    ('q608', 'python',
     'a = [[1, 2], [3]]\nb = a.copy()\nb[0][0] = 9\nprint(a, b)',
     '[[9, 2], [3]] [[9, 2], [3]]'),
    ('q636', 'c',
     '#include <stdio.h>\n#include <stdlib.h>\nint main() {\n    int *p = (int *)malloc(sizeof(int) * 3);\n    p[0] = 2; p[1] = 4; p[2] = 6;\n    printf("%d", p[0] + p[1] + p[2]);\n    free(p);\n    return 0;\n}',
     '12'),
    ('q637', 'java',
     'abstract class Shape {\n    abstract String name();\n}\nclass Circle extends Shape {\n    String name() { return "원"; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Shape s = new Circle();\n        System.out.println(s.name());\n    }\n}',
     '원'),
    ('q638', 'python',
     'for i, v in enumerate(["a", "b"], start=1):\n    print(f"{i}:{v}", end=" ")',
     '1:a 2:b'),
    ('q640', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        int season = 2;\n        switch (season) {\n            case 1: System.out.println("봄"); break;\n            case 2: System.out.println("여름"); break;\n            case 3: System.out.println("가을"); break;\n            default: System.out.println("겨울");\n        }\n    }\n}',
     '여름'),
]

SQL_CASES += [
    ('q609',
     ['CREATE TABLE dept (id INT, dname TEXT)', "INSERT INTO dept VALUES (1,'개발'),(2,'영업'),(3,'인사')", 'CREATE TABLE emp (id INT, dept_id INT)', 'INSERT INTO emp VALUES (1,1),(2,1),(3,2)'],
     'SELECT d.dname, COUNT(e.id) FROM dept d LEFT JOIN emp e ON e.dept_id = d.id GROUP BY d.dname ORDER BY d.id',
     [('개발', 2), ('영업', 1), ('인사', 0)]),
    ('q610',
     ['CREATE TABLE emp (salary INT)', 'INSERT INTO emp VALUES (250),(350),(450)'],
     "SELECT CASE WHEN salary >= 400 THEN 'A' WHEN salary >= 300 THEN 'B' ELSE 'C' END AS grade, COUNT(*) FROM emp GROUP BY grade ORDER BY grade",
     [('A', 1), ('B', 1), ('C', 1)]),
    ('q639',
     ['CREATE TABLE a (n INT)', 'INSERT INTO a VALUES (1),(2),(3)', 'CREATE TABLE b (n INT)', 'INSERT INTO b VALUES (2),(3),(4)'],
     'SELECT n FROM a EXCEPT SELECT n FROM b',
     [(1,)]),
]


# 배치 6 (2026-12-16)
CODE_CASES += [
    ('q701', 'c',
     '#include <stdio.h>\nint main() {\n    int x = 2;\n    switch (x) {\n        case 1: printf("A");\n        case 2: printf("B");\n        case 3: printf("C"); break;\n        default: printf("D");\n    }\n    return 0;\n}',
     'BC'),
    ('q702', 'c',
     '#include <stdio.h>\n#include <string.h>\nint main() {\n    char a[] = "apple";\n    char b[] = "apply";\n    printf("%d %d", (int)strlen(a), strcmp(a, b) == 0);\n    return 0;\n}',
     '5 0'),
    ('q703', 'c',
     '#include <stdio.h>\nvoid swap(int *a, int *b) {\n    int t = *a;\n    *a = *b;\n    *b = t;\n}\nint main() {\n    int x = 3, y = 7;\n    swap(&x, &y);\n    printf("%d %d", x, y);\n    return 0;\n}',
     '7 3'),
    ('q704', 'java',
     'class Counter {\n    static int count = 0;\n    Counter() { count++; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Counter();\n        new Counter();\n        Counter c = new Counter();\n        System.out.println(Counter.count);\n    }\n}',
     '3'),
    ('q705', 'java',
     'public class Main {\n    static void f(int n, int[] a) {\n        n = 99;\n        a[0] = 99;\n    }\n    public static void main(String[] args) {\n        int x = 1;\n        int[] arr = {1, 2};\n        f(x, arr);\n        System.out.println(x + " " + arr[0]);\n    }\n}',
     '1 99'),
    ('q706', 'java',
     'class Book {\n    String title;\n    Book(String t) { title = t; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Book[] books = {new Book("자바"), new Book("C")};\n        System.out.println(books[1].title + " " + books.length);\n    }\n}',
     'C 2'),
    ('q707', 'python',
     's = "2026-12-16"\nparts = s.split("-")\nprint(parts[1], int(parts[0]) + 1)',
     '12 2027'),
    ('q708', 'python',
     'class Student:\n    school = "찰떡고"\n    def __init__(self, name):\n        self.name = name\n\na = Student("민수")\nb = Student("지연")\na.school = "다른고"\nprint(a.school, b.school, Student.school)',
     '다른고 찰떡고 찰떡고'),
    ('q734', 'c',
     '#include <stdio.h>\nint main() {\n    int a = 5;\n    int b = (a > 3) ? a++ : a--;\n    printf("%d %d", a, b);\n    return 0;\n}',
     '6 5'),
    ('q735', 'python',
     'a = [1, 2, 3, 4, 5, 6]\nprint(a[::2], a[::-1][0])',
     '[1, 3, 5] 6'),
    ('q751', 'c',
     '#include <stdio.h>\nint main() {\n    printf("%d %d", 2 + 3 * 4, 1 << 2 + 1);\n    return 0;\n}',
     '14 8'),
    ('q752', 'c',
     '#include <stdio.h>\nint main() {\n    int a[] = {5, 1, 4, 2};\n    int swaps = 0;\n    for (int i = 0; i < 3; i++) {\n        for (int j = 0; j < 3 - i; j++) {\n            if (a[j] > a[j + 1]) {\n                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;\n                swaps++;\n            }\n        }\n    }\n    printf("%d %d %d %d 교환 %d회", a[0], a[1], a[2], a[3], swaps);\n    return 0;\n}',
     '1 2 4 5 교환 4회'),
    ('q753', 'c',
     '#include <stdio.h>\nint stack[10];\nint top = -1;\nvoid push(int v) { stack[++top] = v; }\nint pop() { return stack[top--]; }\nint main() {\n    push(10);\n    push(20);\n    push(30);\n    int v = pop();\n    printf("%d %d", v, stack[top]);\n    return 0;\n}',
     '30 20'),
    ('q754', 'java',
     'interface Calc {\n    int apply(int a, int b);\n}\npublic class Main {\n    public static void main(String[] args) {\n        Calc add = (a, b) -> a + b;\n        System.out.println(add.apply(3, 4));\n    }\n}',
     '7'),
    ('q755', 'java',
     'class Box<T> {\n    T value;\n    Box(T v) { value = v; }\n    T get() { return value; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Box<String> b = new Box<>("찰떡");\n        Box<Integer> n = new Box<>(7);\n        System.out.println(b.get() + " " + (n.get() + 1));\n    }\n}',
     '찰떡 8'),
    ('q756', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        StringBuilder sb = new StringBuilder("abc");\n        sb.append("d");\n        sb.reverse();\n        System.out.println(sb);\n    }\n}',
     'dcba'),
    ('q757', 'python',
     'print(int("10") + int(3.9), len("찰떡"))',
     '13 2'),
    ('q758', 'python',
     'names = ["김", "이"]\nscores = [90, 80]\nprint(list(zip(names, scores)))',
     "[('김', 90), ('이', 80)]"),
]

SQL_CASES += [
    ('q709',
     ['CREATE TABLE dept (id INT, dname TEXT)', "INSERT INTO dept VALUES (10,'개발'),(20,'영업'),(30,'인사')", 'CREATE TABLE emp (dept_id INT)', 'INSERT INTO emp VALUES (10),(20)'],
     'SELECT dname FROM dept d\nWHERE EXISTS (SELECT 1 FROM emp e WHERE e.dept_id = d.id)\nORDER BY d.id',
     [('개발',), ('영업',)]),
    ('q710',
     ['CREATE TABLE emp (dept TEXT)', "INSERT INTO emp VALUES ('개발'),('개발'),('영업'),(NULL)"],
     'SELECT COUNT(DISTINCT dept) FROM emp',
     [(2,)]),
    ('q711',
     ['CREATE TABLE member (name TEXT)', "INSERT INTO member VALUES ('김철수'),('김민수'),('이철수'),('박민철')"],
     "SELECT COUNT(*) FROM member WHERE name LIKE '%민_'",
     [(2,)]),
    ('q759',
     ['CREATE TABLE emp (name TEXT, dept TEXT, salary INT)', "INSERT INTO emp VALUES ('김','개발',300),('이','개발',500),('박','영업',400)"],
     'SELECT name FROM emp e\nWHERE salary > (SELECT AVG(salary) FROM emp WHERE dept = e.dept)\nORDER BY name',
     [('이',)]),
    ('q760',
     ['CREATE TABLE emp (id INT, name TEXT, mgr INT)', "INSERT INTO emp VALUES (1,'김',NULL),(2,'이',1),(3,'박',1)"],
     'SELECT e.name, m.name FROM emp e\nJOIN emp m ON e.mgr = m.id\nORDER BY e.id',
     [('이', '김'), ('박', '김')]),
]

# 배치 7 (2026-12-17)
CODE_CASES += [
    ('q801', 'c',
     '#include <stdio.h>\nint main() {\n    int a = 12, b = 10;\n    printf("%d %d %d", a & b, a | b, a ^ b);\n    return 0;\n}',
     '8 14 6'),
    ('q802', 'c',
     '#include <stdio.h>\nint main() {\n    char s[] = "KOREA";\n    char *p = s + 1;\n    printf("%c%c", *p, *(p + 3));\n    return 0;\n}',
     'OA'),
    ('q803', 'c',
     '#include <stdio.h>\nint f(int n) {\n    if (n <= 1) return 1;\n    return f(n - 1) + f(n - 2);\n}\nint main() {\n    printf("%d", f(6));\n    return 0;\n}',
     '13'),
    ('q804', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        String s = "information";\n        System.out.println(s.substring(2, 5) + " " + s.indexOf("m"));\n    }\n}',
     'for 5'),
    ('q805', 'java',
     'import java.util.ArrayList;\npublic class Main {\n    public static void main(String[] args) {\n        ArrayList<Integer> list = new ArrayList<>();\n        list.add(10);\n        list.add(20);\n        list.add(30);\n        list.remove(1);\n        list.add(40);\n        System.out.println(list + " " + list.size());\n    }\n}',
     '[10, 30, 40] 3'),
    ('q806', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        try {\n            int x = 10 / 0;\n            System.out.print("A");\n        } catch (ArithmeticException e) {\n            System.out.print("B");\n        } finally {\n            System.out.print("C");\n        }\n    }\n}',
     'BC'),
    ('q807', 'python',
     'a = {1, 2, 3, 4}\nb = {3, 4, 5}\nprint(sorted(a & b), sorted(a | b))',
     '[3, 4] [1, 2, 3, 4, 5]'),
    ('q808', 'python',
     'words = [" 찰 ", " 떡 "]\nprint("-".join(w.strip() for w in words))',
     '찰-떡'),
    ('q834', 'c',
     '#include <stdio.h>\nint main() {\n    int i = 5;\n    do {\n        printf("%d", i);\n        i++;\n    } while (i < 5);\n    return 0;\n}',
     '5'),
    ('q835', 'python',
     's = "banana"\nprint({c: s.count(c) for c in "ban"})',
     "{'b': 1, 'a': 3, 'n': 2}"),
    ('q851', 'c',
     '#include <stdio.h>\nint queue[10];\nint front = 0, rear = 0;\nvoid enqueue(int v) { queue[rear++] = v; }\nint dequeue() { return queue[front++]; }\nint main() {\n    enqueue(10);\n    enqueue(20);\n    enqueue(30);\n    int v = dequeue();\n    printf("%d %d", v, queue[front]);\n    return 0;\n}',
     '10 20'),
    ('q852', 'c',
     '#include <stdio.h>\ntypedef struct {\n    int x;\n    int y;\n} Point;\nint main() {\n    Point p = {3, 4};\n    printf("%d", p.x + p.y);\n    return 0;\n}',
     '7'),
    ('q853', 'c',
     '#include <stdio.h>\nvoid f() {\n    static int count = 0;\n    count++;\n    printf("%d ", count);\n}\nint main() {\n    f();\n    f();\n    f();\n    return 0;\n}',
     '1 2 3'),
    ('q854', 'java',
     'import java.util.Arrays;\npublic class Main {\n    public static void main(String[] args) {\n        int[] a = {5, 2, 8, 1};\n        Arrays.sort(a);\n        System.out.println(a[0] + " " + a[a.length - 1]);\n    }\n}',
     '1 8'),
    ('q855', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        int a = 17, b = 5;\n        System.out.println(a / b + " " + a % b + " " + (double) a / b);\n    }\n}',
     '3 2 3.4'),
    ('q856', 'java',
     'class Sample {\n    static { System.out.print("A"); }\n    Sample() { System.out.print("B"); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Sample();\n        new Sample();\n    }\n}',
     'ABB'),
    ('q857', 'python',
     'print(1 << 4, 32 >> 2, 5 & 3)',
     '16 8 1'),
    ('q858', 'python',
     'print(type(3.0) == float, bool(0), bool("False"))',
     'True False True'),
]

SQL_CASES += [
    ('q809',
     ['CREATE TABLE emp (salary INT)', 'INSERT INTO emp VALUES (300),(450),(500),(200)'],
     'SELECT SUM(CASE WHEN salary >= 400 THEN 1 ELSE 0 END) FROM emp',
     [(2,)]),
    ('q810',
     ['CREATE TABLE dept (id INT, dname TEXT)', "INSERT INTO dept VALUES (10,'개발'),(20,'영업'),(30,'인사')", 'CREATE TABLE emp (id INT, dept_id INT)', 'INSERT INTO emp VALUES (1,10),(2,10),(3,20)'],
     'SELECT d.dname, COUNT(e.id) FROM dept d LEFT JOIN emp e ON e.dept_id = d.id GROUP BY d.dname ORDER BY d.id',
     [('개발', 2), ('영업', 1), ('인사', 0)]),
    ('q811',
     ['CREATE TABLE dept (id INT)', 'INSERT INTO dept VALUES (10),(20),(30)', 'CREATE TABLE emp (dept_id INT)', 'INSERT INTO emp VALUES (10),(20),(NULL)'],
     'SELECT COUNT(*) FROM dept WHERE id NOT IN (SELECT dept_id FROM emp)',
     [(0,)]),
    ('q859',
     ['CREATE TABLE emp (bonus INT)', 'INSERT INTO emp VALUES (100),(NULL),(50)'],
     'SELECT SUM(COALESCE(bonus, 0)) FROM emp',
     [(150,)]),
    ('q860',
     ['CREATE TABLE emp (dept TEXT, salary INT)', "INSERT INTO emp VALUES ('개발',300),('영업',400),('영업',600),('인사',700)"],
     "SELECT COUNT(*) FROM emp WHERE dept = '개발' OR dept = '영업' AND salary >= 500",
     [(2,)]),
]


# 배치 8 (2026-12-18)
CODE_CASES += [
    ('q901', 'c',
     '#include <stdio.h>\nint main() {\n    int a = 0, b = 0;\n    if (a++ && ++b) printf("X");\n    if (++a || ++b) printf("Y");\n    printf(" %d %d", a, b);\n    return 0;\n}',
     'Y 2 0'),
    ('q902', 'c',
     '#include <stdio.h>\nint main() {\n    int a[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    printf("%d %d", a[1][2], *(*(a + 1) + 1));\n    return 0;\n}',
     '6 5'),
    ('q903', 'c',
     '#include <stdio.h>\nint gcd(int a, int b) {\n    if (b == 0) return a;\n    return gcd(b, a % b);\n}\nint main() {\n    printf("%d", gcd(48, 18));\n    return 0;\n}',
     '6'),
    ('q904', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        StringBuilder sb = new StringBuilder("abcdef");\n        sb.delete(1, 3);\n        sb.insert(1, "XY");\n        System.out.println(sb);\n    }\n}',
     'aXYdef'),
    ('q905', 'java',
     'import java.util.HashMap;\npublic class Main {\n    public static void main(String[] args) {\n        HashMap<String, Integer> map = new HashMap<>();\n        map.put("a", 1);\n        map.put("a", 2);\n        map.put("b", 3);\n        System.out.println(map.size() + " " + map.get("a") + " " + map.getOrDefault("c", 0));\n    }\n}',
     '2 2 0'),
    ('q906', 'java',
     'class Parent {\n    Parent() { System.out.print("P"); }\n}\nclass Child extends Parent {\n    Child() { System.out.print("C"); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Child();\n    }\n}',
     'PC'),
    ('q907', 'python',
     'a = [1, 2, 3, 4]\nb = a\nb.append(5)\nprint(a)\nprint(a[::-2])',
     '[1, 2, 3, 4, 5]\n[5, 3, 1]'),
    ('q908', 'python',
     'try:\n    x = 10 // 2\n    print("A", x)\nexcept ZeroDivisionError:\n    print("B")\nelse:\n    print("C")\nfinally:\n    print("D")',
     'A 5\nC\nD'),
    ('q934', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        int sum = 0;\n        for (int n : new int[]{1, 2, 3, 4, 5}) {\n            if (n == 3) continue;\n            if (n == 5) break;\n            sum += n;\n        }\n        System.out.println(sum);\n    }\n}',
     '7'),
    ('q935', 'c',
     "#include <stdio.h>\nint main() {\n    char c = 'A';\n    printf(\"%c %d\", c + 2, c + 2);\n    return 0;\n}",
     'C 67'),
    ('q951', 'c',
     '#include <stdio.h>\nstruct Node { int data; struct Node *next; };\nint main() {\n    struct Node c = {30, NULL};\n    struct Node b = {20, &c};\n    struct Node a = {10, &b};\n    struct Node *p = &a;\n    int sum = 0;\n    while (p != NULL) {\n        sum += p->data;\n        p = p->next;\n    }\n    printf("%d", sum);\n    return 0;\n}',
     '60'),
    ('q952', 'c',
     "#include <stdio.h>\n#include <ctype.h>\nint main() {\n    char s[] = \"a1B2c\";\n    int alpha = 0, digit = 0;\n    for (int i = 0; s[i] != '\\0'; i++) {\n        if (isalpha(s[i])) alpha++;\n        if (isdigit(s[i])) digit++;\n    }\n    printf(\"%d %d\", alpha, digit);\n    return 0;\n}",
     '3 2'),
    ('q953', 'c',
     '#include <stdio.h>\nint main() {\n    int a[] = {2, 5, 8, 12, 16, 23};\n    int lo = 0, hi = 5, target = 12, mid = -1;\n    while (lo <= hi) {\n        mid = (lo + hi) / 2;\n        if (a[mid] == target) break;\n        if (a[mid] < target) lo = mid + 1;\n        else hi = mid - 1;\n    }\n    printf("%d", mid);\n    return 0;\n}',
     '3'),
    ('q954', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        int count = 0;\n        for (int i = 1; i <= 10; i++) {\n            if (i % 3 == 0) count++;\n        }\n        System.out.println(count);\n    }\n}',
     '3'),
    ('q955', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        int score = 85;\n        String grade = score >= 90 ? "A" : score >= 80 ? "B" : "C";\n        System.out.println(grade);\n    }\n}',
     'B'),
    ('q956', 'java',
     'interface Greeter {\n    default String hello() { return "안녕"; }\n}\nclass Korean implements Greeter {\n}\nclass English implements Greeter {\n    public String hello() { return "Hello"; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new Korean().hello() + " " + new English().hello());\n    }\n}',
     '안녕 Hello'),
    ('q957', 'python',
     'words = ["banana", "kiwi", "apple", "fig"]\nprint(sorted(words, key=lambda w: (len(w), w)))',
     "['fig', 'kiwi', 'apple', 'banana']"),
    ('q958', 'python',
     'class Animal:\n    def __init__(self, name):\n        self.name = name\n    def speak(self):\n        return self.name + " 소리"\n\nclass Dog(Animal):\n    def speak(self):\n        return self.name + " 멍멍"\n\nprint(Dog("바둑이").speak())',
     '바둑이 멍멍'),
]

SQL_CASES += [
    ('q909',
     ['CREATE TABLE emp (dept TEXT)', "INSERT INTO emp VALUES ('개발'),('개발'),('영업'),(NULL)"],
     'SELECT COUNT(*) FROM (SELECT DISTINCT dept FROM emp)',
     [(3,)]),
    ('q910',
     ['CREATE TABLE dept (id INT, dname TEXT)', "INSERT INTO dept VALUES (10,'개발'),(20,'영업'),(30,'인사')", 'CREATE TABLE emp (dept_id INT, salary INT)', 'INSERT INTO emp VALUES (10,300),(20,200)'],
     'SELECT d.dname, COUNT(e.dept_id) FROM dept d LEFT JOIN emp e ON e.dept_id = d.id AND e.salary >= 300 GROUP BY d.dname ORDER BY d.id',
     [('개발', 1), ('영업', 0), ('인사', 0)]),
    ('q911',
     ['CREATE TABLE emp (name TEXT, salary INT)', "INSERT INTO emp VALUES ('김',500),('이',500),('박',400)"],
     'SELECT name FROM emp WHERE salary = (SELECT MAX(salary) FROM emp) ORDER BY name',
     [('김',), ('이',)]),
    ('q959',
     ['CREATE TABLE score (name TEXT, point INT)', "INSERT INTO score VALUES ('김',80),('이',90),('박',70)", 'UPDATE score SET point = point + 10 WHERE point < 80'],
     'SELECT name, point FROM score ORDER BY point DESC',
     [('이', 90), ('김', 80), ('박', 80)]),
    ('q960',
     ['CREATE TABLE a (n INT)', 'INSERT INTO a VALUES (1),(2)', 'CREATE TABLE b (n INT)', 'INSERT INTO b VALUES (2),(3)'],
     'SELECT (SELECT COUNT(*) FROM (SELECT n FROM a UNION SELECT n FROM b)), (SELECT COUNT(*) FROM (SELECT n FROM a UNION ALL SELECT n FROM b))',
     [(3, 4)]),
]

# 배치 9 (2026-12-19)
CODE_CASES += [
    ('q1001', 'c',
     '#include <stdio.h>\nint main() {\n    char s[] = "abcde";\n    char *p = s + 4;\n    while (p >= s) {\n        printf("%c", *p);\n        p--;\n    }\n    return 0;\n}',
     'edcba'),
    ('q1002', 'c',
     '#include <stdio.h>\nint main() {\n    int sum = 0;\n    for (int i = 1; i <= 10; i++) {\n        if (i % 3 == 0) continue;\n        if (i > 8) break;\n        sum += i;\n    }\n    printf("%d", sum);\n    return 0;\n}',
     '27'),
    ('q1003', 'c',
     '#include <stdio.h>\n#include <stdlib.h>\nint main() {\n    int *p = (int *)malloc(3 * sizeof(int));\n    p[0] = 10;\n    p[1] = 20;\n    *(p + 2) = 30;\n    printf("%d", p[0] + p[1] + p[2]);\n    free(p);\n    return 0;\n}',
     '60'),
    ('q1004', 'java',
     'public class Main {\n    static int f() {\n        try {\n            return 1;\n        } finally {\n            System.out.print("F");\n        }\n    }\n    public static void main(String[] args) {\n        System.out.println(f());\n    }\n}',
     'F1'),
    ('q1005', 'java',
     'import java.util.ArrayList;\npublic class Main {\n    public static void main(String[] args) {\n        ArrayList<Integer> list = new ArrayList<>();\n        list.add(10);\n        list.add(20);\n        list.add(30);\n        list.remove(1);\n        list.remove(Integer.valueOf(30));\n        System.out.println(list);\n    }\n}',
     '[10]'),
    ('q1006', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        System.out.println(1 + 2 + "3" + 4 + 5);\n    }\n}',
     '3345'),
    ('q1007', 'python',
     'd = {"a": 1}\nprint(d.get("b", 0))\nprint(d.setdefault("b", 2))\nprint(d)',
     "0\n2\n{'a': 1, 'b': 2}"),
    ('q1008', 'python',
     'a = [1, 2, 3, 4, 5]\na[1:3] = [9]\nprint(a)\nprint(len(a))',
     '[1, 9, 4, 5]\n4'),
    ('q1035', 'c',
     '#include <stdio.h>\nint main() {\n    int a[10] = {0};\n    printf("%d", (int)(sizeof(a) / sizeof(a[0])));\n    return 0;\n}',
     '10'),
    ('q1051', 'c',
     '#include <stdio.h>\nenum Day { MON = 1, TUE, WED = 10, THU };\nint main() {\n    printf("%d %d", TUE, THU);\n    return 0;\n}',
     '2 11'),
    ('q1052', 'c',
     '#include <stdio.h>\nint main() {\n    int n = 13, count = 0;\n    while (n > 0) {\n        count += n & 1;\n        n >>= 1;\n    }\n    printf("%d %d", count, n);\n    return 0;\n}',
     '3 0'),
    ('q1053', 'c',
     '#include <stdio.h>\nint main() {\n    int a[] = {12, 35, 7, 35, 20};\n    int max = 0, second = 0;\n    for (int i = 0; i < 5; i++) {\n        if (a[i] > max) {\n            second = max;\n            max = a[i];\n        } else if (a[i] > second && a[i] < max) {\n            second = a[i];\n        }\n    }\n    printf("%d %d", max, second);\n    return 0;\n}',
     '35 20'),
    ('q1054', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        String s = "red,green,blue";\n        String[] parts = s.split(",");\n        System.out.println(parts.length + " " + String.join("-", parts));\n    }\n}',
     '3 red-green-blue'),
    ('q1055', 'java',
     'class Animal {\n    void sound() { System.out.println("동물"); }\n}\nclass Dog extends Animal {\n    void bark() { System.out.println("멍멍"); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        System.out.println(a instanceof Dog);\n        ((Dog) a).bark();\n    }\n}',
     'true\n멍멍'),
    ('q1056', 'java',
     'public class Main {\n    static int sum(int... nums) {\n        int total = 0;\n        for (int n : nums) total += n;\n        return total;\n    }\n    public static void main(String[] args) {\n        System.out.println(sum(1, 2, 3) + " " + sum());\n    }\n}',
     '6 0'),
    ('q1057', 'python',
     'from collections import Counter\nc = Counter("banana")\nprint(c["a"])\nprint(c.most_common(1))',
     "3\n[('a', 3)]"),
    ('q1058', 'python',
     'a = [3, 1, 4, 1, 5]\na.sort(reverse=True)\nprint(a.pop())\nprint(a)',
     '1\n[5, 4, 3, 1]'),
]

SQL_CASES += [
    ('q1009',
     ['CREATE TABLE emp (dept TEXT)', "INSERT INTO emp VALUES ('개발'),('개발'),('영업'),('인사'),('인사')"],
     'SELECT dept, COUNT(*) FROM emp GROUP BY dept HAVING COUNT(*) >= 2 ORDER BY dept',
     [('개발', 2), ('인사', 2)]),
    ('q1010',
     ['CREATE TABLE emp (dept TEXT, salary INT)', "INSERT INTO emp VALUES ('개발',300),('개발',500),('영업',400),('영업',200),('인사',600)"],
     "SELECT COUNT(*) FROM emp WHERE salary BETWEEN 300 AND 500 AND dept IN ('개발', '영업')",
     [(3,)]),
    ('q1011',
     ['CREATE TABLE student (name TEXT, score INT)', "INSERT INTO student VALUES ('김',90),('이',90),('박',80)"],
     'SELECT name, RANK() OVER (ORDER BY score DESC) AS rnk FROM student ORDER BY score DESC, name ASC',
     [('김', 1), ('이', 1), ('박', 3)]),
    ('q1059',
     ['CREATE TABLE emp (salary INT)', 'INSERT INTO emp VALUES (500),(500),(400),(300)'],
     'SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)',
     [(400,)]),
    ('q1060',
     ['CREATE TABLE emp (dept TEXT, salary INT)', "INSERT INTO emp VALUES ('개발',300),('개발',500),('영업',200),('영업',400),('인사',600)"],
     'SELECT dept, MAX(salary) - MIN(salary) AS diff FROM emp GROUP BY dept ORDER BY diff DESC, dept ASC',
     [('개발', 200), ('영업', 200), ('인사', 0)]),
]


# 배치 10 (2026-12-20)
CODE_CASES += [
    ('q1101', 'c',
     '#include <stdio.h>\nint counter() {\n    static int n = 0;\n    n += 2;\n    return n;\n}\nint main() {\n    printf("%d ", counter());\n    printf("%d ", counter());\n    printf("%d", counter());\n    return 0;\n}',
     '2 4 6'),
    ('q1102', 'c',
     '#include <stdio.h>\nstruct Point { int x; int y; };\nint main() {\n    struct Point pts[3] = {{1, 2}, {3, 4}, {5, 6}};\n    struct Point *p = pts;\n    int sum = 0;\n    for (int i = 0; i < 3; i++) {\n        sum += p->x + p->y;\n        p++;\n    }\n    printf("%d", sum);\n    return 0;\n}',
     '21'),
    ('q1103', 'c',
     '#include <stdio.h>\nint main() {\n    int n = 17;\n    printf("%d %d %d", n / 5, n % 5, n % 2 == 0 ? 100 : 200);\n    return 0;\n}',
     '3 2 200'),
    ('q1104', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        StringBuilder sb = new StringBuilder("abcde");\n        sb.delete(1, 3);\n        sb.insert(1, "XY");\n        System.out.println(sb);\n    }\n}',
     'aXYde'),
    ('q1105', 'java',
     'public class Main {\n    static int x = 10;\n    static {\n        x += 5;\n    }\n    public static void main(String[] args) {\n        System.out.println(x);\n    }\n}',
     '15'),
    ('q1106', 'java',
     'import java.util.Arrays;\nimport java.util.Collections;\npublic class Main {\n    public static void main(String[] args) {\n        Integer[] a = {3, 1, 5};\n        Arrays.sort(a, Collections.reverseOrder());\n        System.out.println(Arrays.toString(a));\n    }\n}',
     '[5, 3, 1]'),
    ('q1107', 'python',
     'names = ["kim", "lee", "park"]\nscores = [80, 95, 70]\nd = dict(zip(names, scores))\nprint(d["lee"])\nprint(sum(d.values()))',
     '95\n245'),
    ('q1108', 'python',
     'def gen():\n    yield 1\n    yield 2\n    yield 3\n\ng = gen()\nprint(next(g))\nprint(list(g))',
     '1\n[2, 3]'),
    ('q1151', 'c',
     '#include <stdio.h>\nint gcd(int a, int b) {\n    if (b == 0) return a;\n    return gcd(b, a % b);\n}\nint main() {\n    printf("%d", gcd(48, 36));\n    return 0;\n}',
     '12'),
    ('q1152', 'c',
     '#include <stdio.h>\n#include <string.h>\nint main() {\n    char s[20] = "hello";\n    strcat(s, " world");\n    printf("%s %d", s, (int)strlen(s));\n    return 0;\n}',
     'hello world 11'),
    ('q1153', 'c',
     '#include <stdio.h>\nint main() {\n    int a[] = {1, 2, 3, 4, 5, 6};\n    int sum = 0;\n    for (int i = 0; i < 6; i++) {\n        if (*(a + i) % 2 == 0) sum += *(a + i);\n    }\n    printf("%d", sum);\n    return 0;\n}',
     '12'),
    ('q1154', 'java',
     'import java.util.HashMap;\npublic class Main {\n    public static void main(String[] args) {\n        HashMap<String, Integer> map = new HashMap<>();\n        map.put("a", 1);\n        map.put("a", 2);\n        System.out.println(map.get("a") + " " + map.getOrDefault("b", 0));\n    }\n}',
     '2 0'),
    ('q1155', 'java',
     'import java.util.Arrays;\npublic class Main {\n    public static void main(String[] args) {\n        int sum = Arrays.stream(new int[]{1, 2, 3, 4, 5})\n                .filter(n -> n % 2 == 1)\n                .map(n -> n * 10)\n                .sum();\n        System.out.println(sum);\n    }\n}',
     '90'),
    ('q1156', 'java',
     'enum Grade {\n    A(90), B(80), C(70);\n    private final int score;\n    Grade(int score) { this.score = score; }\n    int getScore() { return score; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(Grade.B.getScore() + " " + Grade.B.ordinal());\n    }\n}',
     '80 1'),
    ('q1157', 'python',
     'd = {x: x * x for x in range(1, 5) if x % 2 == 0}\nprint(d)\nprint(len(d))',
     '{2: 4, 4: 16}\n2'),
    ('q1158', 'python',
     'a = {1, 2, 3, 4}\nb = {3, 4, 5}\nprint(sorted(a & b))\nprint(sorted(a ^ b))',
     '[3, 4]\n[1, 2, 5]'),
]

SQL_CASES += [
    ('q1109',
     ['CREATE TABLE member (name TEXT)', "INSERT INTO member VALUES ('kim'),('lee'),('park'),('choi')"],
     'SELECT COUNT(*) FROM member WHERE LENGTH(name) >= 4',
     [(2,)]),
    ('q1110',
     ['CREATE TABLE a (n INT)', 'INSERT INTO a VALUES (1),(2),(3)', 'CREATE TABLE b (n INT)', 'INSERT INTO b VALUES (2),(3),(4)'],
     'SELECT n FROM a EXCEPT SELECT n FROM b ORDER BY n',
     [(1,)]),
    ('q1111',
     ['CREATE TABLE emp (dept TEXT, salary INT)', "INSERT INTO emp VALUES ('개발',300),('개발',500),('영업',200),('영업',200),('인사',600)"],
     'SELECT dept FROM emp GROUP BY dept HAVING SUM(salary) > 700 ORDER BY dept',
     [('개발',)]),
    ('q1159',
     ['CREATE TABLE dept (id INT, dname TEXT)', "INSERT INTO dept VALUES (10,'개발'),(20,'영업'),(30,'인사')", 'CREATE TABLE emp (dept_id INT)', 'INSERT INTO emp VALUES (10),(30),(30)'],
     'SELECT dname FROM dept d WHERE EXISTS (SELECT 1 FROM emp e WHERE e.dept_id = d.id) ORDER BY d.id',
     [('개발',), ('인사',)]),
    ('q1160',
     ['CREATE TABLE emp (dept TEXT, salary INT)', "INSERT INTO emp VALUES ('개발',300),('개발',500),('영업',200),('영업',400)"],
     'SELECT dept FROM emp GROUP BY dept HAVING AVG(salary) > (SELECT AVG(salary) FROM emp) ORDER BY dept',
     [('개발',)]),
]


# 배치 11 (2026-12-21)
CODE_CASES += [
    ('q1201', 'c',
     '#include <stdio.h>\n#include <string.h>\nint main() {\n    char *s[] = {"cat", "dog", "bird"};\n    printf("%c %s %d", s[1][0], s[2], (int)strlen(s[0]));\n    return 0;\n}',
     'd bird 3'),
    ('q1202', 'c',
     '#include <stdio.h>\nint main() {\n    int i = 1, sum = 0;\n    while (i <= 10) {\n        if (i % 3 == 0) {\n            i++;\n            continue;\n        }\n        sum += i;\n        i++;\n    }\n    printf("%d", sum);\n    return 0;\n}',
     '37'),
    ('q1203', 'c',
     '#include <stdio.h>\nenum Day { MON = 1, TUE, WED = 10, THU };\nint main() {\n    printf("%d %d", TUE, THU);\n    return 0;\n}',
     '2 11'),
    ('q1204', 'java',
     'import java.util.ArrayList;\npublic class Main {\n    public static void main(String[] args) {\n        ArrayList<Integer> list = new ArrayList<>();\n        list.add(10);\n        list.add(20);\n        list.add(30);\n        list.remove(0);\n        list.add(1, 99);\n        System.out.println(list + " " + list.size());\n    }\n}',
     '[20, 99, 30] 3'),
    ('q1205', 'java',
     'interface Greeter {\n    default String hello() {\n        return "hi";\n    }\n}\nclass A implements Greeter {\n}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new A().hello());\n    }\n}',
     'hi'),
    ('q1206', 'java',
     'public class Main {\n    static int f() {\n        try {\n            return 1;\n        } finally {\n            System.out.print("F ");\n        }\n    }\n    public static void main(String[] args) {\n        System.out.println(f());\n    }\n}',
     'F 1'),
    ('q1207', 'python',
     'from collections import Counter\nc = Counter("banana")\nprint(c["a"])\nprint(c.most_common(1))',
     "3\n[('a', 3)]"),
    ('q1208', 'python',
     's = "abcdef"\nprint(s[::-2])\nprint("-".join(s[::2]))',
     'fdb\na-c-e'),
    ('q1251', 'c',
     '#include <stdio.h>\nint main() {\n    int x = 5;\n    int *p = &x;\n    int **pp = &p;\n    **pp = 9;\n    printf("%d %d", x, *p);\n    return 0;\n}',
     '9 9'),
    ('q1252', 'c',
     '#include <stdio.h>\nvoid swap(int *a, int *b) {\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\nint main() {\n    int x = 3, y = 7;\n    swap(&x, &y);\n    printf("%d %d", x, y);\n    return 0;\n}',
     '7 3'),
    ('q1253', 'c',
     '#include <stdio.h>\nint main() {\n    printf("%d %d %d", 12 & 10, 12 | 10, 12 ^ 10);\n    return 0;\n}',
     '8 14 6'),
    ('q1254', 'java',
     'class A {\n    String f() {\n        return "A";\n    }\n}\nclass B extends A {\n    String f() {\n        return super.f() + "B";\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        A obj = new B();\n        System.out.println(obj.f());\n    }\n}',
     'AB'),
    ('q1255', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        String a = new String("hi");\n        String b = new String("hi");\n        System.out.println((a == b) + " " + a.equals(b));\n    }\n}',
     'false true'),
    ('q1256', 'java',
     'import java.util.Arrays;\npublic class Main {\n    public static void main(String[] args) {\n        int[] a = {1, 2, 3};\n        int[] b = Arrays.copyOf(a, 5);\n        System.out.println(Arrays.toString(b));\n    }\n}',
     '[1, 2, 3, 0, 0]'),
    ('q1257', 'python',
     'class Counter:\n    count = 0\n    def __init__(self):\n        Counter.count += 1\n\na = Counter()\nb = Counter()\nprint(Counter.count)',
     '2'),
    ('q1258', 'python',
     'try:\n    x = 10 // 0\n    print("ok")\nexcept ZeroDivisionError:\n    print("err")\nfinally:\n    print("done")',
     'err\ndone'),
]

SQL_CASES += [
    ('q1209',
     ['CREATE TABLE emp (salary INT)', 'INSERT INTO emp VALUES (300),(500),(700)'],
     'SELECT SUM(CASE WHEN salary >= 500 THEN 1 ELSE 0 END) FROM emp',
     [(2,)]),
    ('q1210',
     ['CREATE TABLE dept (id INT)', 'INSERT INTO dept VALUES (10),(20),(30)', 'CREATE TABLE emp (dept_id INT)', 'INSERT INTO emp VALUES (10),(10),(20)'],
     'SELECT d.id, COUNT(e.dept_id) FROM dept d LEFT JOIN emp e ON e.dept_id = d.id GROUP BY d.id ORDER BY d.id',
     [(10, 2), (20, 1), (30, 0)]),
    ('q1211',
     ['CREATE TABLE student (score INT)', 'INSERT INTO student VALUES (90),(90),(80),(70)'],
     'SELECT DISTINCT score FROM student ORDER BY score DESC LIMIT 1 OFFSET 1',
     [(80,)]),
    ('q1259',
     ['CREATE TABLE emp (salary INT)', 'INSERT INTO emp VALUES (300),(400),(500),(600)'],
     'SELECT COUNT(*) FROM emp WHERE salary > (SELECT AVG(salary) FROM emp)',
     [(2,)]),
    ('q1260',
     ['CREATE TABLE a (n INT)', 'INSERT INTO a VALUES (1),(2)', 'CREATE TABLE b (n INT)', 'INSERT INTO b VALUES (2),(3)'],
     'SELECT COUNT(*) FROM (SELECT n FROM a UNION ALL SELECT n FROM b) t',
     [(4,)]),
]

CODE_CASES += [
    ('q1261', 'c',
     '#include <stdio.h>\nint main() {\n    int a[3][3] = {{1,2,3},{4,5,6},{7,8,9}};\n    int sum = 0;\n    for (int i = 0; i < 3; i++) sum += a[i][2 - i];\n    printf("%d", sum);\n    return 0;\n}',
     '15'),
    ('q1262', 'c',
     '#include <stdio.h>\nint main() {\n    int x = 5;\n    int *p = &x;\n    *p = *p + 3;\n    printf("%d %d", x, *p);\n    return 0;\n}',
     '8 8'),
    ('q1263', 'c',
     '#include <stdio.h>\nint f(int n) {\n    if (n <= 1) return 1;\n    return f(n - 1) + f(n - 2);\n}\nint main() {\n    printf("%d", f(6));\n    return 0;\n}',
     '13'),
    ('q1264', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        String s = "Hello";\n        System.out.println(s.length() + " " + s.charAt(1) + " " + s.toUpperCase());\n    }\n}',
     '5 e HELLO'),
    ('q1265', 'java',
     'class Animal {\n    String sound() { return "..."; }\n}\nclass Dog extends Animal {\n    @Override\n    String sound() { return "멍"; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        System.out.println(a.sound());\n    }\n}',
     '멍'),
    ('q1266', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        int[] a = {5, 3, 8, 1};\n        for (int i = 0; i < a.length - 1; i++) {\n            for (int j = 0; j < a.length - 1 - i; j++) {\n                if (a[j] > a[j + 1]) {\n                    int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;\n                }\n            }\n        }\n        System.out.println(a[0] + " " + a[3]);\n    }\n}',
     '1 8'),
    ('q1267', 'python',
     'nums = [1, 2, 3, 4, 5]\nresult = [x * x for x in nums if x % 2 == 0]\nprint(result)',
     '[4, 16]'),
    ('q1268', 'python',
     'd = {"a": 1, "b": 2}\nd["a"] = 10\nd["c"] = 3\nprint(len(d), sum(d.values()))',
     '3 15'),
    ('q1311', 'c',
     '#include <stdio.h>\nint main() {\n    int a = 10, b = 3;\n    printf("%d %d %d", a / b, a % b, a * b + 1);\n    return 0;\n}',
     '3 1 31'),
    ('q1312', 'c',
     '#include <stdio.h>\n#include <string.h>\nint main() {\n    char s[20] = "abc";\n    strcat(s, "de");\n    printf("%s %d", s, (int)strlen(s));\n    return 0;\n}',
     'abcde 5'),
    ('q1313', 'c',
     '#include <stdio.h>\nint main() {\n    int a[5] = {2, 4, 6, 8, 10};\n    int *p = a;\n    printf("%d %d %d", *(p + 1), *p + 1, p[3]);\n    return 0;\n}',
     '4 3 8'),
    ('q1314', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        int sum = 0;\n        for (int i = 1; i <= 5; i++) {\n            if (i % 2 == 0) continue;\n            sum += i;\n        }\n        System.out.println(sum);\n    }\n}',
     '9'),
    ('q1315', 'java',
     'public class Main {\n    static int add(int a, int b) { return a + b; }\n    static double add(double a, double b) { return a + b; }\n    public static void main(String[] args) {\n        System.out.println(add(2, 3) + " " + add(2.5, 1.5));\n    }\n}',
     '5 4.0'),
    ('q1316', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        String a = "abc";\n        String b = new String("abc");\n        System.out.println((a == b) + " " + a.equals(b));\n    }\n}',
     'false true'),
    ('q1317', 'python',
     's = "information"\nprint(s[2:5])\nprint(s[-3:])',
     'for\nion'),
    ('q1318', 'python',
     'a = {1, 2, 3}\nb = {3, 4, 5}\nprint(sorted(a & b))\nprint(sorted(a | b))',
     '[3]\n[1, 2, 3, 4, 5]'),
]

SQL_CASES += [
    ('q1269',
     ['CREATE TABLE emp (dept INT, salary INT)', 'INSERT INTO emp VALUES (10,300),(10,500),(20,400)'],
     'SELECT dept, AVG(salary) FROM emp\nGROUP BY dept\nORDER BY dept',
     [(10, 400.0), (20, 400.0)]),
    ('q1270',
     ['CREATE TABLE student (name TEXT)', "INSERT INTO student VALUES ('김철수'),('김영희'),('이민수')"],
     "SELECT COUNT(*) FROM student\nWHERE name LIKE '김%'",
     [(2,)]),
    ('q1271',
     ['CREATE TABLE orders (amount INT)', 'INSERT INTO orders VALUES (100),(200),(NULL),(300)'],
     'SELECT COUNT(amount), COUNT(*), SUM(amount) FROM orders',
     [(3, 4, 600)]),
    ('q1319',
     ['CREATE TABLE emp (salary INT)', 'INSERT INTO emp VALUES (300),(500),(700),(900)'],
     'SELECT COUNT(*) FROM emp\nWHERE salary BETWEEN 400 AND 800',
     [(2,)]),
    ('q1320',
     ['CREATE TABLE score (point INT)', 'INSERT INTO score VALUES (80),(90),(90),(70)'],
     'SELECT point, COUNT(*) FROM score\nGROUP BY point\nHAVING COUNT(*) > 1',
     [(90, 2)]),
]


# 배치 13 (2026-12-23)
CODE_CASES += [
    ('q1321', 'c',
     '#include <stdio.h>\nint main() {\n    int x = 2;\n    switch (x) {\n        case 1: printf("A");\n        case 2: printf("B");\n        case 3: printf("C"); break;\n        default: printf("D");\n    }\n    return 0;\n}',
     'BC'),
    ('q1322', 'c',
     '#include <stdio.h>\nstruct Point { int x; int y; };\nint main() {\n    struct Point p = {3, 4};\n    struct Point *ptr = &p;\n    ptr->x += 10;\n    printf("%d %d", p.x, ptr->y);\n    return 0;\n}',
     '13 4'),
    ('q1323', 'c',
     '#include <stdio.h>\nint main() {\n    int a = 12, b = 10;\n    printf("%d %d %d %d", a & b, a | b, a ^ b, a << 1);\n    return 0;\n}',
     '8 14 6 24'),
    ('q1324', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        try {\n            int x = 10 / 0;\n            System.out.print("A");\n        } catch (ArithmeticException e) {\n            System.out.print("B");\n        } finally {\n            System.out.print("C");\n        }\n        System.out.print("D");\n    }\n}',
     'BCD'),
    ('q1325', 'java',
     'import java.util.ArrayList;\npublic class Main {\n    public static void main(String[] args) {\n        ArrayList<Integer> list = new ArrayList<>();\n        list.add(10); list.add(20); list.add(30);\n        list.remove(1);\n        list.add(1, 99);\n        System.out.println(list);\n    }\n}',
     '[10, 99, 30]'),
    ('q1326', 'java',
     'class Counter {\n    static int count = 0;\n    Counter() { count++; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Counter();\n        new Counter();\n        new Counter();\n        System.out.println(Counter.count);\n    }\n}',
     '3'),
    ('q1327', 'python',
     'print(-7 // 2, -7 % 2, 7 // -2)',
     '-4 1 -4'),
    ('q1328', 'python',
     's = "red,green,blue"\nparts = s.split(",")\nprint(parts[1], len(parts), "-".join(parts))',
     'green 3 red-green-blue'),
    # q1329 setup: CREATE TABLE dept(id INT, name TEXT); CREATE TABLE emp(id INT, dept_id INT); INSERT INTO dept VALUES(10,'개발'),(20,'영업'),(30,'인사'); INSERT INTO emp VALUES(1,10),(2,10),(3,20);
    # q1330 setup: CREATE TABLE dept(id INT); CREATE TABLE emp(dept_id INT); INSERT INTO dept VALUES(10),(20),(30); INSERT INTO emp VALUES(10),(20),(NULL);
    # q1331 setup: CREATE TABLE student(score INT); INSERT INTO student VALUES(95),(85),(72),(58);
]

SQL_CASES += [
    ("q1329",
     ["CREATE TABLE dept (id INT, name TEXT)",
      "CREATE TABLE emp (id INT, dept_id INT)",
      "INSERT INTO dept VALUES (10,'개발'),(20,'영업'),(30,'인사')",
      "INSERT INTO emp VALUES (1,10),(2,10),(3,20)"],
     "SELECT d.name, COUNT(e.id) FROM dept d LEFT JOIN emp e ON e.dept_id = d.id GROUP BY d.name ORDER BY d.id",
     [("개발", 2), ("영업", 1), ("인사", 0)]),
    ("q1330",
     ["CREATE TABLE dept (id INT)", "CREATE TABLE emp (dept_id INT)",
      "INSERT INTO dept VALUES (10),(20),(30)",
      "INSERT INTO emp VALUES (10),(20),(NULL)"],
     "SELECT COUNT(*) FROM dept WHERE id NOT IN (SELECT dept_id FROM emp)",
     [(0,)]),
    ("q1331",
     ["CREATE TABLE student (score INT)",
      "INSERT INTO student VALUES (95),(85),(72),(58)"],
     "SELECT SUM(CASE WHEN score >= 80 THEN 1 ELSE 0 END), SUM(CASE WHEN score < 60 THEN 1 ELSE 0 END) FROM student",
     [(2, 1)]),
]

CODE_CASES += [
    ('q1371', 'c',
     '#include <stdio.h>\nvoid f(int a[]) {\n    a[0] = 99;\n}\nint main() {\n    int x[3] = {1, 2, 3};\n    f(x);\n    printf("%d %d", x[0], x[1]);\n    return 0;\n}',
     '99 2'),
    ('q1372', 'c',
     '#include <stdio.h>\nint main() {\n    int a[8] = {3, 1, 3, 2, 3, 1, 2, 3};\n    int cnt[4] = {0};\n    for (int i = 0; i < 8; i++) cnt[a[i]]++;\n    int best = 1;\n    for (int i = 2; i < 4; i++)\n        if (cnt[i] > cnt[best]) best = i;\n    printf("%d %d", best, cnt[best]);\n    return 0;\n}',
     '3 4'),
    ('q1373', 'c',
     '#include <stdio.h>\nstruct Student { char name[10]; int score; };\nint main() {\n    struct Student s[3] = {{"kim", 80}, {"lee", 95}, {"park", 95}};\n    struct Student *p = s;\n    for (int i = 1; i < 3; i++)\n        if (s[i].score > p->score) p = &s[i];\n    printf("%s %d", p->name, p->score);\n    return 0;\n}',
     'lee 95'),
    ('q1374', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        System.out.printf("%5d|%-5s|%.1f", 42, "AB", 3.14159);\n    }\n}',
     '42|AB   |3.1'),  # code_checks.py가 출력을 strip하므로 선행 공백 제외
    ('q1375', 'java',
     'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Set<Integer> s = new HashSet<>(Arrays.asList(1, 2, 2, 3, 3, 3));\n        s.add(4);\n        s.remove(1);\n        System.out.println(s.size() + " " + s.contains(3) + " " + s.contains(1));\n    }\n}',
     '3 true false'),
    ('q1376', 'java',
     'class Parent {\n    int v = 1;\n    Parent() {\n        v += 10;\n        System.out.print(v + " ");\n    }\n}\nclass Child extends Parent {\n    int w = 2;\n    Child() {\n        w += 20;\n        System.out.print(v + " " + w);\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Child();\n    }\n}',
     '11 11 22'),
    ('q1377', 'python',
     'a = {1, 2, 3, 4}\nb = {3, 4, 5}\nprint(sorted(a - b), sorted(a & b), len(a | b))',
     '[1, 2] [3, 4] 5'),
    ('q1378', 'python',
     'x, y = 0, 1\nfor _ in range(5):\n    x, y = y, x + y\nfirst, *rest, last = [10, 20, 30, 40]\nprint(x, y, first, rest, last)',
     '5 8 10 [20, 30] 40'),
]

SQL_CASES += [
    ("q1379",
     ["CREATE TABLE member (name TEXT)",
      "INSERT INTO member VALUES ('김철수'),('김영희'),('이민수'),('김민준'),('이영희')"],
     "SELECT SUBSTR(name, 1, 1), COUNT(*) FROM member GROUP BY SUBSTR(name, 1, 1) ORDER BY 1",
     [("김", 3), ("이", 2)]),
    ("q1380",
     ["CREATE TABLE emp (dept TEXT, salary INT)",
      "INSERT INTO emp VALUES ('개발',300),('개발',500),('개발',NULL),('영업',200),('영업',200),('인사',900)"],
     "SELECT dept, AVG(salary) FROM emp GROUP BY dept HAVING AVG(salary) >= 400 ORDER BY dept",
     [("개발", 400.0), ("인사", 900.0)]),
]


# 배치 14 (2026-12-24)
CODE_CASES += [
    ("q1381", "c",
     "#include <stdio.h>\nint x = 10;\nint main() {\n    int x = 3;\n    {\n        int x = 7;\n        printf(\"%d \", x);\n    }\n    printf(\"%d\", x);\n    return 0;\n}",
     "7 3"),
    ("q1382", "c",
     "#include <stdio.h>\nint main() {\n    int a[3][4] = {{1,2,3,4},{5,6,7,8},{9,10,11,12}};\n    printf(\"%d %d %d\", *(*(a + 1) + 2), a[2][0], *(*a + 3));\n    return 0;\n}",
     "7 9 4"),
    ("q1383", "c",
     "#include <stdio.h>\n#include <string.h>\nint main() {\n    char s[] = \"ABCDE\";\n    for (int i = strlen(s) - 1; i >= 0; i--) printf(\"%c\", s[i]);\n    printf(\" %d\", (int)strlen(s));\n    return 0;\n}",
     "EDCBA 5"),
    ("q1384", "java",
     "public class Main {\n    public static void main(String[] args) {\n        StringBuilder sb = new StringBuilder(\"abc\");\n        sb.append(\"def\");\n        sb.reverse();\n        sb.delete(0, 2);\n        System.out.println(sb);\n    }\n}",
     "dcba"),
    ("q1385", "java",
     "interface Greeter {\n    default String hello() { return \"기본\"; }\n}\nclass Korean implements Greeter {\n    public String hello() { return \"안녕\"; }\n}\nclass English implements Greeter {}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new Korean().hello() + \" \" + new English().hello());\n    }\n}",
     "안녕 기본"),
    ("q1386", "java",
     "import java.util.HashMap;\npublic class Main {\n    public static void main(String[] args) {\n        HashMap<String, Integer> m = new HashMap<>();\n        m.put(\"a\", 1);\n        m.put(\"b\", 2);\n        m.put(\"a\", 5);\n        System.out.println(m.size() + \" \" + m.get(\"a\") + \" \" + m.getOrDefault(\"c\", 0));\n    }\n}",
     "2 5 0"),
    ("q1387", "python",
     "names = [\"kim\", \"lee\", \"park\"]\nscores = [80, 95]\nfor i, (n, s) in enumerate(zip(names, scores), start=1):\n    print(i, n, s)",
     "1 kim 80\n2 lee 95"),
    ("q1388", "python",
     "try:\n    x = 10 // 2\n    print(\"A\", x)\nexcept ZeroDivisionError:\n    print(\"B\")\nelse:\n    print(\"C\")\nfinally:\n    print(\"D\")",
     "A 5\nC\nD"),
    ("q1431", "c",
     "#include <stdio.h>\nint main() {\n    int a[5] = {5, 2, 4, 1, 3};\n    for (int i = 0; i < 4; i++)\n        if (a[i] > a[i + 1]) { int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; }\n    printf(\"%d %d %d %d %d\", a[0], a[1], a[2], a[3], a[4]);\n    return 0;\n}",
     "2 4 1 3 5"),
    ("q1432", "c",
     "#include <stdio.h>\nint main() {\n    int x = 0x2A;\n    printf(\"%d %d %d\", x, x & 0x0F, x >> 4);\n    return 0;\n}",
     "42 10 2"),
    ("q1433", "c",
     "#include <stdio.h>\nint main() {\n    char *names[] = {\"kim\", \"lee\", \"park\"};\n    printf(\"%s %c %s\", names[1], names[2][0], *(names + 0));\n    return 0;\n}",
     "lee p kim"),
    ("q1434", "java",
     "class Animal {\n    String sound() { return \"...\"; }\n}\nclass Dog extends Animal {\n    String sound() { return \"멍\"; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        System.out.println(a.sound());\n    }\n}",
     "멍"),
    ("q1435", "java",
     "enum Level { LOW, MEDIUM, HIGH }\npublic class Main {\n    public static void main(String[] args) {\n        Level lv = Level.valueOf(\"HIGH\");\n        System.out.println(lv + \" \" + lv.ordinal() + \" \" + Level.values().length);\n    }\n}",
     "HIGH 2 3"),
    ("q1436", "java",
     "import java.util.Arrays;\npublic class Main {\n    public static void main(String[] args) {\n        int[] a = {30, 10, 20};\n        Arrays.sort(a);\n        System.out.println(Arrays.toString(a) + \" \" + Arrays.binarySearch(a, 20));\n    }\n}",
     "[10, 20, 30] 1"),
    ("q1437", "python",
     "words = [\"apple\", \"kiwi\", \"banana\", \"fig\"]\nresult = sorted(words, key=lambda w: len(w))\nprint(result)",
     "['fig', 'kiwi', 'apple', 'banana']"),
    ("q1438", "python",
     "d = {x: x * x for x in range(1, 5) if x % 2 == 1}\nprint(d, len(d))",
     "{1: 1, 3: 9} 2"),
]
SQL_CASES += [
    ("q1389",
     ["CREATE TABLE emp (dept TEXT)",
      "INSERT INTO emp VALUES ('개발'),('개발'),('영업'),(NULL),('인사')"],
     "SELECT COUNT(*), COUNT(dept), COUNT(DISTINCT dept) FROM emp",
     [(5, 4, 3)]),
    ("q1390",
     ["CREATE TABLE a (id INT)", "INSERT INTO a VALUES (1),(2),(3)",
      "CREATE TABLE b (id INT)", "INSERT INTO b VALUES (3),(4)"],
     "SELECT COUNT(*) FROM (SELECT id FROM a UNION SELECT id FROM b)",
     [(4,)]),
    ("q1391",
     ["CREATE TABLE emp (name TEXT, salary INT)",
      "INSERT INTO emp VALUES ('kim',300),('lee',500),('park',400),('choi',200)"],
     "SELECT name FROM emp ORDER BY salary DESC LIMIT 2 OFFSET 1",
     [("park",), ("kim",)]),
    ("q1439",
     ["CREATE TABLE score (point INT)",
      "INSERT INTO score VALUES (90),(90),(80),(70)"],
     "SELECT point, RANK() OVER (ORDER BY point DESC) FROM score ORDER BY point DESC",
     [(90, 1), (90, 1), (80, 3), (70, 4)]),
    ("q1440",
     ["CREATE TABLE emp (name TEXT, bonus INT)",
      "INSERT INTO emp VALUES ('kim',100),('lee',NULL),('park',50)"],
     "SELECT name, COALESCE(bonus, 0) FROM emp ORDER BY name",
     [("kim", 100), ("lee", 0), ("park", 50)]),
]


# 배치 15 (2026-12-25)
CODE_CASES += [
    ('q1441', 'c',
     '#include <stdio.h>\nint main() {\n    int x = 13, y = 10;\n    printf("%d %d %d", x & y, x | y, x ^ y);\n    return 0;\n}',
     '8 15 7'),
    ('q1442', 'c',
     '#include <stdio.h>\nint main() {\n    int a[] = {5, 10, 15, 20};\n    int *p = a;\n    int x = *p++;\n    int y = (*p)++;\n    printf("%d %d %d %d", x, y, a[1], *p);\n    return 0;\n}',
     '5 10 11 11'),
    ('q1443', 'c',
     '#include <stdio.h>\n#include <string.h>\nstruct Student { char name[10]; int score; };\nint main() {\n    struct Student s = {"민수", 90};\n    struct Student *p = &s;\n    p->score += 5;\n    printf("%s %d", p->name, (*p).score);\n    return 0;\n}',
     '민수 95'),
    ('q1444', 'java',
     'class Parent {\n    Parent() { System.out.print("부모 "); }\n}\nclass Child extends Parent {\n    Child() { System.out.print("자식 "); }\n    Child(int n) { this(); System.out.print(n); }\n}\npublic class Main {\n    public static void main(String[] args) { new Child(3); }\n}',
     '부모 자식 3'),
    ('q1445', 'java',
     'class A {\n    static { System.out.print("S "); }\n    { System.out.print("I "); }\n    A() { System.out.print("C "); }\n}\npublic class Main {\n    public static void main(String[] args) { new A(); new A(); }\n}',
     'S I C I C'),
    ('q1446', 'java',
     'public class Main {\n    public static void main(String[] args) {\n        int a = 7, b = 2;\n        System.out.println(a / b + " " + (double) a / b + " " + a % b);\n    }\n}',
     '3 3.5 1'),
    ('q1447', 'python',
     'def f(*args, **kwargs):\n    return sum(args) + kwargs.get("bonus", 0)\nprint(f(1, 2, 3, bonus=10))\nprint(f(5, 5))',
     '16\n10'),
    ('q1448', 'python',
     'a = {1, 2, 3, 4}\nb = {3, 4, 5}\nprint(sorted(a & b), sorted(a - b), sorted(a | b))',
     '[3, 4] [1, 2] [1, 2, 3, 4, 5]'),
    ('q1491', 'c',
     '#include <stdio.h>\nvoid redirect(int **pp, int *target) { *pp = target; }\nint main() {\n    int a = 10, b = 20;\n    int *p = &a;\n    redirect(&p, &b);\n    *p = 30;\n    printf("%d %d %d", a, b, *p);\n    return 0;\n}',
     '10 30 30'),
    ('q1492', 'c',
     '#include <stdio.h>\n#include <stdlib.h>\nint main() {\n    int *p = (int *)calloc(3, sizeof(int));\n    p[1] = 7;\n    p = (int *)realloc(p, sizeof(int) * 5);\n    p[4] = 9;\n    printf("%d %d %d %d", p[0], p[1], p[2], p[4]);\n    free(p);\n    return 0;\n}',
     '0 7 0 9'),
    ('q1493', 'c',
     '#include <stdio.h>\nint main() {\n    int s1 = 85, s2 = 72;\n    char g1 = s1 >= 90 ? \'A\' : s1 >= 80 ? \'B\' : \'C\';\n    char g2 = s2 >= 90 ? \'A\' : s2 >= 80 ? \'B\' : \'C\';\n    printf("%c %c", g1, g2);\n    return 0;\n}',
     'B C'),
    ('q1494', 'java',
     'class Item {\n    String name; int price;\n    Item(String name, int price) { this.name = name; this.price = price; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Item[] items = {new Item("펜", 1000), new Item("책", 5000), new Item("컵", 3000)};\n        Item first = items[0];\n        first.price = 1500;\n        int sum = 0;\n        for (Item it : items) sum += it.price;\n        System.out.println(items[0].price + " " + sum + " " + items.length);\n    }\n}',
     '1500 9500 3'),
    ('q1495', 'java',
     'class Ticket {\n    static int count = 0;\n    int id;\n    Ticket() { id = ++count; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Ticket a = new Ticket();\n        Ticket b = new Ticket();\n        Ticket c = new Ticket();\n        System.out.println(a.id + " " + b.id + " " + c.id + " " + Ticket.count);\n    }\n}',
     '1 2 3 3'),
    ('q1496', 'java',
     'public class Main {\n    static void show(long n) { System.out.print("long " + n + " "); }\n    static void show(Integer n) { System.out.print("Integer " + n); }\n    public static void main(String[] args) {\n        show(5);\n        show(Integer.valueOf(5));\n    }\n}',
     'long 5 Integer 5'),
    ('q1497', 'python',
     'print(int(True) + int(2.9), bool("False"), bool(""), len(str(100)))',
     '3 True False 3'),
    ('q1498', 'python',
     'a = {"x": 1, "y": 2}\nb = {"y": 9, "z": 3}\nc = {**a, **b}\nprint(c, len(c))',
     "{'x': 1, 'y': 9, 'z': 3} 3"),
]
SQL_CASES += [
    ('q1449',
     ['CREATE TABLE emp(id INTEGER, name TEXT, manager_id INTEGER)', "INSERT INTO emp VALUES(1,'사장',NULL),(2,'김팀장',1),(3,'이대리',2),(4,'박사원',2)"],
     'SELECT e.name, m.name\nFROM emp e JOIN emp m ON e.manager_id = m.id\nORDER BY e.id;',
     [('김팀장', '사장'), ('이대리', '김팀장'), ('박사원', '김팀장')]),
    ('q1450',
     ['CREATE TABLE sales(id INTEGER, customer TEXT, amount INTEGER)', "INSERT INTO sales VALUES(1,'A',100),(2,'B',50),(3,'A',200),(4,'A',30)"],
     'SELECT id, SUM(amount) OVER (PARTITION BY customer ORDER BY id)\nFROM sales\nORDER BY id;',
     [(1, 100), (2, 50), (3, 300), (4, 330)]),
    ('q1451',
     ['CREATE TABLE student(name TEXT, score INTEGER)', "INSERT INTO student VALUES('김민수',85),('이영희',92),('박철수',77)"],
     'SELECT ROUND(AVG(score), 1) FROM student;',
     [(84.7,)]),
    ('q1499',
     ['CREATE TABLE member (name TEXT, age INT)', "INSERT INTO member VALUES ('kim', 20), ('lee', 30)", 'ALTER TABLE member ADD COLUMN point INT DEFAULT 100', "INSERT INTO member (name, age) VALUES ('park', 25)"],
     'SELECT name, point FROM member ORDER BY name',
     [('kim', 100), ('lee', 100), ('park', 100)]),
    ('q1500',
     ['CREATE TABLE emp (name TEXT, salary INT)', "INSERT INTO emp VALUES ('kim', 300), ('lee', 500), ('park', 200)", 'CREATE TABLE bonus (name TEXT, salary INT)', 'INSERT INTO bonus SELECT name, salary FROM emp WHERE salary >= 300'],
     'SELECT COUNT(*), SUM(salary) FROM bonus',
     [(2, 800)]),
]

# 배치 16 (2026-12-26)
CODE_CASES += [('q1501', 'c', '#include <stdio.h>\nunion U { int i; char c[4]; };\nint main(void) {\n    union U u;\n    u.i = 0x01020304;\n    printf("%zu %d %d\\n", sizeof(u), u.c[0], u.c[3]);\n    u.c[0] = 0x7F;\n    printf("%x\\n", u.i);\n    return 0;\n}', '4 4 1\n102037f'), ('q1502', 'c', '#include <stdio.h>\nint bs(int a[], int lo, int hi, int key) {\n    if (lo > hi) return -1;\n    int mid = (lo + hi) / 2;\n    if (a[mid] == key) return mid;\n    if (key < a[mid]) return bs(a, lo, mid - 1, key);\n    return bs(a, mid + 1, hi, key);\n}\nint main(void) {\n    int a[] = {2, 5, 8, 12, 16, 23, 38};\n    printf("%d %d\\n", bs(a, 0, 6, 16), bs(a, 0, 6, 9));\n    return 0;\n}', '4 -1'), ('q1503', 'c', '#include <stdio.h>\nint main(void) {\n    char *s[] = {"cat", "dog", "bird"};\n    printf("%c %s %c\\n", s[1][2], s[2] + 1, *(s[0] + 1));\n    printf("%zu\\n", sizeof(s) / sizeof(s[0]));\n    return 0;\n}', 'g ird a\n3'), ('q1504', 'java', 'public class Main {\n    public static void main(String[] args) {\n        StringBuilder sb = new StringBuilder("abc");\n        sb.append("de").insert(1, "XY").delete(4, 6).reverse();\n        System.out.println(sb);\n        System.out.println(sb.length() + " " + sb.charAt(0));\n    }\n}', 'ebYXa\n5 e'), ('q1505', 'java', 'interface Greeter {\n    default String hello() { return "default"; }\n    String name();\n}\nclass A implements Greeter {\n    public String name() { return "A"; }\n}\nclass B implements Greeter {\n    public String name() { return "B"; }\n    public String hello() { return "override"; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Greeter a = new A(), b = new B();\n        System.out.println(a.hello() + " " + a.name());\n        System.out.println(b.hello() + " " + b.name());\n    }\n}', 'default A\noverride B'), ('q1506', 'java', 'public class Main {\n    static int f() {\n        int x = 1;\n        try {\n            x = 2;\n            return x;\n        } catch (Exception e) {\n            x = 3;\n        } finally {\n            x = 4;\n            System.out.println("finally " + x);\n        }\n        return x;\n    }\n    public static void main(String[] args) {\n        System.out.println("result " + f());\n    }\n}', 'finally 4\nresult 2'), ('q1507', 'python', 'a = [[1, 2], [3, 4]]\nb = a.copy()\nb[0][1] = 99\nb.append([5])\nprint(a)\nprint(b)', '[[1, 99], [3, 4]]\n[[1, 99], [3, 4], [5]]'), ('q1508', 'python', 'names = ["kim", "lee", "park"]\nscores = [90, 80]\nfor n, s in zip(names, scores):\n    print(n, s)\nprint(list(zip(names, scores)))', "kim 90\nlee 80\n[('kim', 90), ('lee', 80)]"), ('q1534', 'c', '#include <stdio.h>\nint main() {\n    int r = 2 + 3 * 4 - 10 / 5 % 3;\n    printf("%d", r);\n    return 0;\n}', '12'), ('q1551', 'c', '#include <stdio.h>\nstruct Item { char name[10]; int price; int count; };\nint main() {\n    struct Item items[3] = {{"연필", 500, 4}, {"공책", 1200, 2}, {"지우개", 300, 5}};\n    int total = 0;\n    for (int i = 0; i < 3; i++)\n        total += items[i].price * items[i].count;\n    printf("%d %s", total, items[1].name);\n    return 0;\n}', '5900 공책'), ('q1552', 'c', '#include <stdio.h>\nint main() {\n    int x = 0x2C;\n    int high = (x >> 4) & 0x0F;\n    int low = x & 0x0F;\n    int y = (low << 4) | high;\n    printf("%d %d %d", high, low, y);\n    return 0;\n}', '2 12 194'), ('q1553', 'c', '#include <stdio.h>\n#include <stdlib.h>\nint main() {\n    int n = 4;\n    int *p = (int *)malloc(n * sizeof(int));\n    for (int i = 0; i < n; i++)\n        p[i] = (i + 1) * 10;\n    int sum = 0;\n    for (int i = 0; i < n; i++)\n        sum += p[i];\n    printf("%d %d", sum, p[2]);\n    free(p);\n    return 0;\n}', '100 30'), ('q1554', 'java', 'enum Grade { BRONZE, SILVER, GOLD }\npublic class Main {\n    public static void main(String[] args) {\n        Grade g = Grade.valueOf("SILVER");\n        System.out.println(g.ordinal() + " " + Grade.values().length + " " + Grade.values()[2]);\n    }\n}', '1 3 GOLD'), ('q1555', 'java', 'import java.util.ArrayList;\npublic class Main {\n    public static void main(String[] args) {\n        ArrayList<String> list = new ArrayList<>();\n        list.add("A"); list.add("B"); list.add("C");\n        list.add(1, "X");\n        list.remove("B");\n        System.out.println(list.size() + " " + list.get(1) + " " + list);\n    }\n}', '3 X [A, X, C]'), ('q1556', 'java', 'class Box<T> {\n    private T value;\n    Box(T value) { this.value = value; }\n    T get() { return value; }\n}\npublic class Main {\n    static <T> T first(T[] arr) { return arr[0]; }\n    public static void main(String[] args) {\n        Box<Integer> box = new Box<>(42);\n        String[] words = {"java", "python"};\n        System.out.println(box.get() + 8 + " " + first(words));\n    }\n}', '50 java'), ('q1557', 'python', "s = '사과,배,포도,감'\nparts = s.split(',')\nprint(len(parts), '-'.join(parts[1:3]))", '4 배-포도'), ('q1558', 'python', "try:\n    x = 10 // 2\n    print('계산', x)\nexcept ZeroDivisionError:\n    print('오류')\nelse:\n    print('정상')\nfinally:\n    print('종료')", '계산 5\n정상\n종료')]

SQL_CASES += [('q1509', ['CREATE TABLE orders(dept TEXT, amount INT);', "INSERT INTO orders VALUES('A',100),('A',300),('B',200),('B',50),('A',NULL);"], 'SELECT dept, SUM(CASE WHEN amount >= 200 THEN amount ELSE 0 END), COUNT(*) FROM orders GROUP BY dept ORDER BY dept;', [('A', 300, 3), ('B', 200, 2)]), ('q1510', ['CREATE TABLE dept(id INT, name TEXT);', 'CREATE TABLE emp(id INT, dept_id INT);', "INSERT INTO dept VALUES(1,'영업'),(2,'개발'),(3,'인사');", 'INSERT INTO emp VALUES(1,1),(2,1),(3,2),(4,NULL);'], 'SELECT d.name, COUNT(e.id), COUNT(*) FROM dept d LEFT JOIN emp e ON e.dept_id = d.id GROUP BY d.name ORDER BY d.id;', [('영업', 2, 2), ('개발', 1, 1), ('인사', 0, 1)]), ('q1511', ['CREATE TABLE cust(id INT, name TEXT);', 'CREATE TABLE ord2(cust_id INT, amount INT);', "INSERT INTO cust VALUES(1,'kim'),(2,'lee'),(3,'park');", 'INSERT INTO ord2 VALUES(1,500),(1,100),(2,50),(3,900);'], 'SELECT c.name FROM cust c WHERE EXISTS (SELECT 1 FROM ord2 o WHERE o.cust_id = c.id AND o.amount >= 500) ORDER BY c.id;', [('kim',), ('park',)]), ('q1559', ['CREATE TABLE dept (id INT, name TEXT)', "INSERT INTO dept VALUES (1,'개발'),(2,'영업')", 'CREATE TABLE emp (id INT, name TEXT, dept_id INT)', "INSERT INTO emp VALUES (1,'민수',1),(2,'영희',2),(3,'철수',3),(4,'지민',1)"], "SELECT name FROM emp WHERE dept_id IN (SELECT id FROM dept WHERE name = '개발') ORDER BY id", [('민수',), ('지민',)]), ('q1560', ['CREATE TABLE member (id INT, email TEXT UNIQUE)', "INSERT INTO member VALUES (1, 'a@test.com')", "INSERT INTO member SELECT 2, 'a@test.com' WHERE NOT EXISTS (SELECT 1 FROM member WHERE email = 'a@test.com')", "INSERT INTO member VALUES (3, 'b@test.com')"], 'SELECT email FROM member ORDER BY id', [('a@test.com',), ('b@test.com',)])]
# 배치 17 (2026-12-27)
CODE_CASES += [('q1601', 'c', '#include <stdio.h>\nint add(int a, int b) { return a + b; }\nint sub(int a, int b) { return a - b; }\nint mul(int a, int b) { return a * b; }\nint main(void) {\n    int (*ops[3])(int, int) = {add, sub, mul};\n    int i = 1;\n    printf("%d %d %d\\n", ops[0](10, 3), ops[i](10, 3), ops[i + 1](10, 3));\n    return 0;\n}', '13 7 30'), ('q1602', 'c', '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void) {\n    char s[] = "2026-12-27";\n    int sum = 0, count = 0;\n    char *tok = strtok(s, "-");\n    while (tok != NULL) {\n        sum += atoi(tok);\n        count++;\n        tok = strtok(NULL, "-");\n    }\n    printf("%d %d\\n", sum, count);\n    printf("%s\\n", s);\n    return 0;\n}', '2065 3\n2026'), ('q1603', 'c', '#include <stdio.h>\nstruct Flags {\n    unsigned int a : 3;\n    unsigned int b : 5;\n};\nint main(void) {\n    struct Flags f;\n    f.a = 9;\n    f.b = 40;\n    printf("%u %u %u\\n", f.a, f.b, f.a + f.b);\n    return 0;\n}', '1 8 9'), ('q1604', 'java', 'import java.util.List;\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> nums = List.of(1, 2, 3, 4, 5, 6, 7, 8);\n        int sum = nums.stream()\n                .filter(x -> x % 2 == 0)\n                .mapToInt(x -> x * x)\n                .sum();\n        long odd = nums.stream().filter(x -> x % 2 == 1).count();\n        System.out.println(sum + " " + odd);\n    }\n}', '120 4'), ('q1605', 'java', 'class Res implements AutoCloseable {\n    private String name;\n    Res(String name) { this.name = name; }\n    public void close() { System.out.println("종료 " + name); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        try (Res a = new Res("A"); Res b = new Res("B")) {\n            System.out.println("작업");\n        }\n        System.out.println("끝");\n    }\n}', '작업\n종료 B\n종료 A\n끝'), ('q1606', 'java', 'import java.util.ArrayDeque;\npublic class Main {\n    public static void main(String[] args) {\n        ArrayDeque<Integer> dq = new ArrayDeque<>();\n        dq.offer(1);\n        dq.offer(2);\n        dq.offer(3);\n        int a = dq.poll();\n        int b = dq.peek();\n        dq.push(9);\n        int c = dq.poll();\n        System.out.println(a + " " + b + " " + c + " " + dq.size());\n    }\n}', '1 2 9 2'), ('q1607', 'python', 'a = [0, 1, 2, 3, 4, 5]\na[1:3] = [9, 9, 9]\na[::2] = [7, 7, 7, 7]\nprint(a, len(a))', '[7, 9, 7, 9, 7, 4, 7] 7'), ('q1608', 'python', 'def make_counter():\n    count = 0\n    def inc():\n        nonlocal count\n        count += 1\n        return count\n    return inc\n\nc1 = make_counter()\nc2 = make_counter()\nprint(c1())\nprint(c1())\nprint(c2())\nprint(c1())', '1\n2\n1\n3'), ('q1634', 'c', '#include <stdio.h>\nint main(void) {\n    int x = 10, y = 12;\n    printf("%d %d %d\\n", x & y, x | y, x ^ y);\n    return 0;\n}', '8 14 6'), ('q1635', 'java', 'public class Main {\n    public static void main(String[] args) {\n        String s = "exam";\n        int[] a = {1, 2, 3};\n        System.out.println(s.length() + " " + a.length);\n    }\n}', '4 3'), ('q1651', 'c', '#include <stdio.h>\nint main() {\n    char s[] = "KOREA";\n    s[2] = \'\\0\';\n    printf("%s %d", s, (int)sizeof(s));\n    return 0;\n}', 'KO 6'), ('q1652', 'c', '#include <stdio.h>\nint main() {\n    printf("%d %d %d", 2 + 3 * 4, 10 - 4 - 3, 2 * 3 % 4);\n    return 0;\n}', '14 3 2'), ('q1653', 'c', '#include <stdio.h>\nint main() {\n    int a = 5, b = 2;\n    a += b++;\n    int c = a + b;\n    printf("%d %d %d", a, b, c);\n    return 0;\n}', '7 3 10'), ('q1654', 'java', 'abstract class Shape {\n    abstract int area();\n    String name() { return "도형"; }\n}\nclass Square extends Shape {\n    int side;\n    Square(int side) { this.side = side; }\n    int area() { return side * side; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Shape s = new Square(3);\n        System.out.println(s.name() + " " + s.area());\n    }\n}', '도형 9'), ('q1655', 'java', 'public class Main {\n    static void change(int[] arr, int n) {\n        arr[0] = 99;\n        n = 99;\n    }\n    public static void main(String[] args) {\n        int[] a = {1, 2};\n        int x = 1;\n        change(a, x);\n        System.out.println(a[0] + " " + x);\n    }\n}', '99 1'), ('q1656', 'java', 'public class Main {\n    public static void main(String[] args) {\n        int sum = 0;\n        int i;\n        for (i = 1; i <= 7; i++) {\n            if (i % 2 == 0) continue;\n            if (i == 7) break;\n            sum += i;\n        }\n        System.out.println(sum + " " + i);\n    }\n}', '9 7'), ('q1657', 'python', 'result = [x * x for x in range(1, 7) if x % 2 == 0]\nprint(result)', '[4, 16, 36]'), ('q1658', 'python', 's = "PROGRAMMING"\nprint(s[::3], s[-1])', 'PGMN G')]
SQL_CASES += [('q1609', ['CREATE TABLE emp (name TEXT, salary INT)', "INSERT INTO emp VALUES ('kim',100),('lee',200)"], 'SELECT name, salary / 3, ROUND(CAST(salary AS REAL) / 3, 1)\nFROM emp\nORDER BY name;', [('kim', 33, 33.3), ('lee', 66, 66.7)]), ('q1610', ['CREATE TABLE sales (month INT, amount INT)', 'INSERT INTO sales VALUES (1,100),(2,150),(3,120)'], 'SELECT month, amount,\n       amount - LAG(amount) OVER (ORDER BY month) AS diff\nFROM sales\nORDER BY month;', [(1, 100, None), (2, 150, 50), (3, 120, -30)]), ('q1611', [], 'WITH RECURSIVE fact(n, f) AS (\n    SELECT 1, 1\n    UNION ALL\n    SELECT n + 1, f * (n + 1) FROM fact WHERE n < 5\n)\nSELECT n, f FROM fact ORDER BY n;', [(1, 1), (2, 2), (3, 6), (4, 24), (5, 120)]), ('q1659', ['CREATE TABLE emp (name TEXT, salary INT)', "INSERT INTO emp VALUES ('kim',300),('lee',500),('park',200)", 'UPDATE emp SET salary = salary + 50 WHERE salary < 400', "DELETE FROM emp WHERE name = 'park'"], 'SELECT name, salary FROM emp ORDER BY name', [('kim', 350), ('lee', 500)]), ('q1660', ['CREATE TABLE a (id INT)', 'INSERT INTO a VALUES (1),(2),(2),(3)', 'CREATE TABLE b (id INT)', 'INSERT INTO b VALUES (2),(3),(4)'], 'SELECT id FROM a INTERSECT SELECT id FROM b ORDER BY id', [(2,), (3,)])]



# 배치 18 (2026-12-28)
CODE_CASES += [('q1701', 'c', '#include <stdio.h>\n#include <stdarg.h>\nint sum(int count, ...) {\n    va_list ap;\n    va_start(ap, count);\n    int total = 0;\n    for (int i = 0; i < count; i++) total += va_arg(ap, int);\n    va_end(ap);\n    return total;\n}\nint main(void) {\n    printf("%d %d\\n", sum(4, 10, 20, 30, 40), sum(2, 5, 7));\n    return 0;\n}', '100 12'), ('q1702', 'c', '#include <stdio.h>\n#include <stdlib.h>\nint cmp(const void *a, const void *b) {\n    return *(int *)b - *(int *)a;\n}\nint main(void) {\n    int arr[] = {3, 1, 4, 1, 5};\n    qsort(arr, 5, sizeof(int), cmp);\n    for (int i = 0; i < 5; i++) printf("%d ", arr[i]);\n    printf("\\n");\n    return 0;\n}', '5 4 3 1 1'), ('q1703', 'c', '#include <stdio.h>\n#define SQUARE(x) x * x\nint main(void) {\n    int a = SQUARE(2 + 3);\n    int b = SQUARE(4);\n    printf("%d %d\\n", a, b);\n    return 0;\n}', '11 16'), ('q1704', 'java', 'import java.util.Optional;\npublic class Main {\n    public static void main(String[] args) {\n        Optional<String> a = Optional.of("찰떡");\n        Optional<String> b = Optional.empty();\n        System.out.println(a.map(String::length).orElse(0));\n        System.out.println(b.map(String::length).orElse(0));\n        System.out.println(a.filter(s -> s.length() > 5).isPresent());\n    }\n}', '2\n0\nfalse'), ('q1705', 'java', 'record Point(int x, int y) { }\npublic class Main {\n    public static void main(String[] args) {\n        Point p1 = new Point(3, 4);\n        Point p2 = new Point(3, 4);\n        System.out.println(p1.x() + p1.y());\n        System.out.println(p1.equals(p2));\n        System.out.println(p1);\n    }\n}', '7\ntrue\nPoint[x=3, y=4]'), ('q1706', 'java', 'public class Main {\n    static String grade(int score) {\n        return switch (score / 10) {\n            case 10, 9 -> "A";\n            case 8 -> "B";\n            case 7 -> "C";\n            default -> "F";\n        };\n    }\n    public static void main(String[] args) {\n        System.out.println(grade(95) + grade(82) + grade(60));\n    }\n}', 'ABF'), ('q1707', 'python', 'from collections import defaultdict\ngroups = defaultdict(list)\nfor name, dept in [("kim", "개발"), ("lee", "영업"), ("park", "개발")]:\n    groups[dept].append(name)\nprint(groups["개발"])\nprint(groups["인사"])\nprint(len(groups))', "['kim', 'park']\n[]\n3"), ('q1708', 'python', 'import heapq\nnums = [5, 1, 8, 3, 9, 2]\nheapq.heapify(nums)\nprint(heapq.heappop(nums), heapq.heappop(nums))\nprint(heapq.nlargest(2, nums))', '1 2\n[9, 8]')]
SQL_CASES += [('q1709', ['CREATE TABLE emp (name TEXT, bonus INT, months INT)', "INSERT INTO emp VALUES ('kim',100,4),('lee',90,0)"], 'SELECT name, bonus / NULLIF(months, 0) AS per_month\nFROM emp\nORDER BY name;', [('kim', 25), ('lee', None)]), ('q1710', ['CREATE TABLE emp (name TEXT, dept TEXT, salary INT)', "INSERT INTO emp VALUES ('kim','개발',300),('lee','개발',500),('park','영업',200)"], 'SELECT name, salary,\n       SUM(salary) OVER (PARTITION BY dept) AS dept_total\nFROM emp\nORDER BY name;', [('kim', 300, 800), ('lee', 500, 800), ('park', 200, 200)]), ('q1711', ['CREATE TABLE emp (id INT, name TEXT, mgr INT)', "INSERT INTO emp VALUES (1,'kim',NULL),(2,'lee',1),(3,'park',1),(4,'choi',2)"], 'SELECT e.name, m.name AS manager\nFROM emp e JOIN emp m ON e.mgr = m.id\nORDER BY e.id;', [('lee', 'kim'), ('park', 'kim'), ('choi', 'lee')])]
CODE_CASES += [
    ("q1734", "c",
     "#include <stdio.h>\nint main(void) {\n    int n = 2;\n    int sum = 0;\n    switch (n) {\n        case 1: sum += 10; break;\n        case 2: sum += 20;\n        case 3: sum += 30; break;\n        default: sum += 40;\n    }\n    printf(\"%d\\n\", sum);\n    return 0;\n}",
     "50"),
    ("q1735", "java",
     "public class Main {\n    public static void main(String[] args) {\n        Integer a = 127, b = 127;\n        Integer c = 128, d = 128;\n        System.out.println((a == b) + \" \" + (c == d) + \" \" + c.equals(d));\n    }\n}",
     "true false true"),
]
CODE_CASES += [('q1751', 'c', '#include <stdio.h>\nstruct Node { int v; struct Node *l; struct Node *r; };\nint height(struct Node *p) {\n    if (p == NULL) return 0;\n    int lh = height(p->l);\n    int rh = height(p->r);\n    return (lh > rh ? lh : rh) + 1;\n}\nint count(struct Node *p) {\n    if (p == NULL) return 0;\n    return 1 + count(p->l) + count(p->r);\n}\nint main(void) {\n    struct Node n1 = {1, NULL, NULL};\n    struct Node n6 = {6, NULL, NULL};\n    struct Node n14 = {14, NULL, NULL};\n    struct Node n3 = {3, &n1, &n6};\n    struct Node n10 = {10, NULL, &n14};\n    struct Node root = {8, &n3, &n10};\n    printf("%d %d\\n", height(&root), count(&root));\n    return 0;\n}', '3 6'), ('q1752', 'c', '#include <stdio.h>\nstruct Node { int v; struct Node *next; };\nint main(void) {\n    struct Node c = {30, NULL};\n    struct Node b = {20, &c};\n    struct Node a = {10, &b};\n    struct Node *prev = NULL;\n    struct Node *cur = &a;\n    while (cur != NULL) {\n        struct Node *next = cur->next;\n        cur->next = prev;\n        prev = cur;\n        cur = next;\n    }\n    for (struct Node *p = prev; p != NULL; p = p->next)\n        printf("%d ", p->v);\n    printf("\\n");\n    return 0;\n}', '30 20 10'), ('q1753', 'c', '#include <stdio.h>\nint main(void) {\n    char s[] = "((()))()";\n    char stack[20];\n    int top = -1, maxDepth = 0;\n    for (int i = 0; s[i] != \'\\0\'; i++) {\n        if (s[i] == \'(\') {\n            stack[++top] = s[i];\n            if (top + 1 > maxDepth) maxDepth = top + 1;\n        } else {\n            top--;\n        }\n    }\n    printf("%d %d\\n", maxDepth, top == -1);\n    return 0;\n}', '3 1'), ('q1754', 'java', 'class Account {\n    private int balance;\n    protected String owner;\n    Account(String owner, int balance) {\n        this.owner = owner;\n        this.balance = balance;\n    }\n    protected void deposit(int amount) { balance += amount; }\n    public int getBalance() { return balance; }\n}\nclass Savings extends Account {\n    Savings() { super("kim", 100); }\n    void add() { deposit(50); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Savings s = new Savings();\n        s.add();\n        System.out.println(s.owner + " " + s.getBalance());\n    }\n}', 'kim 150'), ('q1755', 'java', 'class Book {\n    String title;\n    int pages;\n    Book(String title, int pages) {\n        this.title = title;\n        this.pages = pages;\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Book[] books = {new Book("자바", 320), new Book("C", 210), new Book("파이썬", 450)};\n        Book longest = books[0];\n        for (Book b : books) {\n            if (b.pages > longest.pages) longest = b;\n        }\n        System.out.println(longest.title + " " + longest.pages + " " + books.length);\n    }\n}', '파이썬 450 3'), ('q1756', 'java', 'import java.util.ArrayList;\nimport java.util.List;\npublic class Main {\n    public static void main(String[] args) {\n        List<String> words = new ArrayList<>(List.of("banana", "fig", "apple", "kiwi", "pear"));\n        words.sort((a, b) -> {\n            if (a.length() != b.length()) return a.length() - b.length();\n            return a.compareTo(b);\n        });\n        System.out.println(words);\n        System.out.println(words.get(0) + " " + words.get(words.size() - 1));\n    }\n}', '[fig, kiwi, pear, apple, banana]\nfig banana'), ('q1757', 'python', 'print(round(2.5), round(3.5), int(-2.9), float("1.5") + 1)', '2 4 -2 2.5'), ('q1758', 'python', 'words = ["apple", "banana", "kiwi", "pear", "fig"]\nresult = [(i, w) for i, w in enumerate(words, start=1) if i % 2 == 0]\nprint(result)\nprint(words[1::2])', "[(2, 'banana'), (4, 'pear')]\n['banana', 'pear']")]
SQL_CASES += [('q1759', ['CREATE TABLE emp (name TEXT, salary INT)', "INSERT INTO emp VALUES ('kim',300),('lee',500)", 'CREATE VIEW high_emp AS SELECT name, salary FROM emp WHERE salary >= 400', "INSERT INTO emp VALUES ('park',450)"], 'SELECT name, salary FROM high_emp ORDER BY salary', [('park', 450), ('lee', 500)]), ('q1760', ['CREATE TABLE emp (name TEXT, dept TEXT, salary INT)', "INSERT INTO emp VALUES ('kim','개발',300),('lee','개발',500),('park','영업',200),('choi','영업',400)"], 'SELECT name FROM emp e\nWHERE salary > (SELECT AVG(salary) FROM emp WHERE dept = e.dept)\nORDER BY name', [('choi',), ('lee',)])]

# 배치 19 (2026-12-29)
# 배치 19 (2021년 3회 응용 세트 q1801~q1811) 코드 실행 검증 케이스 추가분
CODE_CASES += [
    ('q1801', 'c',
     '#include <stdio.h>\nint main(void) {\n    int flags = 0;\n    flags |= (1 << 1) | (1 << 3);\n    flags &= ~(1 << 1);\n    int has3 = (flags >> 3) & 1;\n    flags ^= (1 << 0);\n    printf("%d %d %d\\n", flags, has3, (flags >> 1) & 1);\n    return 0;\n}',
     '9 1 0'),
    ('q1802', 'c',
     '#include <stdio.h>\nint main(void) {\n    int a[3][4] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}};\n    int (*p)[4] = a;\n    printf("%d %d %d\\n", *(*(p + 1) + 2), *(a[0] + 5), **(p + 2));\n    return 0;\n}',
     '7 6 9'),
    ('q1803', 'c',
     '#include <stdio.h>\nstruct Point { int x; int y; };\nint main(void) {\n    struct Point pts[3] = {{1, 2}, {3, 4}, {5, 6}};\n    struct Point *p = pts;\n    p++;\n    printf("%d %d %d\\n", p->x, p->y, (p + 1)->y);\n    p--;\n    printf("%d\\n", (*p).x + pts[2].y);\n    return 0;\n}',
     '3 4 6\n7'),
    ('q1804', 'java',
     'import java.util.*;\nclass Member {\n    private final String id;\n    Member(String id) { this.id = id; }\n    @Override public boolean equals(Object o) {\n        return o instanceof Member m && id.equals(m.id);\n    }\n    @Override public int hashCode() { return id.hashCode(); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Set<Member> set = new HashSet<>();\n        set.add(new Member("a"));\n        set.add(new Member("a"));\n        set.add(new Member("b"));\n        System.out.println(set.size() + " " + set.contains(new Member("a")));\n    }\n}',
     '2 true'),
    ('q1805', 'java',
     'class Base {\n    static { System.out.println("parent static"); }\n    Base() { System.out.println("parent ctor"); }\n}\nclass Sub extends Base {\n    static { System.out.println("child static"); }\n    { System.out.println("child init"); }\n    Sub() { System.out.println("child ctor"); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Sub();\n        new Sub();\n    }\n}',
     'parent static\nchild static\nparent ctor\nchild init\nchild ctor\nparent ctor\nchild init\nchild ctor'),
    ('q1806', 'java',
     'import java.util.*;\nimport java.util.stream.Collectors;\nclass Student implements Comparable<Student> {\n    String name; int score;\n    Student(String name, int score) { this.name = name; this.score = score; }\n    @Override public int compareTo(Student o) { return this.score - o.score; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        List<Student> list = new ArrayList<>(List.of(\n            new Student("kim", 80), new Student("lee", 95), new Student("park", 70)));\n        Collections.sort(list);\n        System.out.println(list.stream().map(s -> s.name).collect(Collectors.joining(" ")));\n        list.sort(Comparator.comparing((Student s) -> s.name));\n        System.out.println(list.stream().map(s -> s.name).collect(Collectors.joining(" ")));\n    }\n}',
     'park kim lee\nkim lee park'),
    ('q1807', 'python',
     'def acc():\n    total = 0\n    for n in [10, 20, 30]:\n        total += n\n        yield total\ng = acc()\nprint(next(g))\nprint(next(g))\nprint(list(g))\nprint(list(g))',
     '10\n30\n[60]\n[]'),
    ('q1808', 'python',
     'from collections import Counter\nwords = ["사과", "배", "사과", "포도", "배", "감"]\nc = Counter(words)\nprint(c.most_common(2))\nprint(c["수박"], len(c))',
     "[('사과', 2), ('배', 2)]\n0 4"),
]

SQL_CASES += [
    ('q1809',
     ['CREATE TABLE 주문 (상태 TEXT, 금액 INT)', "INSERT INTO 주문 VALUES ('완료',100),('취소',50),('완료',200),('대기',70)"],
     "SELECT SUM(CASE WHEN 상태 = '완료' THEN 금액 ELSE 0 END) AS 완료합계,\n       COUNT(CASE WHEN 상태 = '취소' THEN 1 END) AS 취소건수\nFROM 주문",
     [(300, 1)]),
    ('q1810',
     ['CREATE TABLE 고객 (id INT, 이름 TEXT)', "INSERT INTO 고객 VALUES (1,'김민수'),(2,'이서연'),(3,'박지훈')", 'CREATE TABLE 주문내역 (고객id INT, 금액 INT)', 'INSERT INTO 주문내역 VALUES (1,50),(1,150),(2,80)'],
     'SELECT 이름 FROM 고객 c\nWHERE EXISTS (SELECT 1 FROM 주문내역 o\n              WHERE o.고객id = c.id AND o.금액 >= 100)\nORDER BY c.id',
     [('김민수',)]),
    ('q1811',
     ['CREATE TABLE 필기합격 (학번 INT)', 'INSERT INTO 필기합격 VALUES (101),(102),(103),(104)', 'CREATE TABLE 실기합격 (학번 INT)', 'INSERT INTO 실기합격 VALUES (102),(104),(105)'],
     'SELECT 학번 FROM 필기합격\nEXCEPT\nSELECT 학번 FROM 실기합격\nORDER BY 학번',
     [(101,), (103,)]),
]
# 배치19 필기 코드 케이스 (scripts/code_checks.py CODE_CASES에 추가할 항목)
# q1834는 gcc 실행으로 출력 "5 9" 검증 완료.
# q1835는 이 환경에 JDK가 없어 미검증(verified: false). JDK 환경에서 아래 케이스로 검증 후 true 전환 필요.
CODE_CASES += [
    ("q1834", "c",
     "#include <stdio.h>\nint main(void) {\n    int i = 0, sum = 0;\n    do {\n        i++;\n        if (i % 2 == 0) continue;\n        sum += i;\n    } while (i < 5);\n    printf(\"%d %d\\n\", i, sum);\n    return 0;\n}",
     "5 9"),
    ("q1835", "java",
     "public class Main {\n    static void show(int x) { System.out.print(\"int \"); }\n    static void show(long x) { System.out.print(\"long \"); }\n    static void show(double x) { System.out.print(\"double \"); }\n    public static void main(String[] args) {\n        show(10);\n        show(10L);\n        show(10.0);\n        System.out.println();\n    }\n}",
     "int long double"),
]
CODE_CASES += [('q1851', 'c', '#include <stdio.h>\nvoid swap_value(int a, int b) {\n    int tmp = a;\n    a = b;\n    b = tmp;\n}\nvoid swap_addr(int *a, int *b) {\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\nint main(void) {\n    int x = 3, y = 7;\n    swap_value(x, y);\n    printf("%d %d\\n", x, y);\n    swap_addr(&x, &y);\n    printf("%d %d\\n", x, y);\n    return 0;\n}', '3 7\n7 3'), ('q1852', 'c', '#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char s[] = "ABCDE";\n    char *left = s;\n    char *right = s + strlen(s) - 1;\n    while (left < right) {\n        char tmp = *left;\n        *left = *right;\n        *right = tmp;\n        left++;\n        right--;\n    }\n    printf("%s %d\\n", s, (int)strlen(s));\n    return 0;\n}', 'EDCBA 5'), ('q1853', 'c', '#include <stdio.h>\nint search(int a[], int low, int high, int target) {\n    if (low > high) return -1;\n    int mid = (low + high) / 2;\n    if (a[mid] == target) return mid;\n    if (a[mid] < target) return search(a, mid + 1, high, target);\n    return search(a, low, mid - 1, target);\n}\nint main(void) {\n    int a[] = {2, 5, 8, 12, 16, 23, 38};\n    printf("%d %d\\n", search(a, 0, 6, 23), search(a, 0, 6, 10));\n    return 0;\n}', '5 -1'), ('q1854', 'java', 'import java.util.ArrayList;\nimport java.util.List;\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> list = new ArrayList<>(List.of(10, 20, 30, 40, 50));\n        List<Integer> part = list.subList(1, 4);\n        part.set(0, 99);\n        System.out.println(list);\n        System.out.println(part.size() + " " + part.get(2));\n    }\n}', '[10, 99, 30, 40, 50]\n3 40'), ('q1855', 'java', 'public class Main {\n    public static void main(String[] args) {\n        String s = "10,20,30,40";\n        String[] parts = s.split(",");\n        int sum = 0;\n        for (String p : parts) {\n            sum += Integer.parseInt(p);\n        }\n        System.out.println(parts.length + " " + sum + " " + sum / parts.length);\n    }\n}', '4 100 25'), ('q1856', 'java', 'class Parent {\n    static { System.out.print("S "); }\n    { System.out.print("P1 "); }\n    Parent() { System.out.print("P2 "); }\n}\nclass Child extends Parent {\n    { System.out.print("C1 "); }\n    Child() { System.out.print("C2 "); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Child();\n        new Child();\n    }\n}', 'S P1 P2 C1 C2 P1 P2 C1 C2'), ('q1857', 'python', 'students = [("kim", 90), ("lee", 95), ("park", 90), ("choi", 80)]\nresult = sorted(students, key=lambda x: (-x[1], x[0]))\nprint(result)\nprint(result[0][0], result[-1][0])', "[('lee', 95), ('kim', 90), ('park', 90), ('choi', 80)]\nlee choi"), ('q1858', 'python', 'words = ["apple", "banana", "apple", "kiwi", "banana", "apple"]\ncount = {}\nfor w in words:\n    count[w] = count.get(w, 0) + 1\nprint(count)\nprint(count.get("grape", 0), len(count))', "{'apple': 3, 'banana': 2, 'kiwi': 1}\n0 3")]
SQL_CASES += [('q1859', ['CREATE TABLE dept (id INT, dname TEXT)', "INSERT INTO dept VALUES (10,'개발'),(20,'영업'),(30,'인사')", 'CREATE TABLE emp (name TEXT, dept_id INT, salary INT)', "INSERT INTO emp VALUES ('kim',10,300),('lee',10,500),('park',20,200)"], 'SELECT d.dname, COUNT(e.name), COALESCE(AVG(e.salary), 0)\nFROM dept d LEFT JOIN emp e ON e.dept_id = d.id\nGROUP BY d.dname\nORDER BY d.id;', [('개발', 2, 400.0), ('영업', 1, 200.0), ('인사', 0, 0)]), ('q1860', ['CREATE TABLE emp (name TEXT, salary INT)', "INSERT INTO emp VALUES ('kim',500),('lee',500),('park',400),('choi',300)"], 'SELECT name, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\nFROM emp\nORDER BY salary DESC, name ASC;', [('kim', 1), ('lee', 1), ('park', 2), ('choi', 3)])]

# 배치 20 (2026-12-30) 코드 실행 검증 케이스 추가분
CODE_CASES += [('q1901', 'c', '#include <stdio.h>\nint main(void) {\n    int x = 2, sum = 0;\n    switch (x) {\n        case 1: sum += 10;\n        case 2: sum += 20;\n        case 3: sum += 30; break;\n        default: sum += 40;\n    }\n    printf("%d %d\\n", x, sum);\n    return 0;\n}', '2 50'), ('q1902', 'c', '#include <stdio.h>\nint main(void) {\n    int a = 3, b = 0;\n    int r = (a++ > 3) && (++b > 0);\n    printf("%d %d %d\\n", a, b, r);\n    r = (a > 3) || (++b > 0);\n    printf("%d %d %d\\n", a, b, r);\n    return 0;\n}', '4 0 0\n4 0 1'), ('q1903', 'c', '#include <stdio.h>\nint main(void) {\n    int i, s = 0;\n    for (i = 1; i <= 10; i++) {\n        if (i % 3 == 0) continue;\n        if (i > 7) break;\n        s += i;\n    }\n    printf("%d %d\\n", i, s);\n    return 0;\n}', '8 19'), ('q1904', 'java', 'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> list = new ArrayList<>(List.of(10, 20, 30, 20));\n        list.remove(1);\n        list.remove(Integer.valueOf(20));\n        System.out.println(list);\n    }\n}', '[10, 30]'), ('q1905', 'java', 'interface Greeter {\n    default String hello() { return "interface"; }\n}\nclass Base {\n    public String hello() { return "class"; }\n}\nclass Child extends Base implements Greeter { }\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(new Child().hello());\n    }\n}', 'class'), ('q1906', 'java', 'public class Main {\n    static void show(long x) { System.out.println("long " + x); }\n    static void show(Integer x) { System.out.println("Integer " + x); }\n    public static void main(String[] args) {\n        show(5);\n        show(Integer.valueOf(5));\n    }\n}', 'long 5\nInteger 5'), ('q1907', 'python', 'a = [[1, 2], [3, 4]]\nb = a.copy()\nb[0].append(9)\nb.append([5])\nprint(a)\nprint(b)', '[[1, 2, 9], [3, 4]]\n[[1, 2, 9], [3, 4], [5]]'), ('q1908', 'python', 'def add_item(item, box=[]):\n    box.append(item)\n    return box\n\nprint(add_item(1))\nprint(add_item(2))\nprint(add_item(3, [10]))', '[1]\n[1, 2]\n[10, 3]'), ('q1934', 'c', '#include <stdio.h>\nint calls = 0;\nint fib(int n) {\n    calls++;\n    if (n <= 1) return n;\n    return fib(n - 1) + fib(n - 2);\n}\nint main(void) {\n    int r = fib(5);\n    printf("%d %d\\n", r, calls);\n    return 0;\n}', '5 15'), ('q1935', 'java', 'public class Main {\n    public static void main(String[] args) {\n        try {\n            System.out.print("A");\n            throw new RuntimeException();\n        } catch (RuntimeException e) {\n            System.out.print("B");\n        } finally {\n            System.out.print("C");\n        }\n        System.out.print("D");\n    }\n}', 'ABCD'), ('q1951', 'c', '#include <stdio.h>\n#include <stdlib.h>\nstruct Node { int v; struct Node *next; };\nint main(void) {\n    struct Node *head = NULL;\n    int vals[3] = {10, 20, 30};\n    for (int i = 0; i < 3; i++) {\n        struct Node *n = malloc(sizeof(struct Node));\n        n->v = vals[i];\n        n->next = head;\n        head = n;\n    }\n    int sum = 0;\n    for (struct Node *p = head; p != NULL; p = p->next) {\n        printf("%d ", p->v);\n        sum += p->v;\n    }\n    printf("\\n%d\\n", sum);\n    return 0;\n}', '30 20 10 \n60'), ('q1952', 'c', '#include <stdio.h>\nint main(void) {\n    int q[5];\n    int front = 0, rear = 0;\n    int in[4] = {1, 2, 3, 4};\n    for (int i = 0; i < 4; i++) {\n        q[rear] = in[i];\n        rear = (rear + 1) % 5;\n    }\n    for (int i = 0; i < 2; i++) {\n        printf("%d ", q[front]);\n        front = (front + 1) % 5;\n    }\n    printf("\\n");\n    q[rear] = 5; rear = (rear + 1) % 5;\n    q[rear] = 6; rear = (rear + 1) % 5;\n    for (int i = front; i != rear; i = (i + 1) % 5) {\n        printf("%d ", q[i]);\n    }\n    printf("\\n%d %d\\n", front, rear);\n    return 0;\n}', '1 2 \n3 4 5 6 \n2 1'), ('q1953', 'c', '#include <stdio.h>\nint main(void) {\n    int a[5] = {5, 2, 4, 1, 3};\n    int swaps = 0;\n    for (int i = 0; i < 4; i++) {\n        for (int j = 0; j < 4 - i; j++) {\n            if (a[j] > a[j + 1]) {\n                int tmp = a[j];\n                a[j] = a[j + 1];\n                a[j + 1] = tmp;\n                swaps++;\n            }\n        }\n    }\n    for (int i = 0; i < 5; i++) printf("%d ", a[i]);\n    printf("\\n%d\\n", swaps);\n    return 0;\n}', '1 2 3 4 5 \n7'), ('q1954', 'java', 'abstract class Shape {\n    abstract int area();\n    String name() { return "도형"; }\n}\nclass Rect extends Shape {\n    int w, h;\n    Rect(int w, int h) { this.w = w; this.h = h; }\n    @Override int area() { return w * h; }\n    @Override String name() { return "사각형"; }\n}\nclass Tri extends Shape {\n    int b, h;\n    Tri(int b, int h) { this.b = b; this.h = h; }\n    @Override int area() { return b * h / 2; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Shape[] shapes = { new Rect(3, 4), new Tri(6, 5) };\n        int total = 0;\n        for (Shape s : shapes) {\n            System.out.println(s.name() + " " + s.area());\n            total += s.area();\n        }\n        System.out.println(total);\n    }\n}', '사각형 12\n도형 15\n27'), ('q1955', 'java', 'class Pair<K, V> {\n    private final K key;\n    private final V value;\n    Pair(K key, V value) { this.key = key; this.value = value; }\n    K getKey() { return key; }\n    V getValue() { return value; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Pair<String, Integer> p1 = new Pair<>("kim", 90);\n        Pair<Integer, String> p2 = new Pair<>(2, "lee");\n        System.out.println(p1.getKey() + " " + (p1.getValue() + 10));\n        System.out.println(p2.getKey() * 3 + " " + p2.getValue());\n    }\n}', 'kim 100\n6 lee'), ('q1956', 'java', 'interface Flyable {\n    void fly();\n    default String kind() { return "비행체"; }\n}\nclass Bird implements Flyable {\n    public void fly() { System.out.println("날개로 난다"); }\n    @Override public String kind() { return "새"; }\n}\nclass Plane implements Flyable {\n    public void fly() { System.out.println("엔진으로 난다"); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Flyable[] arr = { new Bird(), new Plane() };\n        for (Flyable f : arr) {\n            System.out.print(f.kind() + ": ");\n            f.fly();\n        }\n    }\n}', '새: 날개로 난다\n비행체: 엔진으로 난다'), ('q1957', 'python', 'nums = [1, 2, 3, 4, 5, 6]\na, *b, c = nums\nprint(a, b, c)\nprint(sum(b), len(b))', '1 [2, 3, 4, 5] 6\n14 4'), ('q1958', 'python', 'def divide(x, y):\n    try:\n        r = x / y\n    except ZeroDivisionError:\n        print("0으로 나눌 수 없음")\n    else:\n        print("결과", r)\n    finally:\n        print("마무리")\n\ndivide(10, 4)\ndivide(10, 0)', '결과 2.5\n마무리\n0으로 나눌 수 없음\n마무리')]
SQL_CASES += [('q1909', ['CREATE TABLE "성적" ("id" INT, "이름" TEXT, "점수" INT)', 'INSERT INTO "성적" VALUES (1,\'김\',90),(2,\'이\',90),(3,\'박\',80),(4,\'최\',70)'], 'SELECT 이름,\n       RANK() OVER (ORDER BY 점수 DESC) AS r,\n       DENSE_RANK() OVER (ORDER BY 점수 DESC) AS d\nFROM 성적\nORDER BY 점수 DESC, id;', [('김', 1, 1), ('이', 1, 1), ('박', 3, 2), ('최', 4, 3)]), ('q1910', ['CREATE TABLE "일별매출" ("일자" INT, "금액" INT)', 'INSERT INTO "일별매출" VALUES (1,100),(2,150),(3,50),(4,200)'], 'SELECT 일자, SUM(금액) OVER (ORDER BY 일자 ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS 누적\nFROM 일별매출\nORDER BY 일자;', [(1, 100), (2, 250), (3, 300), (4, 500)]), ('q1911', ['CREATE TABLE "동아리A" ("이름" TEXT)', 'INSERT INTO "동아리A" VALUES (\'김\'),(\'이\'),(\'박\')', 'CREATE TABLE "동아리B" ("이름" TEXT)', 'INSERT INTO "동아리B" VALUES (\'이\'),(\'최\')'], 'SELECT 이름 FROM 동아리A\nUNION\nSELECT 이름 FROM 동아리B\nORDER BY 이름;', [('김',), ('박',), ('이',), ('최',)]), ('q1926', ['CREATE TABLE "dept" ("dept_id" INT, "dept_name" TEXT)', 'INSERT INTO "dept" VALUES (10,\'개발\'),(20,\'영업\'),(30,\'인사\')', 'CREATE TABLE "emp" ("emp_id" INT, "dept_id" INT)', 'INSERT INTO "emp" VALUES (1,10),(2,10),(3,20)'], 'SELECT d.dept_name, COUNT(e.emp_id)\nFROM dept d LEFT JOIN emp e\n  ON d.dept_id = e.dept_id\nGROUP BY d.dept_id, d.dept_name\nORDER BY d.dept_id;', [('개발', 2), ('영업', 1), ('인사', 0)]), ('q1959', ['CREATE TABLE "사원" ("이름" TEXT, "상사" TEXT)', 'INSERT INTO "사원" VALUES (\'김민수\',\'이부장\'),(\'이부장\',\'박사장\'),(\'박사장\',NULL),(\'최대리\',\'이부장\')'], 'SELECT e.이름, m.이름\nFROM 사원 e\nJOIN 사원 m ON e.상사 = m.이름\nORDER BY e.이름;', [('김민수', '이부장'), ('이부장', '박사장'), ('최대리', '이부장')]), ('q1960', ['CREATE TABLE "주문" ("고객id" INT, "상품" TEXT)', 'INSERT INTO "주문" VALUES (1,\'사과\'),(1,\'사과\'),(1,\'배\'),(2,\'사과\')'], 'SELECT COUNT(*), COUNT(DISTINCT 고객id), COUNT(DISTINCT 상품)\nFROM 주문;', [(4, 2, 2)])]

# 배치 21 (2026-12-31) 코드 실행 검증 케이스 추가분
CODE_CASES += [('q2001', 'c', '#include <stdio.h>\nint main(void) {\n    int a[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    int *p = a[0];\n    printf("%d %d %d\\n", *(p + 4), a[1][2], *(*(a + 1) + 0));\n    return 0;\n}', '5 6 4'), ('q2002', 'c', '#include <stdio.h>\nint count(void) {\n    static int n = 0;\n    n += 2;\n    return n;\n}\nint main(void) {\n    printf("%d ", count());\n    printf("%d ", count());\n    printf("%d\\n", count());\n    return 0;\n}', '2 4 6'), ('q2003', 'c', '#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char s[20] = "exam";\n    strcat(s, "2027");\n    printf("%s %d\\n", s, (int)strlen(s));\n    return 0;\n}', 'exam2027 8'), ('q2004', 'java', 'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Map<String, Integer> map = new HashMap<>();\n        map.put("kim", 90);\n        map.put("lee", 80);\n        map.put("kim", 95);\n        System.out.println(map.size() + " " + map.get("kim") + " " + map.getOrDefault("park", 0));\n    }\n}', '2 95 0'), ('q2005', 'java', 'class Parent {\n    Parent() { System.out.print("P "); }\n}\nclass Child extends Parent {\n    Child() { System.out.print("C "); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Child c = new Child();\n        System.out.println("done");\n    }\n}', 'P C done'), ('q2006', 'java', 'public class Main {\n    public static void main(String[] args) {\n        int[] a = {3, 1, 2};\n        int[] b = a;\n        b[0] = 9;\n        int[] c = a.clone();\n        c[1] = 7;\n        System.out.println(a[0] + " " + a[1] + " " + c[0]);\n    }\n}', '9 1 9'), ('q2007', 'python', 'names = ["kim", "lee", "park"]\nscores = [90, 80, 95]\nd = {n: s for n, s in zip(names, scores) if s >= 90}\nprint(d)\nprint(len(d))', "{'kim': 90, 'park': 95}\n2"), ('q2008', 'python', 'data = [("kim", 90), ("lee", 90), ("park", 80)]\nresult = sorted(data, key=lambda x: (-x[1], x[0]))\nprint([name for name, score in result])', "['kim', 'lee', 'park']"), ('q2034', 'c', '#include <stdio.h>\nint main(void) {\n    int x = 12;\n    printf("%d %d %d\\n", x & 10, x | 10, x ^ 10);\n    return 0;\n}', '8 14 6'), ('q2035', 'java', 'import java.util.Arrays;\npublic class Main {\n    public static void main(String[] args) {\n        int[] a = {5, 2, 8, 1};\n        Arrays.sort(a);\n        System.out.println(a[0] + " " + a[3] + " " + a.length);\n    }\n}', '1 8 4'), ('q2051', 'c', '#include <stdio.h>\nint search(int a[], int lo, int hi, int key) {\n    if (lo > hi) return -1;\n    int mid = (lo + hi) / 2;\n    if (a[mid] == key) return mid;\n    if (a[mid] < key) return search(a, mid + 1, hi, key);\n    return search(a, lo, mid - 1, key);\n}\nint main(void) {\n    int a[7] = {2, 5, 8, 12, 16, 23, 38};\n    printf("%d %d\\n", search(a, 0, 6, 16), search(a, 0, 6, 10));\n    return 0;\n}', '4 -1'), ('q2052', 'c', '#include <stdio.h>\nvoid swap(int *x, int *y) {\n    int t = *x;\n    *x = *y;\n    *y = t;\n}\nint main(void) {\n    int a[4] = {1, 2, 3, 4};\n    swap(&a[0], &a[3]);\n    swap(&a[1], &a[2]);\n    for (int i = 0; i < 4; i++) printf("%d ", a[i]);\n    printf("\\n");\n    return 0;\n}', '4 3 2 1'), ('q2053', 'c', '#include <stdio.h>\n#include <string.h>\nstruct Student { char name[10]; int score; };\nint main(void) {\n    struct Student s[3] = {{"kim", 70}, {"lee", 90}, {"park", 80}};\n    struct Student best = s[0];\n    for (int i = 1; i < 3; i++) {\n        if (s[i].score > best.score) best = s[i];\n    }\n    printf("%s %d\\n", best.name, best.score);\n    return 0;\n}', 'lee 90'), ('q2054', 'java', 'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Queue<Integer> q = new ArrayDeque<>();\n        q.offer(10);\n        q.offer(20);\n        q.offer(30);\n        System.out.println(q.poll() + " " + q.peek() + " " + q.size());\n    }\n}', '10 20 2'), ('q2055', 'java', 'public class Main {\n    public static void main(String[] args) {\n        String s = "10,20,30";\n        String[] parts = s.split(",");\n        int sum = 0;\n        for (String p : parts) sum += Integer.parseInt(p);\n        System.out.println(parts.length + " " + sum);\n    }\n}', '3 60'), ('q2056', 'java', 'enum Grade {\n    A(90), B(80), C(70);\n    private final int min;\n    Grade(int min) { this.min = min; }\n    int getMin() { return min; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(Grade.B + " " + Grade.B.getMin() + " " + Grade.values().length);\n    }\n}', 'B 80 3'), ('q2057', 'python', 'a = {1, 2, 3, 4}\nb = {3, 4, 5}\nprint(sorted(a & b))\nprint(sorted(a - b))\nprint(len(a | b))', '[3, 4]\n[1, 2]\n5'), ('q2058', 'python', 'def squares(n):\n    for i in range(1, n + 1):\n        yield i * i\n\ng = squares(4)\nprint(next(g), next(g))\nprint(list(g))', '1 4\n[9, 16]')]
SQL_CASES += [('q2009', ['CREATE TABLE "사원" ("부서" TEXT, "급여" INT)', 'INSERT INTO "사원" VALUES (\'개발\',300),(\'개발\',500),(\'영업\',200),(\'영업\',200),(\'인사\',600)'], 'SELECT 부서, AVG(급여) AS 평균\nFROM 사원\nGROUP BY 부서\nHAVING COUNT(*) >= 2\nORDER BY 부서;', [('개발', 400.0), ('영업', 200.0)]), ('q2010', ['CREATE TABLE "상품" ("이름" TEXT, "가격" INT)', 'INSERT INTO "상품" VALUES (\'사과\',1000),(\'배\',2000),(\'포도\',3000)'], 'SELECT 이름 FROM 상품\nWHERE 가격 BETWEEN 1500 AND 3000\nORDER BY 가격 DESC;', [('포도',), ('배',)]), ('q2011', ['CREATE TABLE "주문" ("고객" TEXT, "금액" INT)', 'INSERT INTO "주문" VALUES (\'김\',100),(\'김\',300),(\'이\',200),(\'박\',50)'], 'SELECT 고객, SUM(금액) AS 합계\nFROM 주문\nGROUP BY 고객\nHAVING SUM(금액) > (SELECT AVG(금액) FROM 주문)\nORDER BY 고객;', [('김', 400), ('이', 200)]), ('q2026', ['CREATE TABLE "직원" ("이름" TEXT, "부서" TEXT, "급여" INT)', 'INSERT INTO "직원" VALUES (\'김\',\'개발\',300),(\'이\',\'개발\',500),(\'박\',\'영업\',200),(\'최\',\'영업\',600),(\'정\',\'인사\',400)'], 'SELECT 부서 FROM 직원\nWHERE 급여 >= 300\nGROUP BY 부서\nHAVING COUNT(*) >= 2\nORDER BY 부서;', [('개발',)]), ('q2059', ['CREATE TABLE "상품" ("이름" TEXT, "가격" INT)', 'INSERT INTO "상품" VALUES (\'사과\',1000),(\'배\',2000),(\'포도\',3000),(\'귤\',2000)'], 'SELECT 이름 FROM 상품\nWHERE 가격 > (SELECT AVG(가격) FROM 상품)\nORDER BY 이름;', [('포도',)]), ('q2060', ['CREATE TABLE "성적" ("반" TEXT, "이름" TEXT, "점수" INT)', 'INSERT INTO "성적" VALUES (\'1반\',\'김\',90),(\'1반\',\'이\',80),(\'2반\',\'박\',70),(\'2반\',\'최\',95)'], 'SELECT 반, 이름,\n       ROW_NUMBER() OVER (PARTITION BY 반 ORDER BY 점수 DESC) AS 번호\nFROM 성적\nORDER BY 반, 번호;', [('1반', '김', 1), ('1반', '이', 2), ('2반', '최', 1), ('2반', '박', 2)])]

CODE_CASES += [('q2101', 'c', '#include <stdio.h>\nint main(void) {\n    int x = 45;\n    printf("%d %d %d\\n", (x >> 2) & 7, x | 16, x ^ 15);\n    return 0;\n}', '3 61 34'), ('q2102', 'c', '#include <stdio.h>\nint main(void) {\n    int n = 2, total = 0;\n    switch (n) {\n        case 1: total += 10;\n        case 2: total += 20;\n        case 3: total += 30; break;\n        default: total += 40;\n    }\n    printf("%d\\n", total);\n    return 0;\n}', '50'), ('q2103', 'c', '#include <stdio.h>\nint main(void) {\n    int a[3] = {10, 20, 30};\n    int *p = a;\n    int x = *p++;\n    int y = ++*p;\n    printf("%d %d %d\\n", x, y, a[1]);\n    return 0;\n}', '10 21 21'), ('q2104', 'java', 'public class Main {\n    public static void main(String[] args) {\n        StringBuilder sb = new StringBuilder("exam");\n        sb.insert(4, "2027");\n        sb.delete(0, 2);\n        System.out.println(sb + " " + sb.length());\n    }\n}', 'am2027 6'), ('q2105', 'java', 'public class Main {\n    public static void main(String[] args) {\n        try {\n            int[] a = {1, 2};\n            System.out.print(a[2]);\n        } catch (ArrayIndexOutOfBoundsException e) {\n            System.out.print("catch ");\n        } finally {\n            System.out.print("finally ");\n        }\n        System.out.println("end");\n    }\n}', 'catch finally end'), ('q2106', 'java', 'class Counter {\n    static int n;\n    static { n = 10; }\n    Counter() { n += 5; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Counter();\n        new Counter();\n        System.out.println(Counter.n);\n    }\n}', '20'), ('q2107', 'python', 'a = [1, 2, 3, 4, 5]\na[1:4] = [9, 8]\nprint(a)\nprint(len(a))', '[1, 9, 8, 5]\n4'), ('q2108', 'python', 's = "kim,lee,park"\nparts = s.split(",")\nprint("-".join(parts[1:]))\nprint(parts[0].upper())', 'lee-park\nKIM'), ('q2134', 'c', '#include <stdio.h>\nint main(void) {\n    int x = 12, y = 10;\n    printf("%d %d %d %d\\n", x & y, x | y, x ^ y, x << 1);\n    return 0;\n}', '8 14 6 24'), ('q2151', 'c', '#include <stdio.h>\nint main(void) {\n    int x = 7;\n    int y = (x % 2 == 1) ? x * 3 : x + 3;\n    int z = (y > 20) ? y - 5 : y + 5;\n    printf("%d %d\\n", y, z);\n    return 0;\n}', '21 16'), ('q2152', 'c', '#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char s[] = "AB\\0CD";\n    printf("%s %d %c\\n", s, (int)strlen(s), s[3]);\n    return 0;\n}', 'AB 2 C'), ('q2153', 'c', '#include <stdio.h>\n#include <stdlib.h>\nint main(void) {\n    int *p = (int *)malloc(2 * sizeof(int));\n    p[0] = 4;\n    p[1] = 6;\n    int *q = (int *)realloc(p, 4 * sizeof(int));\n    q[2] = 8;\n    q[3] = 10;\n    int sum = q[0] + q[1] + q[2] + q[3];\n    printf("%d %d\\n", sum, q[1]);\n    free(q);\n    return 0;\n}', '28 6'), ('q2154', 'java', 'public class Main {\n    public static void main(String[] args) {\n        System.out.print("A" + 1 + 2);\n        System.out.println();\n        System.out.println(1 + 2 + "B");\n    }\n}', 'A12\n3B'), ('q2155', 'java', 'public class Main {\n    public static void main(String[] args) {\n        int a = -7;\n        int b = 2;\n        System.out.println(a / b + " " + a % b + " " + 7 % -2);\n    }\n}', '-3 -1 1'), ('q2156', 'java', 'class Member {\n    int point;\n    Member(int point) { this.point = point; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Member[] members = new Member[3];\n        members[0] = new Member(100);\n        members[1] = members[0];\n        members[1].point += 50;\n        int count = 0;\n        for (Member m : members) {\n            if (m != null) count++;\n        }\n        System.out.println(members[0].point + " " + count + " " + members.length);\n    }\n}', '150 2 3'), ('q2157', 'python', 'data = "3.9"\nprint(int(float(data)), len(data), str(7) + "0", bool(0.0))', '3 3 70 False'), ('q2158', 'python', 'text = "kim:90:pass:2027"\nparts = text.split(":", 2)\nprint(parts)\nprint(f"{parts[0]:>5}|{int(parts[1]):05d}")', "['kim', '90', 'pass:2027']\n  kim|00090")]
SQL_CASES += [('q2109', ['CREATE TABLE "부서" ("이름" TEXT)', 'INSERT INTO "부서" VALUES (\'개발\')', 'INSERT INTO "부서" VALUES (\'영업\')', 'INSERT INTO "부서" VALUES (\'인사\')', 'CREATE TABLE "사원" ("이름" TEXT, "부서" TEXT)', 'INSERT INTO "사원" VALUES (\'김\',\'개발\')', 'INSERT INTO "사원" VALUES (\'이\',\'개발\')', 'INSERT INTO "사원" VALUES (\'박\',\'영업\')'], 'SELECT d.이름, COUNT(e.이름) AS 인원\nFROM 부서 d LEFT JOIN 사원 e ON e.부서 = d.이름\nGROUP BY d.이름\nORDER BY d.이름', [('개발', 2), ('영업', 1), ('인사', 0)]), ('q2110', ['CREATE TABLE "상품" ("이름" TEXT, "가격" INT)', 'INSERT INTO "상품" VALUES (\'사과\',1000)', 'INSERT INTO "상품" VALUES (\'배\',2500)', 'INSERT INTO "상품" VALUES (\'포도\',4000)'], 'SELECT SUM(CASE WHEN 가격 >= 2500 THEN 1 ELSE 0 END) AS 고가,\n       SUM(CASE WHEN 가격 < 2500 THEN 가격 ELSE 0 END) AS 저가합\nFROM 상품', [(2, 1000)]), ('q2111', ['CREATE TABLE "사원" ("이름" TEXT, "부서코드" INT)', 'INSERT INTO "사원" VALUES (\'김\',10)', 'INSERT INTO "사원" VALUES (\'이\',20)', 'INSERT INTO "사원" VALUES (\'박\',30)', 'CREATE TABLE "제외부서" ("부서코드" INT)', 'INSERT INTO "제외부서" VALUES (10)', 'INSERT INTO "제외부서" VALUES (NULL)'], 'SELECT 이름 FROM 사원\nWHERE 부서코드 NOT IN (SELECT 부서코드 FROM 제외부서)\nORDER BY 이름', []), ('q2126', ['CREATE TABLE "학생" ("이름" TEXT, "점수" INT)', 'INSERT INTO "학생" VALUES (\'A\',90)', 'INSERT INTO "학생" VALUES (\'B\',NULL)', 'INSERT INTO "학생" VALUES (\'C\',59)'], "SELECT 이름,\n  CASE WHEN 점수 >= 60 THEN '합격'\n       WHEN 점수 IS NULL THEN '미응시'\n       ELSE '불합격' END AS 결과\nFROM 학생\nORDER BY 이름", [('A', '합격'), ('B', '미응시'), ('C', '불합격')]), ('q2159', ['CREATE TABLE "상품" ("이름" TEXT, "재고" INT, "가격" INT)', 'INSERT INTO "상품" VALUES (\'사과\',5,1000)', 'INSERT INTO "상품" VALUES (\'배\',2,2000)', 'INSERT INTO "상품" VALUES (\'포도\',3,3000)', 'UPDATE 상품\nSET 재고 = 재고 - 2\nWHERE 가격 >= 2000', 'DELETE FROM 상품\nWHERE 재고 = 0'], 'SELECT 이름, 재고 FROM 상품 ORDER BY 이름', [('사과', 5), ('포도', 1)]), ('q2160', ['CREATE TABLE "고객" ("이름" TEXT, "점수" INT)', 'INSERT INTO "고객" VALUES (\'김\',90)', 'INSERT INTO "고객" VALUES (\'이\',80)', 'INSERT INTO "고객" VALUES (\'박\',100)', 'CREATE TABLE 우수고객 AS\nSELECT 이름, 점수 FROM 고객 WHERE 점수 >= 90', "INSERT INTO 고객 VALUES ('정', 95)"], 'SELECT COUNT(*), SUM(점수) FROM 우수고객', [(2, 190)])]


# 배치 23 (2027-01-02)
CODE_CASES += [('q2161', 'c', '#include <stdio.h>\nint main(void) {\n    int a = 0, b = 5;\n    int c = (a++ && b++);\n    printf("%d %d %d\\n", a, b, c);\n    return 0;\n}', '1 5 0'), ('q2162', 'c', '#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char s[] = "abcde";\n    s[2] = \'\\0\';\n    printf("%s %d %d\\n", s, (int)strlen(s), (int)sizeof(s));\n    return 0;\n}', 'ab 2 6'), ('q2163', 'c', '#include <stdio.h>\nint main(void) {\n    int a[2][3] = {{1, 2, 3}, {4, 5, 6}};\n    int *p = a[0];\n    int x = *(*(a + 1) + 2);\n    int sum = x + p[2];\n    printf("%d %d\\n", x, sum);\n    return 0;\n}', '6 9'), ('q2164', 'java', 'public class Main {\n    public static void main(String[] args) {\n        System.out.println((-7 / 2) + " " + (-7 % 2) + " " + (7.0 / 2));\n    }\n}', '-3 -1 3.5'), ('q2165', 'java', 'public class Main {\n    public static void main(String[] args) {\n        char c = \'A\';\n        System.out.println(c + 1 + " " + (char) (c + 1));\n    }\n}', '66 B'), ('q2166', 'java', 'enum Grade { A, B, C }\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(Grade.B.ordinal() + " " + Grade.values()[1] + " " + Grade.values().length);\n    }\n}', '1 B 3'), ('q2167', 'python', 'a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a & b))\nprint(sorted(a ^ b))', '[2, 3]\n[1, 4]'), ('q2168', 'python', "d = {'a': 1, 'b': 2}\nd.update({'c': 4})\nprint(d.pop('b'))\nprint(d)", "2\n{'a': 1, 'c': 4}"), ('q2211', 'c', '#include <stdio.h>\nint main(void) {\n    int score = 72;\n    char grade = score >= 90 ? \'A\' : score >= 80 ? \'B\' : score >= 70 ? \'C\' : \'D\';\n    int bonus = grade == \'C\' ? 5 : 0;\n    printf("%c %d\\n", grade, score + bonus);\n    return 0;\n}', 'C 77'), ('q2212', 'c', '#include <stdio.h>\nint main(void) {\n    int a[3] = {10, 20, 30};\n    int b[3] = {40, 50, 60};\n    int *p[2] = {a, b};\n    printf("%d %d\\n", p[1][2], *(p[0] + 1));\n    return 0;\n}', '60 20'), ('q2213', 'c', '#include <stdio.h>\nvoid swap_ptr(int **a, int **b) {\n    int *tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\nint main(void) {\n    int x = 1, y = 2;\n    int *p = &x;\n    int *q = &y;\n    swap_ptr(&p, &q);\n    printf("%d %d\\n", *p, *q);\n    return 0;\n}', '2 1'), ('q2214', 'java', 'public class Main {\n    public static void main(String[] args) {\n        System.out.printf("%05d|%+d|%%\\n", 42, 7);\n    }\n}', '00042|+7|%'), ('q2215', 'java', 'class Box {\n    int v;\n    Box(int v) { this.v = v; }\n}\npublic class Main {\n    static void test(Box b) {\n        b.v = 99;\n        b = new Box(1);\n        b.v = 2;\n    }\n    public static void main(String[] args) {\n        Box box = new Box(10);\n        test(box);\n        System.out.println(box.v);\n    }\n}', '99'), ('q2216', 'java', 'public class Main {\n    static void show(int x) {\n        System.out.println("one " + x);\n    }\n    static void show(int... xs) {\n        System.out.println("many " + xs.length);\n    }\n    public static void main(String[] args) {\n        show(5);\n        show(5, 6, 7);\n    }\n}', 'one 5\nmany 3'), ('q2217', 'python', 'matrix = [[1, 2, 3], [4, 5], [6, 7, 8]]\nresult = [x * x for row in matrix for x in row if x % 2 == 0]\nprint(result)', '[4, 16, 36, 64]'), ('q2218', 'python', 'a = [1, 2, 3]\ni = 0\ni, a[i] = 1, 99\nprint(i, a)', '1 [1, 99, 3]')]
SQL_CASES += [('q2169', ['CREATE TABLE 사원 (이름 TEXT, 부서 TEXT, 급여 INT)', "INSERT INTO 사원 VALUES ('김','개발',300),('이','개발',500),('박','영업',350),('최','영업',450),('정','인사',200)"], 'SELECT 부서 FROM 사원 GROUP BY 부서 HAVING AVG(급여) >= 350 ORDER BY 부서;', [('개발',), ('영업',)]), ('q2170', ['CREATE TABLE 사원 (이름 TEXT, 부서 TEXT)', "INSERT INTO 사원 VALUES ('김','개발'),('이','개발'),('박','영업'),('최','영업')", 'CREATE TABLE 프로젝트 (프로젝트명 TEXT, 담당자 TEXT)', "INSERT INTO 프로젝트 VALUES ('알파','김'),('베타','박'),('감마','김')"], 'SELECT 이름 FROM 사원 e WHERE EXISTS (SELECT 1 FROM 프로젝트 p WHERE p.담당자 = e.이름) ORDER BY 이름;', [('김',), ('박',)]), ('q2171', ['CREATE TABLE 과일1 (이름 TEXT)', "INSERT INTO 과일1 VALUES ('사과'),('배')", 'CREATE TABLE 과일2 (이름 TEXT)', "INSERT INTO 과일2 VALUES ('배'),('포도')"], 'SELECT 이름 FROM 과일1 UNION SELECT 이름 FROM 과일2 ORDER BY 이름;', [('배',), ('사과',), ('포도',)]), ('q2219', ['CREATE TABLE 사원 (이름 TEXT, 급여 INT)', "INSERT INTO 사원 VALUES ('김',300),('이',500)", 'ALTER TABLE 사원 RENAME COLUMN 급여 TO 월급', "INSERT INTO 사원 VALUES ('박',350)"], 'SELECT 이름, 월급 FROM 사원 ORDER BY 월급 DESC', [('이', 500), ('박', 350), ('김', 300)]), ('q2220', ['CREATE TABLE 사원 (이름 TEXT, 부서 TEXT, 급여 INT)', "INSERT INTO 사원 VALUES ('김','개발',300),('이','개발',500),('박','영업',400),('최','영업',NULL)", "UPDATE 사원 SET 급여 = 급여 + 50 WHERE 부서 = '개발'", 'DELETE FROM 사원 WHERE 급여 < 400'], 'SELECT 이름, 급여 FROM 사원 ORDER BY 이름', [('박', 400), ('이', 550), ('최', None)])]

def format_checks():
    errors = []
    ids = []
    import glob
    for name in ["lib/questions.ts"] + sorted(glob.glob("lib/questions-batch*.ts", root_dir=ROOT)):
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
        if lang == "java":
            src = os.path.join(tmp, "Main.java")
            open(src, "w").write(code)
            subprocess.run(["javac", src], check=True,
                           capture_output=True, text=True)
            out = subprocess.run(["java", "-cp", tmp, "Main"],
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
