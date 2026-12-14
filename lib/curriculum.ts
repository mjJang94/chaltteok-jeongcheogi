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
          t("자료형과 변수", "가끔"),
          t("입출력", "가끔"),
          t("연산자", "자주"),
        ],
      },
      {
        name: "제어문·반복문",
        topics: [t("조건문", "자주"), t("반복문", "필수")],
      },
      {
        name: "배열과 문자열",
        topics: [
          t("배열", "자주"),
          t("String과 equals", "자주"),
          t("String 메서드", "자주"),
        ],
      },
      {
        name: "클래스와 객체",
        topics: [
          t("클래스·객체·생성자", "자주"),
          t("static 변수와 메서드", "자주"),
          t("접근 제어자", "가끔"),
        ],
      },
      {
        name: "상속과 다형성",
        topics: [
          t("상속", "필수"),
          t("오버라이딩", "필수"),
          t("오버로딩", "자주"),
          t("추상 클래스·인터페이스", "자주"),
        ],
      },
      {
        name: "예외 처리",
        topics: [t("try-catch-finally", "자주")],
      },
      {
        name: "컬렉션",
        topics: [t("ArrayList", "가끔"), t("HashMap", "가끔")],
      },
    ],
  },
  {
    name: "Python",
    chapters: [
      {
        name: "기초",
        topics: [
          t("변수와 자료형", "가끔"),
          t("입출력", "가끔"),
          t("연산자", "자주"),
        ],
      },
      {
        name: "문자열",
        topics: [t("문자열 슬라이싱", "필수"), t("문자열 메서드", "자주")],
      },
      {
        name: "리스트",
        topics: [
          t("리스트 기초", "자주"),
          t("리스트 컴프리헨션", "필수"),
          t("정렬", "자주"),
        ],
      },
      {
        name: "튜플·딕셔너리·집합",
        topics: [
          t("딕셔너리", "자주"),
          t("튜플", "가끔"),
          t("집합", "가끔"),
        ],
      },
      {
        name: "제어문·반복문",
        topics: [t("조건문", "자주"), t("for·while 반복문", "필수")],
      },
      {
        name: "함수",
        topics: [t("함수와 매개변수", "자주"), t("람다", "가끔")],
      },
      {
        name: "클래스",
        topics: [t("클래스와 상속", "가끔")],
      },
    ],
  },
  {
    name: "SQL",
    chapters: [
      {
        name: "조회",
        topics: [
          t("SELECT·WHERE", "필수"),
          t("정렬과 LIMIT", "자주"),
          t("집계 함수", "필수"),
          t("GROUP BY·HAVING", "필수"),
        ],
      },
      {
        name: "조인",
        topics: [t("JOIN", "필수"), t("서브쿼리", "자주")],
      },
      {
        name: "데이터 조작",
        topics: [t("INSERT·UPDATE·DELETE", "자주")],
      },
      {
        name: "테이블 정의",
        topics: [t("CREATE·ALTER·DROP", "자주"), t("TRUNCATE", "가끔")],
      },
      {
        name: "권한",
        topics: [t("GRANT·REVOKE", "가끔")],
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
  q007: "오버라이딩",
  q311: "static 변수와 메서드",
  q504: "오버로딩",
  q510: "String과 equals",
  q008: "리스트 컴프리헨션",
  q305: "문자열 슬라이싱",
  q310: "정렬",
  q502: "딕셔너리",
  q508: "리스트 컴프리헨션",
  q009: "GROUP BY·HAVING",
  q202: "TRUNCATE",
  q207: "집계 함수",
  q211: "GRANT·REVOKE",
  q503: "JOIN",
  q509: "정렬과 LIMIT",
};
