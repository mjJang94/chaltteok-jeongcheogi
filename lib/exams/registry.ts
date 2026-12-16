import { EXAM, SUBJECTS } from "@/lib/subjects";
import { UNITS } from "@/lib/units";
import type { ExamConfig, ExamId } from "./types";

// 종목 레지스트리. 정처기 값은 기존 SUBJECTS/UNITS/EXAM을 그대로 읽어
// 동작 무변경(회귀 금지)을 보장한다. 산안기 값은 exam-config-design.md의
// 확인된 설정 초안을 따르고, 미확인 값(일정·과락 기준)은 null/빈 배열로 둔다.

export const JEONGCHEOGI: ExamConfig = {
  id: "jeongcheogi",
  label: "정보처리기사",
  brand: "찰떡정처기",
  subdomain: "jeongcheogi",
  homePath: "/",
  basisYears: "2027 개편",
  subjects: SUBJECTS.map((s) => ({
    ...s,
    questionCount: s.kind === "written" ? 20 : null,
    passScore: null,
  })),
  units: UNITS,
  rounds: [
    {
      round: EXAM.round,
      writtenStart: EXAM.writtenStart,
      writtenEnd: EXAM.writtenEnd,
      practicalWritten: EXAM.practical,
      practicalTask: null,
      resultDate: null,
    },
  ],
  formats: ["written-mcq", "practical-written", "code-blank"],
  mock: { writtenPerSubject: 20, writtenMinutes: null, practicalSets: true },
  features: {
    codeExecution: true,
    imageTask: false,
    aiGrading: false,
    kanban: true,
  },
  dataSource: "lib/questions.ts",
};

