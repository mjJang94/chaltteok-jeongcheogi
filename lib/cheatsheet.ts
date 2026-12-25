// 암기 요약본 치트시트 데이터: 표·코드·비교 중심 자체 제작 정리
export type SheetSection = {
  id: string;
  title: string;
  group: string;
  tables?: { caption?: string; head: string[]; rows: string[][] }[];
  codes?: { caption?: string; lang: string; code: string }[];
  notes?: string[];
};

export const CHEATSHEET: SheetSection[] = [
  {
    id: "c-basic",
    title: "C언어 핵심 문법",
    group: "실기 코딩",
    tables: [
      {
        caption: "자료형과 서식 지정자",
        head: ["자료형", "크기", "서식", "예시"],
        rows: [
          ["char", "1바이트", "%c", "char c = 'A';"],
          ["int", "4바이트", "%d", "int n = 10;"],
          ["long", "4~8바이트", "%ld", "long n = 100L;"],
          ["float", "4바이트", "%f", "float f = 3.14f;"],
          ["double", "8바이트", "%lf", "double d = 3.14;"],
          ["문자열", "char 배열", "%s", "char s[] = \"hi\";"],
        ],
      },
      {
        caption: "연산자 우선순위 (높은 순)",
        head: ["순위", "연산자", "설명"],
        rows: [
          ["1", "() [] -> .", "괄호, 배열, 멤버 접근"],
          ["2", "! ~ ++ -- (형변환) * & sizeof", "단항 연산자"],
          ["3", "* / %", "곱셈, 나눗셈, 나머지"],
          ["4", "+ -", "덧셈, 뺄셈"],
          ["5", "<< >>", "시프트"],
          ["6", "< <= > >=", "관계"],
          ["7", "== !=", "동등"],
          ["8", "& ^ |", "비트 AND, XOR, OR"],
          ["9", "&& ||", "논리 AND, OR"],
          ["10", "?:", "삼항"],
          ["11", "= += -= *= /=", "대입 (오른쪽 결합)"],
        ],
      },
    ],
    codes: [
      {
        caption: "포인터와 배열",
        lang: "C",
        code: "int a[3] = {10, 20, 30};\nint *p = a;\nprintf(\"%d\", *(p + 1));  // 20\nprintf(\"%d\", p[2]);      // 30",
      },
      {
        caption: "문자열 함수 (string.h)",
        lang: "C",
        code: "strlen(s)        // 길이 (널 문자 제외)\nstrcpy(d, s)     // 복사\nstrcat(d, s)     // 이어 붙이기\nstrcmp(a, b)     // 같으면 0",
      },
    ],
    notes: [
      "정수 나눗셈은 소수점 버림: 7 / 2 = 3, 7 % 2 = 1",
      "전위 ++i는 먼저 증가 후 사용, 후위 i++는 사용 후 증가",
      "문자열 끝에는 널 문자 \\0이 들어간다",
      "배열 이름은 첫 원소 주소와 같다: a == &a[0]",
    ],
  },
  {
    id: "java-basic",
    title: "Java 핵심 문법",
    group: "실기 코딩",
    tables: [
      {
        caption: "출력 메서드",
        head: ["메서드", "동작", "예시"],
        rows: [
          ["print", "줄바꿈 없이 출력", "System.out.print(\"hi\");"],
          ["println", "출력 후 줄바꿈", "System.out.println(\"hi\");"],
          ["printf", "서식 출력", "System.out.printf(\"%d\", 10);"],
        ],
      },
      {
        caption: "접근 제어자 범위",
        head: ["제어자", "같은 클래스", "같은 패키지", "자손", "전체"],
        rows: [
          ["private", "O", "X", "X", "X"],
          ["default", "O", "O", "X", "X"],
          ["protected", "O", "O", "O", "X"],
          ["public", "O", "O", "O", "O"],
        ],
      },
    ],
    codes: [
      {
        caption: "상속과 오버라이딩",
        lang: "Java",
        code: "class Parent { void show() { System.out.println(\"P\"); } }\nclass Child extends Parent {\n  @Override void show() { System.out.println(\"C\"); }\n}\nParent p = new Child();\np.show();  // C (동적 바인딩)",
      },
      {
        caption: "문자열 메서드",
        lang: "Java",
        code: "s.length()        // 길이\ns.charAt(0)       // 첫 문자\ns.substring(1,3)  // 1~2번 인덱스\ns.equals(t)       // 내용 비교 (== 아님)",
      },
    ],
    notes: [
      "문자열 비교는 ==가 아니라 equals()",
      "static 멤버는 클래스명으로 접근, 객체 없이 사용 가능",
      "오버로딩은 매개변수 차이, 오버라이딩은 재정의",
      "try-catch-finally에서 finally는 항상 실행 (return보다 먼저)",
    ],
  },
  {
    id: "python-basic",
    title: "Python 핵심 문법",
    group: "실기 코딩",
    tables: [
      {
        caption: "자료구조 비교",
        head: ["종류", "표기", "순서", "변경", "중복"],
        rows: [
          ["리스트", "[1, 2]", "O", "O", "O"],
          ["튜플", "(1, 2)", "O", "X", "O"],
          ["딕셔너리", "{\"a\": 1}", "O(3.7+)", "O", "키 X"],
          ["집합", "{1, 2}", "X", "O", "X"],
        ],
      },
      {
        caption: "슬라이싱",
        head: ["표현", "의미", "예시 [0,1,2,3,4]"],
        rows: [
          ["a[1:3]", "1번부터 2번까지", "[1, 2]"],
          ["a[:2]", "처음부터 1번까지", "[0, 1]"],
          ["a[2:]", "2번부터 끝까지", "[2, 3, 4]"],
          ["a[-1]", "마지막 원소", "4"],
          ["a[::-1]", "역순", "[4, 3, 2, 1, 0]"],
        ],
      },
    ],
    codes: [
      {
        caption: "리스트 컴프리헨션과 정렬",
        lang: "Python",
        code: "squares = [x * x for x in range(5)]  # [0,1,4,9,16]\na.sort()            # 오름차순, 원본 변경\nb = sorted(a, reverse=True)  # 내림차순 새 리스트",
      },
      {
        caption: "출력 서식",
        lang: "Python",
        code: "print(f\"{name} {score:.1f}\")  # f-string\nprint(\"%d\" % 10)\nprint(\"{}\".format(10))",
      },
    ],
    notes: [
      "//는 몫, %는 나머지, **는 거듭제곱",
      "range(5)는 0~4, range(1, 6)은 1~5",
      "얕은 복사는 내부 객체 공유, copy.deepcopy는 완전 복사",
      "문자열은 불변: s[0] = 'A' 불가",
    ],
  },
  {
    id: "sql-basic",
    title: "SQL 핵심 문법",
    group: "실기 코딩",
    tables: [
      {
        caption: "명령어 분류",
        head: ["분류", "명령어", "설명"],
        rows: [
          ["DDL", "CREATE, ALTER, DROP, TRUNCATE", "구조 정의"],
          ["DML", "SELECT, INSERT, UPDATE, DELETE", "데이터 조작"],
          ["DCL", "GRANT, REVOKE", "권한 제어"],
          ["TCL", "COMMIT, ROLLBACK, SAVEPOINT", "트랜잭션 제어"],
        ],
      },
      {
        caption: "조인 종류",
        head: ["조인", "결과"],
        rows: [
          ["INNER JOIN", "양쪽 모두 일치하는 행"],
          ["LEFT JOIN", "왼쪽 전체 + 일치하는 오른쪽"],
          ["RIGHT JOIN", "오른쪽 전체 + 일치하는 왼쪽"],
          ["FULL OUTER JOIN", "양쪽 전체"],
          ["CROSS JOIN", "모든 조합 (카티션 곱)"],
          ["SELF JOIN", "같은 테이블끼리 조인"],
        ],
      },
    ],
    codes: [
      {
        caption: "집계와 그룹화",
        lang: "SQL",
        code: "SELECT dept, COUNT(*), AVG(salary)\nFROM emp\nWHERE salary > 3000\nGROUP BY dept\nHAVING COUNT(*) >= 3\nORDER BY dept;",
      },
    ],
    notes: [
      "실행 순서: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY",
      "WHERE는 행 필터, HAVING은 그룹 필터",
      "NULL 비교는 IS NULL / IS NOT NULL (= NULL 아님)",
      "집계 함수 COUNT, SUM, AVG, MAX, MIN은 NULL을 제외하고 계산",
      "DISTINCT는 중복 제거, LIKE 패턴 %는 여러 글자, _는 한 글자",
    ],
  },
  {
    id: "db-theory",
    title: "데이터베이스 이론",
    group: "실기 이론",
    tables: [
      {
        caption: "정규화 단계",
        head: ["단계", "기준", "제거 대상"],
        rows: [
          ["1NF", "모든 속성값이 원자값", "반복 그룹"],
          ["2NF", "기본키에 완전 함수 종속", "부분 함수 종속"],
          ["3NF", "이행 함수 종속 없음", "이행 종속"],
          ["BCNF", "모든 결정자가 후보키", "결정자 이상"],
        ],
      },
      {
        caption: "키 종류",
        head: ["키", "설명"],
        rows: [
          ["슈퍼키", "유일성 만족 (최소성 무관)"],
          ["후보키", "유일성 + 최소성"],
          ["기본키", "후보키 중 선택, NULL 불가"],
          ["대체키", "기본키로 선택되지 않은 후보키"],
          ["외래키", "다른 테이블 기본키 참조"],
        ],
      },
      {
        caption: "트랜잭션 ACID",
        head: ["특성", "의미"],
        rows: [
          ["원자성 Atomicity", "전부 실행되거나 전부 취소"],
          ["일관성 Consistency", "실행 전후 일관된 상태 유지"],
          ["격리성 Isolation", "동시 실행 트랜잭션 간 간섭 없음"],
          ["지속성 Durability", "완료 결과는 영구 반영"],
        ],
      },
    ],
    notes: [
      "이상 현상: 삽입 이상, 삭제 이상, 갱신 이상",
      "로킹 단위가 크면 병행성 감소·관리 쉬움, 작으면 반대",
      "교착 상태 조건: 상호 배제, 점유와 대기, 비선점, 순환 대기",
      "회복 기법: 로그 기반(REDO/UNDO), 체크포인트, 그림자 페이징",
    ],
  },
  {
    id: "network-os",
    title: "네트워크·운영체제",
    group: "실기 이론",
    tables: [
      {
        caption: "OSI 7계층",
        head: ["계층", "이름", "단위·장비"],
        rows: [
          ["7", "응용 Application", "HTTP, FTP, SMTP"],
          ["6", "표현 Presentation", "암호화, 압축"],
          ["5", "세션 Session", "연결 관리"],
          ["4", "전송 Transport", "TCP/UDP, 세그먼트"],
          ["3", "네트워크 Network", "IP, 라우터, 패킷"],
          ["2", "데이터링크 Data Link", "MAC, 스위치, 프레임"],
          ["1", "물리 Physical", "비트, 허브, 케이블"],
        ],
      },
      {
        caption: "TCP vs UDP",
        head: ["구분", "TCP", "UDP"],
        rows: [
          ["연결", "연결형 (3-way handshake)", "비연결형"],
          ["신뢰성", "보장 (재전송, 순서)", "보장 안 함"],
          ["속도", "상대적으로 느림", "빠름"],
          ["용도", "웹, 파일, 메일", "스트리밍, DNS, 게임"],
        ],
      },
      {
        caption: "스케줄링 기법",
        head: ["기법", "방식"],
        rows: [
          ["FCFS", "도착 순서대로 (비선점)"],
          ["SJF", "실행 시간 짧은 순 (비선점)"],
          ["SRT", "남은 시간 짧은 순 (선점)"],
          ["라운드 로빈", "시간 할당량 순환 (선점)"],
          ["HRN", "우선순위 = (대기+실행)/실행"],
        ],
      },
    ],
    notes: [
      "페이지 교체: FIFO, LRU(최근 미사용), LFU(최소 빈도), OPT(최적)",
      "프로세스 상태: 생성 → 준비 → 실행 → 대기 → 종료",
      "세마포어 P(대기)/V(신호), 모니터는 언어 차원 동기화",
      "IPv4 32비트, IPv6 128비트",
    ],
  },
  {
    id: "sw-design",
    title: "SW 설계·디자인 패턴",
    group: "실기 이론",
    tables: [
      {
        caption: "디자인 패턴 분류",
        head: ["분류", "패턴 예시"],
        rows: [
          ["생성", "싱글톤, 팩토리 메서드, 추상 팩토리, 빌더, 프로토타입"],
          ["구조", "어댑터, 브리지, 컴포지트, 데코레이터, 퍼사드, 프록시"],
          ["행위", "옵서버, 전략, 템플릿 메서드, 커맨드, 상태, 반복자"],
        ],
      },
      {
        caption: "SOLID 원칙",
        head: ["원칙", "의미"],
        rows: [
          ["SRP 단일 책임", "클래스는 하나의 책임만"],
          ["OCP 개방-폐쇄", "확장에는 열려, 변경에는 닫혀"],
          ["LSP 리스코프 치환", "자손은 부모를 대체 가능"],
          ["ISP 인터페이스 분리", "인터페이스는 작게 분리"],
          ["DIP 의존 역전", "추상화에 의존, 구체에 의존 금지"],
        ],
      },
      {
        caption: "결합도·응집도 (좋은 순)",
        head: ["구분", "순서"],
        rows: [
          ["결합도 (낮을수록 좋음)", "자료 < 스탬프 < 제어 < 외부 < 공통 < 내용"],
          ["응집도 (높을수록 좋음)", "기능 > 순차 > 교환 > 절차 > 시간 > 논리 > 우연"],
        ],
      },
    ],
    notes: [
      "싱글톤: 인스턴스 하나만 생성 보장",
      "팩토리 메서드: 객체 생성을 서브클래스에 위임",
      "옵서버: 상태 변화 시 등록된 객체에 자동 통보",
      "UML 관계: 연관, 집합(빈 마름모), 합성(찬 마름모), 일반화(삼각 화살표), 의존(점선 화살표)",
    ],
  },
  {
    id: "sw-dev-test",
    title: "SW 개발·테스트",
    group: "실기 이론",
    tables: [
      {
        caption: "테스트 기법",
        head: ["구분", "기법"],
        rows: [
          ["블랙박스", "동등 분할, 경계값 분석, 결정 테이블, 상태 전이, 오류 추정"],
          ["화이트박스", "문장 커버리지, 분기 커버리지, 조건 커버리지, 경로 커버리지"],
        ],
      },
      {
        caption: "테스트 단계 (V 모델)",
        head: ["단계", "대상"],
        rows: [
          ["단위 테스트", "모듈·함수"],
          ["통합 테스트", "모듈 간 인터페이스"],
          ["시스템 테스트", "전체 시스템"],
          ["인수 테스트", "사용자 요구 충족 (알파·베타)"],
        ],
      },
      {
        caption: "개발 방법론",
        head: ["방법론", "특징"],
        rows: [
          ["폭포수", "순차 진행, 단계별 산출물"],
          ["애자일", "짧은 반복, 변화 수용"],
          ["스크럼", "스프린트, 백로그, 데일리 스크럼"],
          ["XP", "짝 프로그래밍, TDD, 지속 통합"],
        ],
      },
    ],
    notes: [
      "스텁은 하위 모듈 대역, 드라이버는 상위 모듈 대역",
      "상향식 통합은 드라이버 필요, 하향식은 스텁 필요",
      "형상 관리: 버전 관리, 변경 통제, 형상 감사",
    ],
  },
  {
    id: "security",
    title: "보안·신기술",
    group: "실기 이론",
    tables: [
      {
        caption: "암호화 방식",
        head: ["구분", "키", "대표 알고리즘"],
        rows: [
          ["대칭키", "암호화·복호화 같은 키", "DES, AES, SEED, ARIA"],
          ["비대칭키", "공개키·개인키 쌍", "RSA, ECC"],
          ["해시", "복원 불가 단방향", "SHA-256, MD5(취약)"],
        ],
      },
      {
        caption: "공격 유형",
        head: ["공격", "설명"],
        rows: [
          ["SQL 인젝션", "입력값에 SQL 삽입"],
          ["XSS", "스크립트 삽입해 브라우저 실행"],
          ["CSRF", "인증된 사용자 권한으로 위조 요청"],
          ["DoS/DDoS", "자원 고갈시켜 서비스 거부"],
          ["스니핑", "네트워크 트래픽 도청"],
          ["스푸핑", "신원 위장"],
        ],
      },
    ],
    notes: [
      "전자서명은 개인키로 서명, 공개키로 검증",
      "인증 3요소: 지식(비밀번호), 소유(OTP), 생체(지문)",
      "접근 통제: DAC(임의), MAC(강제), RBAC(역할 기반)",
    ],
  },
  {
    id: "data-structure",
    title: "자료구조·알고리즘",
    group: "실기 이론",
    tables: [
      {
        caption: "자료구조 특징",
        head: ["구조", "특징", "활용"],
        rows: [
          ["스택", "LIFO 후입선출", "함수 호출, 괄호 검사"],
          ["큐", "FIFO 선입선출", "작업 대기열, BFS"],
          ["트리", "계층 구조", "파일 시스템, 탐색"],
          ["해시", "키→주소 변환", "빠른 검색"],
          ["그래프", "정점과 간선", "네트워크, 경로"],
        ],
      },
      {
        caption: "정렬 복잡도",
        head: ["정렬", "평균", "최악"],
        rows: [
          ["버블", "O(n²)", "O(n²)"],
          ["선택", "O(n²)", "O(n²)"],
          ["삽입", "O(n²)", "O(n²)"],
          ["퀵", "O(n log n)", "O(n²)"],
          ["병합", "O(n log n)", "O(n log n)"],
          ["힙", "O(n log n)", "O(n log n)"],
        ],
      },
      {
        caption: "트리 순회",
        head: ["순회", "순서"],
        rows: [
          ["전위 Preorder", "루트 → 왼쪽 → 오른쪽"],
          ["중위 Inorder", "왼쪽 → 루트 → 오른쪽"],
          ["후위 Postorder", "왼쪽 → 오른쪽 → 루트"],
        ],
      },
    ],
    notes: [
      "이진 탐색은 정렬된 데이터에서 O(log n)",
      "DFS는 스택·재귀, BFS는 큐 사용",
      "해시 충돌 해결: 체이닝, 개방 주소법",
    ],
  },

  {
    id: "c-patterns",
    title: "C 코드 패턴",
    group: "실기 코딩",
    tables: [
      {
        caption: "파일 입출력 함수",
        head: ["함수", "용도"],
        rows: [
          ["fopen(파일, 모드)", "파일 열기 (r 읽기, w 쓰기, a 추가)"],
          ["fprintf(fp, ...)", "파일에 서식 출력"],
          ["fscanf(fp, ...)", "파일에서 서식 입력"],
          ["fgets(buf, 크기, fp)", "한 줄 읽기"],
          ["fclose(fp)", "파일 닫기"],
        ],
      },
    ],
    codes: [
      {
        caption: "재귀: 팩토리얼과 피보나치",
        lang: "C",
        code: "int fact(int n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n}\nint fibo(int n) {\n  if (n <= 2) return 1;\n  return fibo(n - 1) + fibo(n - 2);\n}",
      },
      {
        caption: "버블 정렬",
        lang: "C",
        code: "for (i = 0; i < n - 1; i++)\n  for (j = 0; j < n - 1 - i; j++)\n    if (a[j] > a[j + 1]) {\n      tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;\n    }",
      },
      {
        caption: "구조체와 포인터",
        lang: "C",
        code: "struct Student { char name[20]; int score; };\nstruct Student s = {\"kim\", 90};\nstruct Student *p = &s;\nprintf(\"%s %d\", p->name, p->score);  // 화살표 연산자",
      },
      {
        caption: "동적 메모리",
        lang: "C",
        code: "int *p = (int *)malloc(sizeof(int) * 5);\nif (p == NULL) return 1;\np[0] = 10;\nfree(p);  // 사용 후 반드시 해제",
      },
    ],
    notes: [
      "재귀는 종료 조건이 없으면 스택 오버플로",
      "구조체 포인터는 ->, 구조체 변수는 . 으로 멤버 접근",
      "malloc으로 받은 메모리는 free로 해제, 안 하면 메모리 누수",
      "버블 정렬은 인접 원소 비교·교환, 한 회전마다 가장 큰 값이 뒤로 감",
    ],
  },
  {
    id: "java-patterns",
    title: "Java 코드 패턴",
    group: "실기 코딩",
    tables: [
      {
        caption: "컬렉션 비교",
        head: ["컬렉션", "구조", "특징"],
        rows: [
          ["ArrayList", "동적 배열", "순서 유지, 인덱스 접근 빠름"],
          ["LinkedList", "연결 리스트", "삽입·삭제 빠름"],
          ["HashSet", "해시", "중복 불가, 순서 없음"],
          ["HashMap", "키-값 쌍", "키로 빠른 조회, 키 중복 불가"],
        ],
      },
    ],
    codes: [
      {
        caption: "추상 클래스와 인터페이스",
        lang: "Java",
        code: "abstract class Shape { abstract double area(); }\ninterface Drawable { void draw(); }\nclass Circle extends Shape implements Drawable {\n  double area() { return 3.14; }\n  public void draw() { System.out.println(\"circle\"); }\n}",
      },
      {
        caption: "예외 처리",
        lang: "Java",
        code: "try {\n  int r = 10 / 0;\n} catch (ArithmeticException e) {\n  System.out.println(\"0으로 나눔\");\n} finally {\n  System.out.println(\"항상 실행\");\n}",
      },
      {
        caption: "컬렉션 사용",
        lang: "Java",
        code: "ArrayList<String> list = new ArrayList<>();\nlist.add(\"a\"); list.get(0); list.size();\nHashMap<String, Integer> map = new HashMap<>();\nmap.put(\"kim\", 90); map.get(\"kim\");",
      },
      {
        caption: "스레드 기초",
        lang: "Java",
        code: "class Task extends Thread {\n  public void run() { System.out.println(\"run\"); }\n}\nTask t = new Task();\nt.start();  // run()이 새 스레드에서 실행",
      },
    ],
    notes: [
      "추상 클래스는 extends 하나, 인터페이스는 implements 여러 개 가능",
      "finally는 return이 있어도 먼저 실행",
      "스레드는 start()로 시작, run() 직접 호출은 일반 메서드 호출",
      "ArrayList 인덱스는 0부터, size()가 원소 수",
    ],
  },
  {
    id: "python-patterns",
    title: "Python 코드 패턴",
    group: "실기 코딩",
    tables: [
      {
        caption: "문자열 메서드",
        head: ["메서드", "동작", "예시"],
        rows: [
          ["upper() / lower()", "대문자·소문자 변환", "\"hi\".upper() → \"HI\""],
          ["strip()", "양쪽 공백 제거", "\" hi \".strip() → \"hi\""],
          ["split(구분자)", "나누어 리스트로", "\"a,b\".split(\",\") → [\"a\",\"b\"]"],
          ["join(리스트)", "구분자로 합치기", "\"-\".join([\"a\",\"b\"]) → \"a-b\""],
          ["replace(a, b)", "문자열 교체", "\"aaa\".replace(\"a\",\"b\") → \"bbb\""],
          ["find(s)", "위치 찾기, 없으면 -1", "\"hello\".find(\"l\") → 2"],
          ["count(s)", "개수 세기", "\"aaa\".count(\"a\") → 3"],
        ],
      },
      {
        caption: "집합 연산",
        head: ["연산", "기호", "의미"],
        rows: [
          ["합집합", "a | b", "둘 중 하나에 있는 원소"],
          ["교집합", "a & b", "둘 다 있는 원소"],
          ["차집합", "a - b", "a에만 있는 원소"],
          ["대칭차", "a ^ b", "한쪽에만 있는 원소"],
        ],
      },
    ],
    codes: [
      {
        caption: "딕셔너리 활용",
        lang: "Python",
        code: "d = {\"kim\": 90, \"lee\": 80}\nd[\"park\"] = 70\nd.get(\"kim\", 0)      # 없으면 0\nfor k, v in d.items():\n    print(k, v)",
      },
      {
        caption: "파일 입출력",
        lang: "Python",
        code: "with open(\"data.txt\", \"w\") as f:\n    f.write(\"hello\\n\")\nwith open(\"data.txt\") as f:\n    lines = f.readlines()",
      },
      {
        caption: "클래스와 상속",
        lang: "Python",
        code: "class Animal:\n    def __init__(self, name):\n        self.name = name\n    def speak(self):\n        return \"...\"\nclass Dog(Animal):\n    def speak(self):\n        return \"멍멍\"",
      },
    ],
    notes: [
      "with 문을 쓰면 파일이 자동으로 닫힘",
      "딕셔너리 키는 중복 불가, 나중 값이 덮어씀",
      "__init__은 생성자, self는 객체 자신",
      "집합은 중복 자동 제거, 순서 없음",
    ],
  },
  {
    id: "sql-functions",
    title: "SQL 함수표",
    group: "실기 코딩",
    tables: [
      {
        caption: "문자열 함수",
        head: ["함수", "동작"],
        rows: [
          ["UPPER / LOWER", "대문자·소문자 변환"],
          ["LENGTH(s)", "문자열 길이"],
          ["SUBSTR(s, 시작, 길이)", "부분 문자열"],
          ["CONCAT(a, b)", "문자열 연결"],
          ["TRIM(s)", "양쪽 공백 제거"],
          ["REPLACE(s, a, b)", "문자열 교체"],
        ],
      },
      {
        caption: "숫자·날짜 함수",
        head: ["함수", "동작"],
        rows: [
          ["ROUND(n, 자리)", "반올림"],
          ["TRUNC(n, 자리)", "버림"],
          ["MOD(a, b)", "나머지"],
          ["ABS(n)", "절댓값"],
          ["SYSDATE / NOW()", "현재 날짜·시간"],
          ["ADD_MONTHS(날짜, n)", "개월 더하기 (Oracle)"],
        ],
      },
      {
        caption: "윈도우 함수",
        head: ["함수", "동작"],
        rows: [
          ["ROW_NUMBER()", "행 번호 부여"],
          ["RANK()", "순위, 동순위 다음 건너뜀"],
          ["DENSE_RANK()", "순위, 동순위 다음 안 건너뜀"],
          ["OVER (PARTITION BY ...)", "그룹별 윈도우 지정"],
        ],
      },
    ],
    codes: [
      {
        caption: "서브쿼리와 CASE WHEN",
        lang: "SQL",
        code: "SELECT name,\n  CASE WHEN score >= 90 THEN 'A'\n       WHEN score >= 80 THEN 'B'\n       ELSE 'C' END AS grade\nFROM student\nWHERE score > (SELECT AVG(score) FROM student);",
      },
    ],
    notes: [
      "스칼라 서브쿼리는 값 하나, IN 서브쿼리는 여러 값",
      "NVL(값, 대체값)은 NULL이면 대체값 (Oracle), COALESCE는 표준",
      "RANK는 1,2,2,4 / DENSE_RANK는 1,2,2,3",
      "CASE WHEN은 조건 순서대로 평가, 처음 참인 것 선택",
    ],
  },
  {
    id: "requirements-uml",
    title: "요구사항·UML",
    group: "실기 이론",
    tables: [
      {
        caption: "UML 다이어그램 종류",
        head: ["구분", "다이어그램", "설명"],
        rows: [
          ["구조", "클래스", "클래스·속성·메서드·관계"],
          ["구조", "객체", "특정 시점 객체 상태"],
          ["구조", "컴포넌트", "구성 요소와 의존"],
          ["구조", "배치", "하드웨어 노드 배치"],
          ["행위", "유스케이스", "사용자와 시스템 상호작용"],
          ["행위", "시퀀스", "시간 순서 메시지 흐름"],
          ["행위", "활동", "업무 흐름·분기"],
          ["행위", "상태", "객체 상태 전이"],
        ],
      },
      {
        caption: "요구사항 분류",
        head: ["구분", "설명", "예시"],
        rows: [
          ["기능 요구사항", "시스템이 해야 할 일", "로그인, 조회, 결제"],
          ["비기능 요구사항", "품질·제약 조건", "응답 2초 이내, 보안, 가용성"],
        ],
      },
    ],
    notes: [
      "유스케이스 관계: 포함(include)은 필수, 확장(extend)은 선택",
      "요구사항 명세 기법: 정형 명세(수학 기호), 비정형 명세(자연어)",
      "요구사항 검증: 타당성, 일관성, 완전성, 현실성 검토",
      "시퀀스 다이어그램은 생명선과 활성화 막대로 시간 흐름 표현",
    ],
  },
  {
    id: "interface-middleware",
    title: "인터페이스·미들웨어",
    group: "실기 이론",
    tables: [
      {
        caption: "EAI 구축 유형",
        head: ["유형", "특징"],
        rows: [
          ["포인트 투 포인트", "시스템끼리 직접 연결, 단순하지만 확장 어려움"],
          ["허브 앤 스포크", "중앙 허브 경유, 허브 장애 시 전체 영향"],
          ["메시지 버스", "버스에 어댑터 연결, 확장성 좋음"],
          ["하이브리드", "허브와 메시지 버스 결합"],
        ],
      },
      {
        caption: "미들웨어 종류",
        head: ["종류", "역할"],
        rows: [
          ["DB 미들웨어", "데이터베이스 연결"],
          ["RPC", "원격 프로시저 호출"],
          ["MOM", "메시지 큐 기반 비동기 통신"],
          ["TP 모니터", "트랜잭션 처리·감시"],
          ["ORB", "객체 간 통신 (CORBA)"],
          ["WAS", "웹 애플리케이션 실행 환경"],
        ],
      },
    ],
    notes: [
      "ESB는 서비스 중심으로 표준 인터페이스를 제공하는 통합 버스",
      "JSON은 가볍고 읽기 쉬움, XML은 태그로 구조 표현",
      "REST는 자원 중심, HTTP 메서드로 행위 표현 (GET 조회, POST 생성, PUT 수정, DELETE 삭제)",
      "인터페이스 보안: IPSec, SSL/TLS, S-HTTP",
    ],
  },
  {
    id: "db-design",
    title: "데이터베이스 설계",
    group: "실기 이론",
    tables: [
      {
        caption: "설계 단계",
        head: ["단계", "산출물"],
        rows: [
          ["요구 조건 분석", "요구 명세서"],
          ["개념적 설계", "ERD, 개념 스키마"],
          ["논리적 설계", "테이블 스키마, 정규화"],
          ["물리적 설계", "인덱스, 저장 구조, 접근 경로"],
          ["구현", "DDL로 실제 생성"],
        ],
      },
      {
        caption: "인덱스와 뷰",
        head: ["구분", "특징"],
        rows: [
          ["인덱스", "검색 속도 향상, 삽입·삭제 시 유지 비용"],
          ["뷰", "가상 테이블, 보안·편의성, 실제 데이터 없음"],
          ["클러스터드 인덱스", "데이터 자체가 정렬 저장"],
          ["논클러스터드 인덱스", "별도 인덱스 구조에서 위치 참조"],
        ],
      },
    ],
    notes: [
      "ERD 구성: 개체(사각형), 관계(마름모), 속성(타원)",
      "카디널리티 1:1, 1:N, N:M은 교차 테이블로 해소",
      "뷰는 원본 변경 시 자동 반영, 뷰에 대한 삽입·삭제는 제한적",
      "반정규화는 조회 성능을 위해 중복 허용, 무결성 관리 부담 증가",
    ],
  },
  {
    id: "os-memory",
    title: "운영체제 메모리·디스크",
    group: "실기 이론",
    tables: [
      {
        caption: "메모리 관리 기법",
        head: ["기법", "방식"],
        rows: [
          ["페이징", "고정 크기 페이지로 분할, 내부 단편화"],
          ["세그먼테이션", "논리 단위 가변 분할, 외부 단편화"],
          ["가상 메모리", "보조기억장치 일부를 주기억장치처럼 사용"],
          ["요구 페이징", "필요한 페이지만 적재, 페이지 부재 시 교체"],
        ],
      },
      {
        caption: "디스크 스케줄링",
        head: ["기법", "방식"],
        rows: [
          ["FCFS", "요청 순서대로"],
          ["SSTF", "현재 위치에서 가장 가까운 요청 먼저"],
          ["SCAN", "한 방향으로 이동하며 처리, 끝에서 방향 전환"],
          ["C-SCAN", "한 방향만 처리, 끝에서 처음으로 점프"],
          ["LOOK", "요청 있는 곳까지만 이동 후 방향 전환"],
        ],
      },
    ],
    notes: [
      "스래싱: 페이지 부재가 잦아 CPU 이용률이 급락하는 현상",
      "워킹 세트: 일정 시간 자주 참조하는 페이지 집합",
      "내부 단편화는 할당 공간 안 낭비, 외부 단편화는 공간 사이 낭비",
      "SSTF는 기아 상태 발생 가능",
    ],
  },
  {
    id: "newtech",
    title: "신기술 용어",
    group: "실기 이론",
    tables: [
      {
        caption: "클라우드 서비스 모델",
        head: ["모델", "제공 범위"],
        rows: [
          ["IaaS", "인프라 (서버, 스토리지, 네트워크)"],
          ["PaaS", "플랫폼 (개발·실행 환경)"],
          ["SaaS", "소프트웨어 완성품"],
        ],
      },
      {
        caption: "빅데이터·AI 단골 용어",
        head: ["용어", "의미"],
        rows: [
          ["하둡 Hadoop", "분산 저장·처리 프레임워크"],
          ["맵리듀스", "분산 병렬 처리 모델"],
          ["데이터 마이닝", "대량 데이터에서 패턴 발견"],
          ["머신러닝", "데이터로 학습해 예측·분류"],
          ["딥러닝", "신경망 기반 심층 학습"],
          ["자연어 처리 NLP", "사람 언어 이해·생성"],
          ["블록체인", "분산 원장, 위변조 어려움"],
          ["IoT", "사물인터넷, 기기 간 연결"],
          ["엣지 컴퓨팅", "데이터 발생 지점 근처에서 처리"],
          ["디지털 트윈", "현실 대상의 가상 복제 모델"],
        ],
      },
    ],
    notes: [
      "빅데이터 3V: Volume(양), Velocity(속도), Variety(다양성)",
      "지도 학습은 정답 있는 데이터, 비지도 학습은 정답 없이 패턴 탐색",
      "클라우드 배포: 퍼블릭, 프라이빗, 하이브리드",
    ],
  },
  {
    id: "sql-patterns",
    title: "SQL 실전 패턴",
    group: "실기 코딩",
    tables: [
      {
        caption: "자주 나오는 조회 패턴",
        head: ["패턴", "핵심", "주의점"],
        rows: [
          ["EXISTS", "서브쿼리 행 존재 여부로 필터", "직원이 있는 부서만 조회"],
          ["COUNT(DISTINCT 열)", "중복 제거 후 개수", "NULL은 세지 않음"],
          ["LIKE '%민_'", "%는 0자 이상, _는 정확히 1자", "끝자리 패턴 판별"],
          ["상관 서브쿼리", "바깥 행마다 서브쿼리 재실행", "소속 부서 평균과 비교"],
          ["셀프 조인", "같은 테이블을 별칭으로 두 번 사용", "직원과 상사 연결"],
        ],
      },
    ],
    codes: [
      {
        caption: "직원과 상사 이름 함께 조회 (셀프 조인)",
        lang: "SQL",
        code: "SELECT e.name, m.name\nFROM emp e JOIN emp m ON e.mgr = m.id;",
      },
      {
        caption: "부서 평균보다 급여가 높은 직원 (상관 서브쿼리)",
        lang: "SQL",
        code: "SELECT name FROM emp e\nWHERE salary > (SELECT AVG(salary)\n                FROM emp WHERE dept = e.dept);",
      },
    ],
    notes: [
      "COUNT(*)는 NULL 행도 세지만 COUNT(열)은 NULL을 제외한다",
      "EXISTS는 행이 하나라도 있으면 참, 값 자체는 보지 않는다",
    ],
  },
  {
    id: "access-control",
    title: "접근 통제와 보안 공격 구분",
    group: "실기 이론",
    tables: [
      {
        caption: "접근 통제 방식",
        head: ["방식", "기준", "특징"],
        rows: [
          ["DAC 임의적", "소유자", "소유자가 권한을 자유롭게 부여"],
          ["MAC 강제적", "보안 등급", "등급 비교로 시스템이 강제"],
          ["RBAC 역할 기반", "역할", "직무 역할에 권한 부여"],
          ["ABAC 속성 기반", "속성", "사용자·자원·환경 속성 조합"],
        ],
      },
      {
        caption: "헷갈리는 공격 구분",
        head: ["공격", "수법"],
        rows: [
          ["피싱", "메일·메시지 링크로 가짜 사이트 유도"],
          ["스미싱", "문자 메시지로 악성 링크 전송"],
          ["파밍", "DNS 변조로 정상 주소 입력해도 가짜 사이트 접속"],
          ["스피어 피싱", "특정 대상을 노린 맞춤형 피싱"],
          ["랜섬웨어", "파일 암호화 후 복호화 대가 요구"],
        ],
      },
    ],
    notes: [
      "PKI 인증서는 인증기관(CA)이 발급하고, 등록기관(RA)은 신원 확인 대행",
      "IPv6는 브로드캐스트 없이 멀티캐스트·애니캐스트 사용",
    ],
  },
  {
    id: "sql-null-traps",
    title: "SQL NULL과 조건 함정",
    group: "실기 코딩",
    tables: [
      {
        caption: "NULL이 섞일 때의 결과",
        head: ["표현", "결과", "주의점"],
        rows: [
          ["열 = NULL", "항상 알 수 없음", "IS NULL을 써야 함"],
          ["COUNT(열)", "NULL 제외하고 셈", "COUNT(*)는 행 전체를 셈"],
          ["NOT IN (NULL 포함 목록)", "결과가 비어 버림", "NOT EXISTS로 교체"],
          ["COALESCE(열, 0)", "NULL을 0으로 바꿔 계산", "합계·평균 전에 처리"],
          ["LEFT JOIN + COUNT(상대 열)", "짝 없는 행은 0", "COUNT(*)면 1로 잘못 셈"],
        ],
      },
      {
        caption: "조건 연산자 우선순위",
        head: ["순서", "연산자"],
        rows: [
          ["1", "비교 연산자 (=, >, <)"],
          ["2", "NOT"],
          ["3", "AND"],
          ["4", "OR"],
        ],
      },
    ],
    codes: [
      {
        caption: "NULL이 있어도 안전한 제외 조회 (NOT EXISTS)",
        lang: "SQL",
        code: "SELECT dname FROM dept d\nWHERE NOT EXISTS (SELECT 1 FROM emp e\n                  WHERE e.dept_id = d.id);",
      },
      {
        caption: "조건 개수 세기 (CASE WHEN)",
        lang: "SQL",
        code: "SELECT SUM(CASE WHEN salary >= 400\n                THEN 1 ELSE 0 END)\nFROM emp;",
      },
    ],
    notes: [
      "AND가 OR보다 먼저 결합하므로, 의도가 다르면 괄호를 꼭 친다",
      "SELECT 실행 순서: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY",
    ],
  },
  {
    id: "window-functions",
    title: "SQL 윈도우 함수와 순위",
    group: "실기 코딩",
    tables: [
      {
        caption: "순위 함수 비교 (점수 90, 90, 80인 경우)",
        head: ["함수", "결과", "특징"],
        rows: [
          ["ROW_NUMBER()", "1, 2, 3", "동점이어도 서로 다른 번호"],
          ["RANK()", "1, 1, 3", "동점 같은 순위, 다음 순위 건너뜀"],
          ["DENSE_RANK()", "1, 1, 2", "동점 같은 순위, 건너뛰지 않음"],
        ],
      },
      {
        caption: "자주 쓰는 윈도우 함수",
        head: ["함수", "용도"],
        rows: [
          ["SUM(열) OVER (ORDER BY 열)", "누적 합계"],
          ["LAG(열) / LEAD(열)", "이전 행 / 다음 행의 값"],
          ["NTILE(n)", "전체를 n개 그룹으로 나눔"],
        ],
      },
    ],
    codes: [
      {
        caption: "부서별 급여 순위",
        lang: "SQL",
        code: "SELECT name, dept, salary,\n       RANK() OVER (PARTITION BY dept\n                    ORDER BY salary DESC) AS rnk\nFROM emp;",
      },
    ],
    notes: [
      "PARTITION BY는 그룹 나누기, ORDER BY는 그룹 안 정렬 기준",
      "윈도우 함수는 행을 합치지 않으므로 GROUP BY와 결과가 다름",
      "순위 결과로 거르려면 서브쿼리로 감싸서 바깥에서 조건을 건다",
    ],
  },
  {
    id: "http-methods",
    title: "HTTP 메서드·상태 코드와 인증",
    group: "실기 이론",
    tables: [
      {
        caption: "메서드와 멱등성",
        head: ["메서드", "용도", "멱등성"],
        rows: [
          ["GET", "조회", "멱등, 안전"],
          ["POST", "생성·처리 요청", "비멱등"],
          ["PUT", "자원 전체 교체", "멱등"],
          ["PATCH", "자원 일부 수정", "보장 없음"],
          ["DELETE", "삭제", "멱등"],
        ],
      },
      {
        caption: "자주 나오는 상태 코드",
        head: ["코드", "의미"],
        rows: [
          ["200", "성공"],
          ["201", "자원 생성됨"],
          ["400", "잘못된 요청"],
          ["401", "인증 필요"],
          ["403", "권한 없음"],
          ["404", "자원 없음"],
          ["500", "서버 내부 오류"],
        ],
      },
    ],
    notes: [
      "다중 인증(MFA)은 지식·소유·생체 중 서로 다른 종류를 조합해야 한다",
      "가명처리는 추가 정보 결합 시 복원 가능해 여전히 개인정보, 익명처리는 복원 불가능",
      "401은 누구인지 모르는 상태, 403은 알지만 권한이 없는 상태",
    ],
  },
  {
    id: "memory-allocation",
    title: "메모리 할당 기법과 단편화",
    group: "실기 이론",
    tables: [
      {
        caption: "할당 기법 비교 (블록 100, 500, 200, 300, 600에 212 할당 시)",
        head: ["기법", "선택 기준", "선택 블록"],
        rows: [
          ["최초 적합", "들어가는 첫 블록", "500"],
          ["최적 적합", "남는 공간이 가장 적은 블록", "300"],
          ["최악 적합", "가장 큰 블록", "600"],
        ],
      },
      {
        caption: "단편화 구분",
        head: ["종류", "의미", "주로 생기는 방식"],
        rows: [
          ["내부 단편화", "할당된 블록 안의 남는 공간", "고정 분할"],
          ["외부 단편화", "빈 공간이 조각나 못 쓰는 상태", "가변 분할"],
        ],
      },
    ],
    notes: [
      "외부 단편화는 빈 공간을 한곳으로 모으는 압축으로 해소한다",
      "문맥 교환 중에는 사용자 프로그램이 실행되지 않아 순수 오버헤드다",
      "클록 알고리즘은 참조 비트가 1인 페이지에 한 번 더 기회를 준다",
    ],
  },
  {
    id: "concurrency-control",
    title: "동시성 제어와 잠금",
    group: "실기 이론",
    tables: [
      {
        caption: "잠금 종류와 호환성",
        head: ["잠금", "허용 작업", "다른 잠금과 공존"],
        rows: [
          ["공유 잠금(S)", "읽기", "S와 공존 가능, X와 불가"],
          ["배타 잠금(X)", "읽기·쓰기", "어떤 잠금과도 공존 불가"],
        ],
      },
      {
        caption: "동시성 제어 방식 비교",
        head: ["방식", "충돌 처리", "적합한 상황"],
        rows: [
          ["비관적 제어", "먼저 잠가서 접근 차단", "충돌이 잦을 때"],
          ["낙관적 제어", "저장 시 버전 검사", "충돌이 드물 때"],
          ["2단계 로킹", "획득 단계와 해제 단계 분리", "직렬 가능성 보장"],
        ],
      },
    ],
    notes: [
      "낙관적 제어는 버전이 바뀌었으면 수정을 거부하고 다시 읽게 한다",
      "잠금 단위가 클수록 관리 부담은 줄지만 동시성은 떨어진다",
      "교착 상태는 잠금 순서 통일, 타임아웃 등으로 예방·해소한다",
    ],
  },
  {
    id: "deployment-strategies",
    title: "배포 전략과 테스트 종류",
    group: "실기 이론",
    tables: [
      {
        caption: "배포 전략 비교",
        head: ["전략", "전환 방식", "특징"],
        rows: [
          ["블루-그린", "환경 전체를 한 번에 전환", "되돌리기 빠름, 환경 두 배 필요"],
          ["카나리", "소수 사용자부터 점진 공개", "실사용 검증 가능"],
          ["롤링", "서버를 하나씩 교체", "추가 환경 적음, 전환 시간 김"],
          ["피처 플래그", "설정으로 기능 on/off", "배포와 공개를 분리"],
        ],
      },
      {
        caption: "헷갈리는 테스트 구분",
        head: ["테스트", "확인하는 것"],
        rows: [
          ["스모크", "새 빌드의 핵심 기능이 최소한 동작하는지"],
          ["스트레스", "한계를 넘는 부하에서 실패와 회복 양상"],
          ["부하", "예상 범위 부하에서 성능 유지 여부"],
          ["A/B", "두 버전을 나눠 보여 주고 지표 비교"],
          ["탐색적", "경험 기반으로 설계와 실행을 동시에 진행"],
        ],
      },
    ],
    notes: [
      "커버링 인덱스는 조회에 필요한 컬럼이 모두 인덱스에 있어 테이블을 읽지 않는다",
      "LEFT JOIN에서 COUNT(컬럼)은 NULL을 세지 않지만 COUNT(*)는 행 자체를 센다",
      "의존성 주입은 의존 객체를 외부에서 전달받아 결합도를 낮추고 테스트를 쉽게 한다",
    ],
  },
  {
    id: "isolation-scheduling",
    title: "격리 수준과 스케줄링 비교",
    group: "실기 이론",
    tables: [
      {
        caption: "트랜잭션 격리 수준과 허용되는 이상 현상",
        head: ["격리 수준", "더티 리드", "반복 불가능 읽기", "팬텀 리드"],
        rows: [
          ["READ UNCOMMITTED", "발생", "발생", "발생"],
          ["READ COMMITTED", "방지", "발생", "발생"],
          ["REPEATABLE READ", "방지", "방지", "발생 가능"],
          ["SERIALIZABLE", "방지", "방지", "방지"],
        ],
      },
      {
        caption: "CPU 스케줄링 기법",
        head: ["기법", "선점 여부", "특징"],
        rows: [
          ["FCFS", "비선점", "도착 순서대로, 긴 작업 뒤 짧은 작업이 오래 대기"],
          ["SJF", "비선점", "평균 대기 시간 최소, 기아 현상 가능"],
          ["SRT", "선점", "남은 시간이 가장 짧은 프로세스로 교체"],
          ["라운드 로빈", "선점", "시간 할당량을 나눠 응답 시간 균형"],
          ["HRN", "비선점", "대기 시간을 반영해 기아 완화"],
        ],
      },
      {
        caption: "웹 취약점과 방어",
        head: ["취약점", "공격 방식", "핵심 방어"],
        rows: [
          ["SQL 인젝션", "입력값으로 쿼리 구조 조작", "파라미터 바인딩"],
          ["XSS", "브라우저에서 악성 스크립트 실행", "출력 인코딩"],
          ["CSRF", "인증 상태를 악용한 위조 요청", "요청 토큰 검증"],
        ],
      },
    ],
    notes: [
      "COUNT(컬럼)은 NULL을 세지 않지만 COUNT(*)는 행 전체를 세고, SUM은 NULL을 무시한다",
      "HAVING은 그룹 집계 결과에, WHERE는 그룹 나누기 전 행에 조건을 건다",
      "자바에서 ==는 참조 비교, equals는 내용 비교라 문자열 비교는 equals를 쓴다",
    ],
  },
  {
    id: "subnet-dns",
    title: "서브넷 계산과 DNS 레코드",
    group: "실기 이론",
    tables: [
      {
        caption: "CIDR 접두사와 할당 가능한 호스트 수",
        head: ["접두사", "호스트 비트", "전체 주소", "할당 가능"],
        rows: [
          ["/24", "8개", "256개", "254개"],
          ["/25", "7개", "128개", "126개"],
          ["/26", "6개", "64개", "62개"],
          ["/27", "5개", "32개", "30개"],
          ["/28", "4개", "16개", "14개"],
          ["/30", "2개", "4개", "2개"],
        ],
      },
      {
        caption: "DNS 레코드 종류",
        head: ["레코드", "연결 대상", "용도"],
        rows: [
          ["A", "IPv4 주소", "도메인을 IPv4 주소로 연결"],
          ["AAAA", "IPv6 주소", "도메인을 IPv6 주소로 연결"],
          ["CNAME", "다른 도메인 이름", "별칭으로 연결"],
          ["MX", "메일 서버", "메일을 받을 서버 지정"],
          ["NS", "네임 서버", "도메인을 담당하는 DNS 서버 지정"],
          ["TXT", "텍스트 정보", "발신 인증, 소유 확인 등"],
          ["PTR", "도메인 이름", "IP 주소에서 도메인을 찾는 역방향 조회"],
        ],
      },
    ],
    notes: [
      "할당 가능한 주소 수는 2의 호스트 비트 제곱에서 네트워크 주소와 브로드캐스트 주소를 뺀 값이다",
      "서브넷 마스크는 네트워크 비트가 1, 호스트 비트가 0이다: /26이면 255.255.255.192",
      "MX 레코드는 우선순위 값이 작을수록 먼저 시도되는 메일 서버이다",
      "CNAME은 다른 레코드와 같은 이름으로 함께 둘 수 없는 경우가 많아 루트 도메인에는 보통 쓰지 않는다",
    ],
  },
  {
    id: "sync-rank",
    title: "동기화 기법과 순위 함수 비교",
    group: "실기 이론",
    tables: [
      {
        caption: "뮤텍스와 세마포어",
        head: ["구분", "뮤텍스", "세마포어"],
        rows: [
          ["동시 접근", "한 번에 하나", "카운터 값만큼 허용"],
          ["소유권", "잠근 스레드만 해제", "소유권 없음"],
          ["주 용도", "임계 구역 보호", "자원 개수 조절"],
        ],
      },
      {
        caption: "순위 윈도우 함수 (90, 90, 80점 기준)",
        head: ["함수", "90점 두 행", "80점 행"],
        rows: [
          ["RANK", "1, 1", "3"],
          ["DENSE_RANK", "1, 1", "2"],
          ["ROW_NUMBER", "1, 2", "3"],
        ],
      },
      {
        caption: "해시 충돌 해결",
        head: ["방식", "저장 위치", "특징"],
        rows: [
          ["체이닝", "버킷 뒤 연결 리스트", "항목이 많아도 저장 가능"],
          ["개방 주소법", "테이블 안 빈 칸", "차 오르면 탐색이 길어짐"],
        ],
      },
    ],
    notes: [
      "교착 상태 네 조건: 상호 배제, 점유와 대기, 비선점, 순환 대기. 하나라도 깨면 예방할 수 있다",
      "COALESCE는 NULL이 아닌 첫 값을 반환하고, COUNT(DISTINCT 열)은 중복과 NULL을 모두 제외한다",
      "UNION은 중복을 제거하고 UNION ALL은 중복을 그대로 남긴다",
      "자바에서 재정의된 메서드는 선언 타입이 아니라 실제 객체 타입 기준으로 실행된다",
    ],
  },
{
    id: "pointer-memory-conversion",
    title: "포인터·메모리와 형변환 함정",
    group: "실기 코딩",
    tables: [
      {
        caption: "C 동적 메모리 함수",
        head: ["함수", "초기화", "특징"],
        rows: [
          ["malloc", "안 함", "확보만 하고 값은 쓰레기값"],
          ["calloc", "0으로 초기화", "개수와 크기를 따로 받음"],
          ["realloc", "기존 값 보존", "늘어난 부분은 초기화 안 됨"],
          ["free", "해당 없음", "확보한 메모리를 반납"],
        ],
      },
      {
        caption: "파이썬 거짓으로 취급되는 값",
        head: ["값", "bool 결과", "이유"],
        rows: [
          ["0, 0.0", "False", "숫자 0"],
          ["\"\" (빈 문자열)", "False", "비어 있음"],
          ["[], {}, ()", "False", "비어 있는 컬렉션"],
          ["\"False\", \"0\"", "True", "비어 있지 않은 문자열"],
          ["None", "False", "값이 없음"],
        ],
      },
      {
        caption: "자바 오버로딩 선택 순서",
        head: ["순위", "변환", "예시"],
        rows: [
          ["1", "정확히 일치", "Integer 인자에 Integer 버전"],
          ["2", "기본형 확장", "int 인자에 long 버전"],
          ["3", "박싱", "int 인자에 Integer 버전"],
        ],
      },
    ],
    notes: [
      "함수 안에서 포인터의 방향 자체를 바꾸려면 포인터의 주소를 넘겨 이중 포인터로 받아야 한다",
      "객체 배열의 칸에는 참조가 들어가므로, 다른 변수로 같은 객체를 가리켜 필드를 바꾸면 배열에서도 바뀐 값이 보인다",
      "static 변수는 클래스 전체가 하나를 공유하고 한 번만 초기화되며, 생성자에서 ++count로 번호를 매기는 패턴이 단골이다",
      "ALTER TABLE로 기본값과 함께 열을 추가하면 기존 행과 이후 삽입 행 모두 기본값이 채워지고, INSERT INTO ... SELECT는 조회 결과를 그대로 삽입한다",
    ],
  },
  {
    id: "window-salt-pert",
    title: "슬라이딩 윈도우·솔트·PERT",
    group: "실기 이론",
    tables: [
      {
        caption: "흐름 제어와 혼잡 제어",
        head: ["구분", "기준", "조절 주체"],
        rows: [
          ["흐름 제어", "수신 측 버퍼·처리 속도", "수신 측이 윈도우 크기를 알림"],
          ["혼잡 제어", "네트워크 혼잡 상태", "송신 측이 혼잡 윈도우를 조절"],
          ["정지-대기", "응답 1개당 패킷 1개", "윈도우 크기 1인 특수한 경우"],
        ],
      },
      {
        caption: "비밀번호 저장 방식",
        head: ["방식", "유출 시 위험", "특징"],
        rows: [
          ["평문 저장", "즉시 계정 탈취", "절대 금지"],
          ["해시만 저장", "레인보우 테이블 대조 가능", "같은 비밀번호는 같은 해시"],
          ["솔트 + 해시", "사용자마다 다시 계산해야 함", "같은 비밀번호도 해시가 다름"],
        ],
      },
      {
        caption: "PERT 기대 시간",
        head: ["항목", "의미", "가중치"],
        rows: [
          ["낙관 시간", "가장 빨리 끝날 때", "1"],
          ["최빈 시간", "가장 가능성이 큰 시간", "4"],
          ["비관 시간", "가장 늦게 끝날 때", "1"],
          ["기대 시간", "(낙관 + 4×최빈 + 비관) ÷ 6", "합계 6으로 나눔"],
        ],
      },
    ],
    notes: [
      "슬라이딩 윈도우 크기가 4이면 확인 응답 없이 패킷 4개를 연속으로 보낼 수 있고, 응답이 올 때마다 윈도우가 이동한다",
      "솔트는 비밀이 아니라 해시와 함께 저장하는 사용자별 무작위 값이다",
      "임계 경로는 작업 수가 아니라 총 소요 시간이 가장 긴 경로이며, 이 경로의 작업은 여유 시간이 없다",
      "얕은 복사는 바깥 리스트만 새로 만들고 안쪽 리스트는 공유하므로, 복사본에서 안쪽을 바꾸면 원본에도 반영된다",
    ],
  },
];
