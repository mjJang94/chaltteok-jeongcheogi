import type { Metadata } from "next";
import Link from "next/link";
import Mochi from "@/components/Mochi";
import TierBadge from "@/components/TierBadge";
import { SANANGI } from "@/lib/exams/registry";
import {
  SANANGI_PRACTICAL_TASK,
  SANANGI_PRACTICAL_WRITTEN,
  SANANGI_WRITTEN,
} from "@/lib/sanangi/data";

export const metadata: Metadata = {
  title: "찰떡산안기 | 합격에 찰싹 붙는 산업안전기사 준비",
  description:
    "산업안전기사 필기 5과목 모의고사와 실기 필답형·작업형 연습. 자체 제작·검증 문제로 합격에 찰싹 붙어요.",
};

// 실제 문제은행 기준 과목별 문항 수 범위 (고정 숫자로 적지 않는다)
const WRITTEN_PER_SUBJECT = SANANGI.subjects
  .filter((s) => s.kind === "written")
  .map((s) => SANANGI_WRITTEN.filter((q) => q.subjectId === s.id).length);

const CARDS = [
  {
    href: "/sanangi/mock",
    group: "필기",
    title: "필기 모의고사",
    desc: `5과목 객관식 4지선다 · 과목별 ${Math.min(...WRITTEN_PER_SUBJECT)}~${Math.max(...WRITTEN_PER_SUBJECT)}문제`,
    count: SANANGI_WRITTEN.length,
    icon: "◉",
  },
  {
    href: "/sanangi/practical-written",
    group: "실기",
    title: "실기 필답형",
    desc: "서술 답안을 쓰고 모범답안·채점 요소로 확인",
    count: SANANGI_PRACTICAL_WRITTEN.length,
    icon: "✎",
  },
  {
    href: "/sanangi/practical-task",
    group: "실기",
    title: "실기 작업형",
    desc: "현장 사진에서 위험요인과 안전조치 찾기",
    count: SANANGI_PRACTICAL_TASK.length,
    icon: "▦",
  },
];

export default function SanangiHome() {
  const writtenSubjects = SANANGI.subjects.filter((s) => s.kind === "written");
  return (
    <>
      <section className="grid items-center gap-6 py-6 sm:gap-9 sm:py-10 md:grid-cols-[1.15fr_.85fr] md:py-14">
        <div>
          <span className="mb-4 inline-block rounded-full bg-goldsoft px-3 py-1.5 text-xs font-bold text-gold sm:mb-5 sm:px-3.5 sm:text-[13px]">
            산업안전기사 · {SANANGI.basisYears} 출제기준 · 문제{" "}
            {SANANGI_WRITTEN.length +
              SANANGI_PRACTICAL_WRITTEN.length +
              SANANGI_PRACTICAL_TASK.length}
            개
          </span>
          <h1 className="text-[32px] font-extrabold leading-[1.15] tracking-tight sm:text-4xl md:text-5xl">
            합격에 <em className="not-italic text-gold">찰싹</em> 붙는
            <br />
            산업안전기사 준비
          </h1>
          <p className="mt-4 max-w-lg text-[15px] text-muted sm:mt-5 sm:text-[17px]">
            필기 5과목 모의고사부터 실기 필답형, 작업형 사진 문제까지.
            검증을 마친 자체 제작 문제로 준비해요.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:gap-3">
            <Link
              href="/sanangi/mock"
              prefetch={true}
              className="rounded-2xl bg-gold px-4 py-3.5 text-center font-extrabold text-[#ffffff] hover:bg-[#5b9bff] sm:px-6"
            >
              필기 모의고사 풀기
            </Link>
            <Link
              href="/sanangi/practical-task"
              prefetch={true}
              className="rounded-2xl border-[1.5px] border-line px-4 py-3.5 text-center font-extrabold hover:border-gold hover:text-gold sm:px-6"
            >
              작업형 사진 문제
            </Link>
          </div>
          <p className="mt-4 text-sm text-faint">
            체험기간 무료 공개 중이에요. 시험 일정은 공고가 확인되는 대로
            반영할게요.
          </p>
        </div>
        <div className="rounded-[28px] border border-line bg-gradient-to-br from-card2 to-card p-5 text-center sm:p-7">
          <div className="flex justify-center">
            <Mochi size={140} />
          </div>
          <p className="mt-2 text-xl font-extrabold">찹쌀이</p>
          <p className="mt-1 text-sm text-muted">
            &ldquo;안전모 썼어? 합격에 찰싹 붙자!&rdquo;
          </p>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[
              ["필기", SANANGI_WRITTEN.length],
              ["필답형", SANANGI_PRACTICAL_WRITTEN.length],
              ["작업형", SANANGI_PRACTICAL_TASK.length],
            ].map(([label, count]) => (
              <div key={label} className="rounded-2xl bg-card px-2 py-3">
                <p className="text-lg font-extrabold">{count}개</p>
                <p className="text-xs font-bold text-faint">{label} 문제</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-extrabold tracking-tight">
          무엇을 공부할까요?
          <TierBadge tier="Starter" />
        </h2>
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-3.5">
          {CARDS.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              prefetch={true}
              className="rounded-3xl border border-line bg-card p-4 transition hover:-translate-y-0.5 hover:border-gold sm:p-6"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-goldsoft text-lg font-extrabold text-gold">
                {c.icon}
              </span>
              <p className="mt-3 text-xs font-extrabold tracking-wide text-gold">
                {c.group} · {c.count}문제
              </p>
              <b className="mt-1 block text-lg tracking-tight">{c.title}</b>
              <span className="mt-1 block text-sm text-muted">{c.desc}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-extrabold tracking-tight">
          필기 과목 구성
        </h2>
        <div className="grid gap-3">
          {writtenSubjects.map((s) => (
            <Link
              key={s.id}
              href={`/sanangi/mock?subject=${s.id}`}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card px-5 py-4 transition hover:border-gold"
            >
              <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-bold text-gold">
                {s.no}
              </span>
              <span className="min-w-0 flex-1">
                <b className="block truncate">{s.name}</b>
                <span className="block truncate text-sm text-muted">
                  {s.topics}
                </span>
              </span>
              <span className="text-sm font-bold text-faint">
                {
                  SANANGI_WRITTEN.filter((q) => q.subjectId === s.id).length
                }
                문제 풀기
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-5 text-2xl font-extrabold tracking-tight">
          문제 품질을 지키는 방법
        </h2>
        <div className="grid gap-3.5 md:grid-cols-3">
          {[
            [
              "검증을 마친 문제만 게시",
              "사실 검증과 독립 풀이 검증을 통과한 문제만 올려요. 검증이 끝나지 않은 문제는 공개하지 않아요.",
            ],
            [
              "법령 근거 확인",
              "법령이 근거인 문제는 현행 조항과 시행일을 공식 원문으로 대조해요.",
            ],
            [
              "자체 채점 기준 안내",
              "실기 채점 기준은 서비스 자체 학습용 기준이며, 큐넷 공식 채점 기준이 아니에요.",
            ],
          ].map(([title, body]) => (
            <div
              key={title}
              className="rounded-3xl border border-line bg-card p-6"
            >
              <h3 className="mb-1.5 font-bold">{title}</h3>
              <p className="text-sm text-muted">{body}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-faint">
          작업형 문제의 현장 사진은 AI로 생성한 이미지예요. 실제 시험 사진과
          다를 수 있어요.
        </p>
      </section>
    </>
  );
}
