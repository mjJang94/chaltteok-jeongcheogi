import Link from "next/link";
import Mochi from "@/components/Mochi";
import Quiz from "@/components/Quiz";
import { QUESTIONS } from "@/lib/questions";
import { SUBJECTS } from "@/lib/subjects";
import DdayCards from "@/components/DdayCards";

export default function Home() {

  return (
    <>
      <section className="grid items-center gap-9 py-12 md:grid-cols-[1.15fr_.85fr] md:py-16">
        <div>
          <span className="mb-5 inline-block rounded-full bg-goldsoft px-3.5 py-1.5 text-[13px] font-bold text-gold">
            2027년 개편 4과목 기준 · 기출 응용 문제
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            합격에 <em className="not-italic text-gold">찰싹</em> 붙는
            <br />
            정보처리기사 준비
          </h1>
          <p className="mt-5 max-w-lg text-[17px] text-muted">
            이론 요약부터 기출 응용 문제, 오답노트, 모의고사까지. 필기부터
            실기까지 한곳에서 준비해요.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/quiz"
              className="rounded-2xl bg-gold px-6 py-3.5 font-extrabold text-[#241a08] hover:bg-[#f2b155]"
            >
              무료로 문제 풀어보기
            </Link>
            <Link
              href="/study"
              className="rounded-2xl border-[1.5px] border-line px-6 py-3.5 font-extrabold hover:border-gold hover:text-gold"
            >
              과목별 공부하기
            </Link>
          </div>
        </div>
        <div className="rounded-[28px] border border-line bg-gradient-to-br from-card2 to-card p-7 text-center">
          <div className="flex justify-center">
            <Mochi size={180} />
          </div>
          <p className="mt-2 text-xl font-extrabold">찹쌀이</p>
          <p className="mt-1 text-sm text-muted">
            &ldquo;오늘 문제 풀었어? 합격에 찰싹 붙자!&rdquo;
          </p>
          <DdayCards />
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-5 flex flex-wrap items-end gap-3">
          <h2 className="text-2xl font-extrabold tracking-tight">
            과목별로 공부하기
          </h2>
          <p className="text-sm text-muted">
            2027년부터 필기는 4과목 80문항으로 바뀌어요
          </p>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {SUBJECTS.filter((s) => s.kind === "written").map((s) => (
            <Link
              key={s.id}
              href="/study"
              className="rounded-3xl border border-line bg-card p-5 transition hover:-translate-y-0.5 hover:border-gold"
            >
              <span className="text-xs font-extrabold tracking-wide text-gold">
                {s.no}
              </span>
              <b className="mt-1.5 block text-[17px] tracking-tight">{s.name}</b>
              <span className="mt-1 block min-h-10 text-[13.5px] text-muted">
                {s.topics}
              </span>
            </Link>
          ))}
        </div>
        <Link
          href="/study"
          className="mt-3.5 block rounded-3xl border border-line bg-gradient-to-br from-[#2b2113] to-card p-5 transition hover:border-gold"
        >
          <span className="text-xs font-extrabold tracking-wide text-gold">
            실기
          </span>
          <b className="mt-1.5 block text-[17px] tracking-tight">
            정보처리실무 (필답형)
          </b>
          <span className="mt-1 block text-[13.5px] text-muted">
            코딩 문제 실행 검증 · 단답형 · 회차별 기출 응용
          </span>
        </Link>
        <p className="mt-3.5 rounded-2xl border border-gold/35 bg-goldsoft px-4 py-3.5 text-sm text-[#f3cf96]">
          2027년 개편 안내: 기존 소프트웨어 설계 과목이 소프트웨어 개발로
          합쳐지고, 필기가 5과목 100문항에서 4과목 80문항으로 줄어요.
          찰떡정처기의 모든 문제와 이론은 새 출제기준(2027~2029년)으로
          만들었어요.
        </p>
      </section>

      <section className="mt-12">
        <div className="mb-5 flex flex-wrap items-end gap-3">
          <h2 className="text-2xl font-extrabold tracking-tight">
            오늘의 찰떡 문제
          </h2>
          <p className="text-sm text-muted">매일 새벽 4시에 새 문제가 나와요</p>
        </div>
        <Quiz questions={QUESTIONS} />
      </section>

      <section className="mt-12">
        <h2 className="mb-5 text-2xl font-extrabold tracking-tight">
          문제 품질을 지키는 방법
        </h2>
        <div className="grid gap-3.5 md:grid-cols-3">
          {[
            [
              "코딩 문제는 실행 검증",
              "C·Java·Python·SQL 문제는 실제로 코드를 실행해 정답을 확인한 뒤에만 출제해요.",
            ],
            [
              "기출 개념 기반 응용",
              "공단 공개 기출의 개념을 뽑아 숫자·조건·상황을 바꾼 자체 제작 문제예요. 해설도 직접 써요.",
            ],
            [
              "오류 신고와 즉시 수정",
              "문제마다 신고 버튼이 있고, 정답률이 비정상적인 문제는 자동으로 점검 대상이 돼요.",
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
      </section>
    </>
  );
}
