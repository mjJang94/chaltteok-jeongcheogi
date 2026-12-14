// 실기 코딩 커리큘럼: 언어 > 단원 > 세부 주제
// importance: 필수(거의 매회) / 자주 / 가끔
export type Topic = { name: string; importance: "필수" | "자주" | "가끔" };
export type Chapter = { name: string; topics: Topic[] };
export type Language = { name: string; chapters: Chapter[] };

const t = (name: string, importance: Topic["importance"]): Topic => ({
  name,
  importance,
});

export const CURRICULUM: Language[] = [
  {
    name: "C언어",
    chapters: [
      {
        name: "기초",
        topics: [
          t("자료형", "가끔"),
          t("변수 선언·초기화", "가끔"),
          t("입출력 함수", "가끔"),
          t("헤더파일", "가끔"),
        ],
      },
      {
        name: "연산자",
        topics: [
          t("산술·증감 연산자", "자주"),
          t("비트 연산자", "자주"),
          t("삼항 연산자", "자주"),
          t("연산자 우선순위", "자주"),
        ],
      },
      {
        name: "제어문·반복문",
        topics: [t("반복문", "필수"), t("switch-case", "자주")],
      },
      {
        name: "함수",
        topics: [t("함수의 기초", "가끔"), t("재귀함수", "자주")],
      },
      {
        name: "배열",
        topics: [t("배열", "자주"), t("2차원 배열", "가끔")],
      },
      {
        name: "문자열",
        topics: [
          t("문자열과 널 문자", "자주"),
          t("문자열 함수", "가끔"),
          t("ctype 함수", "가끔"),
        ],
      },
      {
        name: "포인터",
        topics: [
          t("포인터 기초", "필수"),
          t("이중 포인터", "자주"),
          t("포인터 배열", "자주"),
          t("값 전달과 주소 전달", "가끔"),
        ],
      },
      {
        name: "메모리",
        topics: [
          t("동적 메모리", "자주"),
          t("메모리 구조", "가끔"),
          t("정적 변수", "가끔"),
        ],
      },
      {
        name: "구조체",
        topics: [t("구조체", "필수"), t("typedef", "가끔")],
      },
      {
        name: "자료구조",
        topics: [
          t("스택", "가끔"),
          t("큐", "가끔"),
          t("연결 리스트", "가끔"),
          t("이진 트리", "가끔"),
        ],
      },
      {
        name: "알고리즘",
        topics: [t("정렬", "자주"), t("탐색", "가끔")],
      },
    ],
  },
  {
    name: "Java",
    chapters: [
      {
        name: "기초",
        topics: [
          t("자료형", "가끔"),
          t("출력 함수", "필수"),
          t("매개변수 전달", "자주"),
          t("접근제어자", "가끔"),
          t("기본 제공 클래스", "자주"),
        ],
      },
      {
        name: "연산자",
        topics: [
          t("산술·비교 연산자", "자주"),
          t("비트 연산자", "자주"),
          t("연산자 우선순위", "자주"),
        ],
      },
      {
        name: "제어문·반복문",
        topics: [t("반복문", "필수"), t("switch-case", "자주")],
      },
      {
        name: "배열·문자열",
        topics: [
          t("배열", "자주"),
          t("문자열", "자주"),
          t("객체 배열", "자주"),
        ],
      },
      {
        name: "클래스·메서드",
        topics: [
          t("생성자", "자주"),
          t("static", "자주"),
          t("오버로딩", "자주"),
          t("예외 처리", "가끔"),
          t("람다 표현식", "가끔"),
        ],
      },
      {
        name: "객체지향",
        topics: [
          t("상속", "필수"),
          t("인터페이스", "자주"),
          t("추상 클래스", "자주"),
          t("enum(열거형)", "자주"),
          t("제네릭", "가끔"),
        ],
      },
      {
        name: "알고리즘",
        topics: [t("정렬·순위", "가끔")],
      },
    ],
  },
  {
    name: "Python",
    chapters: [
      {
        name: "문자열",
        topics: [t("슬라이싱·인덱싱", "필수"), t("split·포맷팅", "자주")],
      },
      {
        name: "리스트",
        topics: [
          t("리스트 기초", "자주"),
          t("리스트 컴프리헨션", "필수"),
          t("enumerate·슬라이싱", "자주"),
          t("언패킹·다중 할당", "자주"),
        ],
      },
      {
        name: "딕셔너리·집합",
        topics: [t("딕셔너리", "자주"), t("집합(set)", "자주")],
      },
      {
        name: "자료형",
        topics: [
          t("자료형 기초", "자주"),
          t("형변환과 길이", "자주"),
          t("이터러블(iterable)", "가끔"),
        ],
      },
      {
        name: "함수",
        topics: [t("기본 매개변수·lambda", "자주"), t("type 함수", "가끔")],
      },
      {
        name: "클래스",
        topics: [t("클래스 기초", "가끔")],
      },
      {
        name: "연산자",
        topics: [t("비트 시프트·비교", "가끔")],
      },
    ],
  },
  {
    name: "SQL",
    chapters: [
      {
        name: "입문",
        topics: [t("SQL 첫걸음", "필수")],
      },
      {
        name: "SELECT",
        topics: [t("SELECT 기본", "필수")],
      },
      {
        name: "집계함수·집합함수",
        topics: [t("집계함수·GROUP BY", "자주"), t("집합 연산", "자주")],
      },
      {
        name: "DML",
        topics: [t("INSERT·UPDATE·DELETE", "필수")],
      },
      {
        name: "DDL·DCL",
        topics: [t("DDL", "필수"), t("DCL", "가끔")],
      },
      {
        name: "JOIN·서브쿼리",
        topics: [
          t("JOIN", "필수"),
          t("기본 서브쿼리", "자주"),
          t("고급 서브쿼리", "가끔"),
        ],
      },
    ],
  },
];

// 기존 코딩 문제의 세부 주제 배정
export const QUESTION_TOPIC: Record<string, string> = {
  q006: "포인터 기초",
  q306: "산술·증감 연산자",
  q307: "반복문",
  q314: "문자열과 널 문자",
  q501: "재귀함수",
  q507: "2차원 배열",
  q513: "포인터 기초",
  q007: "상속",
  q311: "static",
  q504: "오버로딩",
  q510: "문자열",
  q008: "리스트 컴프리헨션",
  q305: "슬라이싱·인덱싱",
  q310: "리스트 기초",
  q502: "딕셔너리",
  q508: "리스트 컴프리헨션",
  q009: "집계함수·GROUP BY",
  q202: "DDL",
  q207: "집계함수·GROUP BY",
  q211: "DCL",
  q503: "JOIN",
  q509: "SELECT 기본",
  // 배치 4 (2026-12-15)
  q519: "구조체",
  q520: "이중 포인터",
  q521: "포인터 배열",
  q522: "상속",
  q523: "배열",
  q524: "생성자",
  q525: "기본 매개변수·lambda",
  q526: "집합(set)",
  q527: "JOIN",
  q528: "기본 서브쿼리",
  q529: "SELECT 기본",
  q544: "비트 연산자",
  q545: "인터페이스",
  q546: "언패킹·다중 할당",
  q547: "INSERT·UPDATE·DELETE",
  q548: "enum(열거형)",
};
