export type BlankQuestion = {
  id: string;
  lang: "C언어" | "Java" | "Python" | "SQL";
  title: string;
  code: string; // 빈칸은 ___ 로 표시
  answers: string[][]; // 빈칸별 정답 후보
  explanation: string;
};

// 코드 빈칸 채우기: 실기 필답형 빈칸 유형 자체 제작
export const BLANKS: BlankQuestion[] = [
  {
    id: "b001",
    lang: "C언어",
    title: "포인터로 값 바꾸기",
    code: "int a = 10;\nint *p = ___a;\n*p = 20;\nprintf(\"%d\", a); // 출력: 20",
    answers: [["&"]],
    explanation: "변수의 주소를 얻는 연산자는 &예요. p가 a의 주소를 가리키므로 *p에 20을 넣으면 a가 바뀌어요.",
  },
  {
    id: "b002",
    lang: "C언어",
    title: "문자열 길이 구하기",
    code: "#include <string.h>\nchar s[] = \"chaltteok\";\nprintf(\"%zu\", ___(s)); // 출력: 9",
    answers: [["strlen"]],
    explanation: "문자열 길이는 strlen 함수로 구해요. 널 문자(\\0)는 길이에 포함되지 않아요.",
  },
  {
    id: "b003",
    lang: "C언어",
    title: "동적 메모리 해제",
    code: "int *arr = (int*)malloc(sizeof(int) * 5);\n// 사용 후\n___(arr);",
    answers: [["free"]],
    explanation: "malloc으로 할당한 메모리는 free로 해제해요. 해제하지 않으면 메모리 누수가 생겨요.",
  },
  {
    id: "b004",
    lang: "Java",
    title: "상속 키워드",
    code: "class Dog ___ Animal {\n  void bark() { System.out.println(\"멍멍\"); }\n}",
    answers: [["extends"]],
    explanation: "클래스 상속은 extends, 인터페이스 구현은 implements를 써요.",
  },
  {
    id: "b005",
    lang: "Java",
    title: "예외 처리",
    code: "try {\n  int x = 10 / 0;\n} ___ (ArithmeticException e) {\n  System.out.println(\"0으로 나눌 수 없어요\");\n}",
    answers: [["catch"]],
    explanation: "예외가 발생하면 catch 블록이 실행돼요. finally는 예외 여부와 상관없이 항상 실행돼요.",
  },
  {
    id: "b006",
    lang: "Java",
    title: "문자열 비교",
    code: "String a = new String(\"찰떡\");\nString b = new String(\"찰떡\");\nSystem.out.println(a.___(b)); // 출력: true",
    answers: [["equals"]],
    explanation: "문자열 내용 비교는 equals 메서드를 써요. ==는 참조(주소) 비교라 false가 나와요.",
  },
  {
    id: "b007",
    lang: "Python",
    title: "리스트 뒤집기",
    code: "nums = [1, 2, 3]\nnums.___()\nprint(nums) # 출력: [3, 2, 1]",
    answers: [["reverse"]],
    explanation: "reverse()는 리스트 자체를 뒤집어요. reversed()는 뒤집힌 이터레이터를 반환해요.",
  },
  {
    id: "b008",
    lang: "Python",
    title: "딕셔너리 값 가져오기",
    code: "score = {\"국어\": 90, \"수학\": 85}\nprint(score.___(\"영어\", 0)) # 출력: 0",
    answers: [["get"]],
    explanation: "get(키, 기본값)은 키가 없어도 오류 없이 기본값을 반환해요. score[\"영어\"]는 KeyError가 나요.",
  },
  {
    id: "b009",
    lang: "Python",
    title: "람다와 정렬",
    code: "pairs = [(1, \"b\"), (2, \"a\")]\npairs.sort(key=___ x: x[1])\nprint(pairs) # 출력: [(2, 'a'), (1, 'b')]",
    answers: [["lambda"]],
    explanation: "lambda는 이름 없는 함수를 만들어요. 여기서는 두 번째 원소를 정렬 기준으로 써요.",
  },
  {
    id: "b010",
    lang: "SQL",
    title: "중복 제거 조회",
    code: "SELECT ___ dept FROM emp;",
    answers: [["DISTINCT", "distinct"]],
    explanation: "DISTINCT는 중복 행을 제거해요. 부서 목록처럼 고유값만 볼 때 써요.",
  },
  {
    id: "b011",
    lang: "SQL",
    title: "그룹 조건",
    code: "SELECT dept, COUNT(*) FROM emp\nGROUP BY dept\n___ COUNT(*) >= 3;",
    answers: [["HAVING", "having"]],
    explanation: "그룹화 이후 조건은 HAVING으로 걸어요. WHERE는 그룹화 전 행 조건이에요.",
  },
  {
    id: "b012",
    lang: "SQL",
    title: "NULL 비교",
    code: "SELECT name FROM emp WHERE manager ___ NULL;",
    answers: [["IS", "is"]],
    explanation: "NULL은 = 로 비교할 수 없어서 IS NULL을 써요. 반대는 IS NOT NULL이에요.",
  },
  {
    id: "b013",
    lang: "SQL",
    title: "부분 문자열 검색",
    code: "SELECT name FROM emp WHERE name ___ '김%';",
    answers: [["LIKE", "like"]],
    explanation: "LIKE는 패턴 검색이에요. %는 임의의 문자열, _는 한 글자를 뜻해요.",
  },
  {
    id: "b014",
    lang: "C언어",
    title: "구조체 멤버 접근",
    code: "struct Point { int x; int y; };\nstruct Point p = {3, 4};\nstruct Point *pp = &p;\nprintf(\"%d\", pp___x); // 출력: 3",
    answers: [["->"]],
    explanation: "구조체 포인터로 멤버에 접근할 때는 -> 연산자를 써요. 일반 변수는 . 을 써요.",
  },
  {
    id: "b015",
    lang: "Java",
    title: "추상 메서드",
    code: "abstract class Shape {\n  ___ double area();\n}",
    answers: [["abstract"]],
    explanation: "abstract 메서드는 본문 없이 선언만 하고, 자식 클래스가 반드시 구현해요.",
  },
  {
    id: "b016",
    lang: "Python",
    title: "파일 열기",
    code: "___ open(\"data.txt\") as f:\n    text = f.read()",
    answers: [["with"]],
    explanation: "with 문을 쓰면 블록이 끝날 때 파일이 자동으로 닫혀요.",
  },
];