export const SANANGI: ExamConfig = {
  id: "sanangi",
  label: "산업안전기사",
  brand: "찰떡산안기",
  subdomain: "sanangi",
  homePath: "/sanangi",
  basisYears: "2027~2029",
  subjects: [
    { id: "san-prevention", no: "1과목", name: "산업재해 예방 및 안전보건교육", topics: "재해예방 · 보호구 · 심리 · 교육 · 법규", kind: "written", questionCount: 20, passScore: null },
    { id: "san-ergonomics", no: "2과목", name: "인간공학 및 위험성 평가·관리", topics: "인간공학 · 위험성평가 · 근골격계 · 작업환경", kind: "written", questionCount: 20, passScore: null },
    { id: "san-machine", no: "3과목", name: "기계·기구 및 설비 안전 관리", topics: "기계 방호 · 위험요인 · 설비진단", kind: "written", questionCount: 20, passScore: null },
    { id: "san-elec-chem", no: "4과목", name: "전기 및 화학 설비 안전관리", topics: "감전 · 정전기 · 방폭 · 화재폭발 · 화학물질", kind: "written", questionCount: 20, passScore: null },
    { id: "san-construction", no: "5과목", name: "건설공사 안전 관리", topics: "가시설 · 추락 · 굴착 · 공사종류별 안전", kind: "written", questionCount: 20, passScore: null },
    { id: "san-practical", no: "실기", name: "산업안전관리 실무", topics: "필답형 · 작업형(이미지)", kind: "practical", questionCount: null, passScore: null },
  ],
  // 단원은 게시 문항의 coverage 라벨(주요항목)에서 뽑았다.
  // 출제기준 주요항목 32개 체계로 정규화되면 이 목록을 교체한다.
  units: [
    { id: "san-u-01", subjectId: "san-prevention", name: "산업안전관계법규" },
    { id: "san-u-02", subjectId: "san-prevention", name: "산업안전심리" },
    { id: "san-u-03", subjectId: "san-prevention", name: "산업재해예방 계획수립" },
    { id: "san-u-04", subjectId: "san-prevention", name: "안전보건교육의 내용 및 방법" },
    { id: "san-u-05", subjectId: "san-prevention", name: "안전보호구 관리" },
    { id: "san-u-06", subjectId: "san-prevention", name: "인간의 행동과학" },
    { id: "san-u-07", subjectId: "san-ergonomics", name: "근골격계질환 예방관리" },
    { id: "san-u-08", subjectId: "san-ergonomics", name: "안전과 인간공학" },
    { id: "san-u-09", subjectId: "san-ergonomics", name: "위험성 감소대책 수립·실행" },
    { id: "san-u-10", subjectId: "san-ergonomics", name: "위험성 파악·결정" },
    { id: "san-u-11", subjectId: "san-ergonomics", name: "유해요인 관리" },
    { id: "san-u-12", subjectId: "san-ergonomics", name: "작업환경 관리" },
    { id: "san-u-13", subjectId: "san-machine", name: "공작기계 안전관리" },
    { id: "san-u-14", subjectId: "san-machine", name: "기계설비 위험요인 분석" },
    { id: "san-u-15", subjectId: "san-machine", name: "기계안전시설 관리" },
    { id: "san-u-16", subjectId: "san-machine", name: "롤러기 등 위험기계 안전관리" },
    { id: "san-u-17", subjectId: "san-machine", name: "목재가공기계 안전관리" },
    { id: "san-u-18", subjectId: "san-machine", name: "보일러 및 압력용기 안전관리" },
    { id: "san-u-19", subjectId: "san-machine", name: "산업용 로봇 안전관리" },
    { id: "san-u-20", subjectId: "san-machine", name: "설비진단 및 검사" },
    { id: "san-u-21", subjectId: "san-machine", name: "양중기 및 달기기구 안전관리" },
    { id: "san-u-22", subjectId: "san-machine", name: "연삭기 등 회전기계 안전관리" },
    { id: "san-u-23", subjectId: "san-machine", name: "운반·하역 기계 안전관리" },
    { id: "san-u-24", subjectId: "san-machine", name: "컨베이어 안전관리" },
    { id: "san-u-25", subjectId: "san-machine", name: "프레스 및 전단기 안전관리" },
    { id: "san-u-26", subjectId: "san-machine", name: "회전축 및 기계 방호관리" },
    { id: "san-u-27", subjectId: "san-elec-chem", name: "감전재해 및 방지대책" },
    { id: "san-u-28", subjectId: "san-elec-chem", name: "감전재해 예방관리" },
    { id: "san-u-29", subjectId: "san-elec-chem", name: "밀폐공간 및 유해환경 안전관리" },
    { id: "san-u-30", subjectId: "san-elec-chem", name: "방폭설비 안전관리" },
    { id: "san-u-31", subjectId: "san-elec-chem", name: "용접설비 전기안전관리" },
    { id: "san-u-32", subjectId: "san-elec-chem", name: "유해물질 노출관리" },
    { id: "san-u-33", subjectId: "san-elec-chem", name: "전기설비 안전관리" },
    { id: "san-u-34", subjectId: "san-elec-chem", name: "접지 및 감전방지관리" },
    { id: "san-u-35", subjectId: "san-elec-chem", name: "정전기 장·재해 관리" },
    { id: "san-u-36", subjectId: "san-elec-chem", name: "폭발·화재 예방관리" },
    { id: "san-u-37", subjectId: "san-elec-chem", name: "화재·폭발 검토" },
    { id: "san-u-38", subjectId: "san-elec-chem", name: "화학물질 안전관리" },
    { id: "san-u-39", subjectId: "san-elec-chem", name: "환기 및 작업환경관리" },
    { id: "san-u-40", subjectId: "san-construction", name: "가설구조물 안전관리" },
    { id: "san-u-41", subjectId: "san-construction", name: "거푸집 및 동바리 안전관리" },
    { id: "san-u-42", subjectId: "san-construction", name: "건설기계 안전관리" },
    { id: "san-u-43", subjectId: "san-construction", name: "굴착공사 안전관리" },
    { id: "san-u-44", subjectId: "san-construction", name: "낙하·비래재해 예방관리" },
    { id: "san-u-45", subjectId: "san-construction", name: "비계 안전관리" },
    { id: "san-u-46", subjectId: "san-construction", name: "추락재해 예방관리" },
    { id: "san-u-47", subjectId: "san-construction", name: "토공사 안전관리" },
    { id: "san-u-48", subjectId: "san-construction", name: "해체공사 안전관리" },
  ],
  rounds: [], // 2027 일정 공고 확인 전. 임의 날짜 금지
  formats: ["written-mcq", "practical-written", "practical-task"],
  mock: { writtenPerSubject: 20, writtenMinutes: 150, practicalSets: true },
  features: {
    codeExecution: false,
    imageTask: true,
    aiGrading: true,
    kanban: true,
  },
  dataSource: "lib/sanangi/questions.json",
};

export const EXAMS: Record<ExamId, ExamConfig> = {
  jeongcheogi: JEONGCHEOGI,
  sanangi: SANANGI,
};

export const EXAM_IDS = Object.keys(EXAMS) as ExamId[];
