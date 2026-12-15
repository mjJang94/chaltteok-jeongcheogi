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
];
