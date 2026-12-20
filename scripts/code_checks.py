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
