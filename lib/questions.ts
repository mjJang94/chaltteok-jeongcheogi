export type Question = {
  id: string;
  subjectId: string;
  unit: string;
  kind: "written" | "practical";
  round?: string; // 실기 기출 응용 세트 회차 (예: "2026년 3회")
  difficulty: "쉬움" | "보통" | "어려움";
  frequency: "자주 나와요" | "가끔 나와요" | "드물게 나와요";
  verified: boolean; // 코딩 문제는 실행 검증 완료 여부
  question: string;
  // SQL 문제의 테이블 데이터는 문장 속 나열 대신 표로 보여준다.
  tables?: { name: string; columns: string[]; rows: string[][] }[];
  code?: string;
  options: string[];
  answer: number; // 0-based
  explanation: string;
  // 해설 도식 (선택): 동작 과정·상태 변화를 그림으로 보여줄 때만 사용
  explanationImage?: { src: string; alt: string; caption?: string };
};

import { BATCH2 } from "./questions-batch2";
import { BATCH3 } from "./questions-batch3";
import { BATCH4 } from "./questions-batch4";
import { BATCH5 } from "./questions-batch5";
import { BATCH6 } from "./questions-batch6";
import { BATCH7 } from "./questions-batch7";
import { BATCH8 } from "./questions-batch8";
import { BATCH9 } from "./questions-batch9";
import { BATCH10 } from "./questions-batch10";
import { BATCH11 } from "./questions-batch11";
import { BATCH12 } from "./questions-batch12";
import { BATCH13 } from "./questions-batch13";
import { BATCH14 } from "./questions-batch14";
import { BATCH15 } from "./questions-batch15";
import { BATCH16 } from "./questions-batch16";
import { BATCH17 } from "./questions-batch17";
import { BATCH18 } from "./questions-batch18";
import { BATCH19 } from "./questions-batch19";
import { BATCH20 } from "./questions-batch20";
import { BATCH21 } from "./questions-batch21";
import { BATCH22 } from "./questions-batch22";
import { BATCH23 } from "./questions-batch23";

// 시드 문제. 기출 개념을 응용한 자체 제작 문제이며, 코딩 문제는 실행 검증 완료.
const SEED: Question[] = [
  {
    id: "q001",
    subjectId: "sw-dev",
    unit: "디자인 패턴",
    kind: "written",
    difficulty: "보통",
    frequency: "자주 나와요",
    verified: false,
    question:
      "한 객체의 상태가 바뀌면, 그 객체에 의존하는 다른 객체들에게 자동으로 알림이 가서 갱신되도록 하는 디자인 패턴은?",
    options: ["싱글톤", "옵저버", "어댑터", "팩토리 메서드"],
    answer: 1,
    explanation:
      "옵저버 패턴은 상태가 바뀌는 객체(주제)가 자신을 구독한 객체들의 목록을 들고 있다가, 변경이 생기면 목록의 모두에게 자동으로 통지해 각자 화면이나 값을 갱신하게 하는 구조입니다. 예를 들어 주가 객체가 변하면 차트 화면과 알림 모듈이 따로 조회하지 않아도 함께 갱신되며, 주제는 구독자가 누구인지 구체적으로 몰라도 되므로 결합이 느슨해집니다. 싱글톤은 인스턴스를 하나로 제한하는 패턴, 팩토리 메서드는 객체 생성을 하위 클래스에 맡기는 패턴, 어댑터는 맞지 않는 인터페이스를 변환해 연결하는 패턴이라 자동 통지와는 무관합니다. 함정: '상태 변화 → 의존 객체 자동 갱신'이 보이면 옵저버입니다.",
  },
  {
    id: "q002",
    subjectId: "db",
    unit: "정규화",
    kind: "written",
    difficulty: "보통",
    frequency: "자주 나와요",
    verified: false,
    question:
      "제1정규형인 릴레이션을 제2정규형으로 만들기 위해 제거해야 하는 종속은?",
    options: ["이행 함수 종속", "부분 함수 종속", "다치 종속", "조인 종속"],
    answer: 1,
    explanation:
      "부분 함수 종속은 복합 기본키의 일부에만 종속되는 속성이 있을 때 생깁니다. 예를 들어 수강(학번, 과목코드, 학생이름, 성적)에서 기본키가 (학번, 과목코드)인데 학생이름은 과목과 무관하게 학번만으로 결정되므로 부분 종속입니다. 이를 학생 테이블과 수강 테이블로 분리해 제거하면 제2정규형이 되고, 학생이름을 바꿀 때 여러 행을 고쳐야 하는 갱신 이상도 사라집니다. 이행 함수 종속 제거는 제3정규형, 다치 종속 제거는 제4정규형, 조인 종속 제거는 제5정규형의 조건입니다. 함정: 기본키가 단일 속성이면 부분 종속 자체가 생길 수 없어 자동으로 제2정규형을 만족합니다.",
  },
  {
    id: "q003",
    subjectId: "system-mgmt",
    unit: "네트워크",
    kind: "written",
    difficulty: "보통",
    frequency: "자주 나와요",
    verified: false,
    question:
      "네트워크 주소가 192.168.10.0/26일 때, 호스트에 할당할 수 있는 IP 주소의 개수는?",
    options: ["30개", "62개", "126개", "254개"],
    answer: 1,
    explanation:
      "CIDR 표기 /26은 IP 주소 32비트 중 앞의 26비트가 네트워크 부분이고 나머지 6비트가 호스트 부분이라는 뜻입니다. 호스트 비트가 6개이면 만들 수 있는 주소는 2의 6제곱인 64개입니다. 이 중 첫 주소는 네트워크 자체를 나타내고 마지막 주소는 브로드캐스트용이라 장비에 할당할 수 없으므로, 실제로 쓸 수 있는 주소는 64에서 2를 뺀 62개입니다. 30개는 호스트 비트가 5개인 /27, 126개는 7개인 /25, 254개는 8개인 /24의 결과입니다. 전체 주소 수에서 2를 빼는 과정을 빠뜨리는 것이 가장 흔한 실수입니다.",
  },
  {
    id: "q004",
    subjectId: "sw-dev",
    unit: "테스트",
    kind: "written",
    difficulty: "쉬움",
    frequency: "자주 나와요",
    verified: false,
    question:
      "입력값의 경계 부근에서 오류가 자주 발생한다는 점에 착안해, 경계값과 그 바로 안팎의 값을 테스트 케이스로 선정하는 기법은?",
    options: ["동치 분할", "경계값 분석", "원인-결과 그래프", "오류 예측"],
    answer: 1,
    explanation:
      "경계값 분석은 오류가 입력 범위의 경계 부근에서 자주 발생한다는 점에 착안한 블랙박스 기법입니다. 예를 들어 1~100 사이의 값만 허용한다면 경계인 1과 100, 그 바로 바깥인 0과 101, 바로 안쪽인 2와 99를 테스트 케이스로 고릅니다. 동치 분할은 입력 영역을 같은 성질의 구간으로 나눠 대표값 하나씩을 고르는 기법이라, 경계 안팎을 집중적으로 찌르는 이 문제와 다릅니다. 원인-결과 그래프는 입력 조건의 조합을, 오류 예측은 경험으로 오류가 날 곳을 찍는 기법입니다. 함정: '경계와 그 바로 안팎'이 보이면 경계값 분석, '구간별 대표값'이면 동치 분할입니다.",
  },
  {
    id: "q005",
    subjectId: "system-mgmt",
    unit: "보안",
    kind: "written",
    difficulty: "보통",
    frequency: "자주 나와요",
    verified: false,
    question: "비대칭키 암호화 방식에 대한 설명으로 옳지 않은 것은?",
    options: [
      "암호화 키와 복호화 키가 서로 다르다",
      "대표 알고리즘으로 RSA가 있다",
      "대칭키 방식보다 암호화 속도가 빠르다",
      "키 분배가 대칭키 방식보다 용이하다",
    ],
    answer: 2,
    explanation:
      "비대칭키 암호화는 암호화 키와 복호화 키가 서로 다른 공개키·개인키 쌍을 쓰는 방식이며 RSA가 대표적입니다. 공개키는 널리 배포해도 되므로 키 분배가 대칭키보다 쉽지만, 연산이 무거워 대칭키보다 속도가 느립니다. 그래서 실제로는 대용량 데이터를 빠른 대칭키로 암호화하고, 그 대칭키만 수신자의 공개키로 감싸 보내는 혼합 방식을 씁니다. 따라서 속도가 빠르다는 설명이 옳지 않습니다. 함정: 공개키로 암호화하면 개인키로만 풀 수 있고, 개인키로 서명하면 공개키로 검증한다는 방향을 구분해야 합니다.",
  },
  {
    id: "q006",
    subjectId: "practical",
    unit: "C언어",
    kind: "practical",
    difficulty: "보통",
    frequency: "자주 나와요",
    verified: true,
    question: "다음 코드의 출력 결과는?",
    code: '#include <stdio.h>\nint main() {\n    int a[5] = {10, 20, 30, 40, 50};\n    int *p = a;\n    printf("%d %d %d", *(p + 2), *p + 2, *(a + 4) - *a);\n    return 0;\n}',
    options: ["30 12 40", "20 12 40", "30 30 40", "20 30 50"],
    answer: 0,
    explanation:
      "포인터에 정수를 더하면 가리키는 자료형의 크기만큼 주소가 이동하므로, p가 배열 a의 시작을 가리킬 때 p+2는 세 번째 원소인 a[2]를 가리킵니다. 그래서 *(p+2)는 30입니다. *p+2는 역참조가 먼저 적용되어 a[0]인 10에 2를 더한 12가 되며, 괄호 위치에 따라 전혀 다른 값이 됩니다. *(a+4)는 마지막 원소 50, *a는 첫 원소 10이므로 그 차이는 40입니다. 20이 들어간 선지는 p+2를 두 번째 원소로 잘못 센 경우이고, 30 30 40은 *p+2를 *(p+2)로 착각한 경우입니다. 포인터 연산과 역참조 연산자의 우선순위를 구분하는 것이 핵심입니다.",
  },
  {
    id: "q007",
    subjectId: "practical",
    unit: "Java",
    kind: "practical",
    difficulty: "보통",
    frequency: "자주 나와요",
    verified: true,
    question: "다음 코드의 출력 결과는?",
    code: 'class A { void show() { System.out.println("A"); } }\nclass B extends A { void show() { System.out.println("B"); } }\npublic class Main {\n    public static void main(String[] args) {\n        A obj = new B();\n        obj.show();\n    }\n}',
    options: ["A", "B", "컴파일 오류", "아무것도 출력되지 않음"],
    answer: 1,
    explanation:
      "A obj = new B()에서 변수 타입은 A지만 실제 만들어진 객체는 B입니다. obj.show()를 호출하면 컴파일 시점의 변수 타입이 아니라 실행 시점의 실제 객체 타입을 기준으로, B에서 오버라이딩한 show()가 실행되어 B가 출력됩니다. 이를 동적 바인딩(실행 시점 바인딩)이라고 합니다. 변수 타입 A를 보고 A가 출력된다고 고르면 정적 바인딩과 혼동한 오답입니다. B가 A를 상속하므로 A 타입 변수에 B 객체를 담는 것은 컴파일 오류가 아닙니다. 함정: 메서드는 실제 객체 기준, 필드는 변수 타입 기준으로 결정됩니다.",
  },
  {
    id: "q008",
    subjectId: "practical",
    unit: "Python",
    kind: "practical",
    difficulty: "보통",
    frequency: "자주 나와요",
    verified: true,
    question: "다음 코드의 출력 결과는?",
    code: "data = [3, 1, 4, 1, 5, 9, 2, 6]\nresult = [x * 2 for x in data if x % 2 == 1]\nprint(result)\nprint(sum(result))",
    options: [
      "[6, 2, 2, 10, 18] / 38",
      "[6, 2, 8, 2, 10, 18, 4, 12] / 62",
      "[3, 1, 1, 5, 9] / 19",
      "[6, 2, 2, 10] / 20",
    ],
    answer: 0,
    explanation: "[x * 2 for x in data if x % 2 == 1]은 data를 왼쪽부터 훑으며 홀수만 골라 2배로 만든 새 리스트입니다. data의 3, 1, 4, 1, 5, 9, 2, 6 중 홀수는 3, 1, 1, 5, 9이고, 각각 2배가 되어 result는 [6, 2, 2, 10, 18]이 됩니다. sum(result)는 6+2+2+10+18=38입니다. 짝수까지 모두 2배한 [6, 2, 8, 2, 10, 18, 4, 12]는 if 조건을 무시한 오답이고, [3, 1, 1, 5, 9]는 2배를 하지 않은 오답입니다. 함정: 조건(if)으로 거른 뒤 변환(x * 2)이 적용되는 순서로 읽으세요.",
  },
  {
    id: "q009",
    subjectId: "practical",
    unit: "SQL",
    kind: "practical",
    difficulty: "보통",
    frequency: "자주 나와요",
    verified: true,
    question:
      "emp 테이블에 (개발,300), (개발,400), (영업,250), (영업,350), (인사,200)이 있을 때 다음 쿼리의 결과는?",
    code: "SELECT dept, AVG(salary) FROM emp\nGROUP BY dept\nHAVING AVG(salary) >= 300\nORDER BY dept;",
    options: [
      "개발 350, 영업 300",
      "개발 350, 영업 300, 인사 200",
      "개발 700, 영업 600",
      "영업 300만",
    ],
    answer: 0,
    explanation:
      "먼저 부서별로 그룹을 나누면 개발은 300과 400의 평균인 350, 영업은 250과 350의 평균인 300, 인사는 200이 됩니다. HAVING 조건은 그룹을 만든 뒤 집계 결과에 적용되므로 평균이 300 이상인 개발과 영업만 남고 인사는 탈락합니다. 인사까지 포함된 선지는 HAVING 조건을 적용하지 않은 경우이고, 개발 700과 영업 600은 평균이 아니라 합계를 구한 경우이며, 영업만 남은 선지는 개발 평균을 잘못 계산한 경우입니다. 함정: WHERE는 그룹 나누기 전 행에, HAVING은 그룹 집계 결과에 조건을 걸며, 경계값인 300은 이상 조건에 포함됩니다.",
  },
  {
    id: "q010",
    subjectId: "practical",
    unit: "SW 설계",
    kind: "practical",
    difficulty: "쉬움",
    frequency: "자주 나와요",
    verified: false,
    question:
      '객체지향 설계 원칙 중 "하나의 클래스는 하나의 책임만 가져야 하며, 클래스를 변경해야 하는 이유는 오직 하나여야 한다"는 원칙은?',
    options: [
      "개방-폐쇄 원칙",
      "단일 책임 원칙",
      "리스코프 치환 원칙",
      "의존성 역전 원칙",
    ],
    answer: 1,
    explanation: "단일 책임 원칙(SRP)은 클래스가 맡는 역할이 하나여야 변경 이유도 하나로 줄어든다는 원칙입니다. 예를 들어 주문 계산과 화면 출력과 파일 저장을 한 클래스가 다 하면, 화면만 바꿔도 계산 코드까지 건드릴 위험이 생기므로 역할을 나누는 편이 안전합니다. 개방-폐쇄는 확장에는 열려 있고 수정에는 닫혀 있어야 한다는 원칙, 리스코프 치환은 자식 클래스가 부모를 대체할 수 있어야 한다는 원칙, 의존성 역전은 추상화에 의존해야 한다는 원칙입니다. 함정: SOLID의 S가 SRP이며, '변경 이유가 하나'라는 표현이 단서입니다.",
  },
];

// 보기 순서 고정 셔플: 원본 데이터의 정답 위치가 특정 번호에 몰리는 편향을 막는다.
// 문항 id 해시 기반이라 같은 문항은 언제나 같은 순서로 보이고, 새 배치가 추가돼도
// 기존 문항의 보기 순서는 바뀌지 않는다(풀이 기록의 선택 번호와 어긋나지 않음).
// 숫자만으로 이뤄진 보기(크기 순 배열이 자연스러운 경우)는 순서를 유지한다.
const NUMERIC_OPTION = /^[\d,.\s%개원초분시간일년배]+$/;

function shuffleOptions(q: Question): Question {
  if (q.options.length < 2) return q;
  if (q.options.every((o) => NUMERIC_OPTION.test(o))) return q;
  let hash = 2166136261;
  for (let i = 0; i < q.id.length; i++) {
    hash ^= q.id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const order = q.options.map((_, i) => i);
  let state = hash >>> 0;
  for (let i = order.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    answer: order.indexOf(q.answer),
  };
}

export const QUESTIONS: Question[] = [
  ...SEED,
  ...BATCH2,
  ...BATCH3,
  ...BATCH4,
  ...BATCH5,
  ...BATCH6,
  ...BATCH7,
  ...BATCH8,
  ...BATCH9,
  ...BATCH10,
  ...BATCH11,
  ...BATCH12,
  ...BATCH13,
  ...BATCH14,
  ...BATCH15,
  ...BATCH16,
  ...BATCH17,
  ...BATCH18,
  ...BATCH19,
  ...BATCH20,
  ...BATCH21,
  ...BATCH22,
  ...BATCH23,
].map(shuffleOptions);

// 히스토리 조회용: 현재 문제은행 + 교체로 빠진 보관 문제
import { ARCHIVED_QUESTIONS } from "./questions-archive";
export const ALL_QUESTIONS: Question[] = [
  ...QUESTIONS,
  ...ARCHIVED_QUESTIONS.map(shuffleOptions),
];
