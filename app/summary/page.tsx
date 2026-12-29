import Link from "next/link";
import TierBadge from "@/components/TierBadge";
import Mochi from "@/components/Mochi";
import { CHEATSHEET, CHEATSHEET_UPDATED } from "@/lib/cheatsheet";

const [uy, um, ud] = CHEATSHEET_UPDATED.split("-").map(Number);
const UPDATED_LABEL = `${uy}년 ${um}월 ${ud}일`;

// 실제 첫 섹션 일부를 그대로 보여주는 미리보기
function Preview({ group }: { group: string }) {
  const sections = CHEATSHEET.filter((s) => s.group === group);
  const first = sections[0];
  const table = first?.tables?.[0];
  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-bg2">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="text-xs font-extrabold text-gold">미리보기</span>
        <span className="text-xs font-bold text-muted">
          {first?.title}
          {table?.caption ? ` · ${table.caption}` : ""}
        </span>
        <span className="ml-auto text-xs text-faint">
          전체 {sections.length}개 섹션 · 최종 수정 {UPDATED_LABEL}
        </span>
      </div>
      {table && (
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              {table.head.map((h) => (
                <th
                  key={h}
                  className="border-b border-line bg-goldsoft px-3 py-1.5 text-left font-extrabold"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.slice(0, 3).map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className="border-b border-line px-3 py-1.5 leading-relaxed text-muted"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="px-4 py-2.5 text-xs text-faint">
        첫 섹션 일부예요. 전체 내용은 요약본 페이지에서 가림막 모드와 PDF
        저장을 쓸 수 있어요.
      </p>
    </div>
  );
}

export default function SummaryPage() {
  return (
    <section className="py-10">
      <div className="flex items-center gap-4">
        <Mochi size={64} mood="celebrate" />
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            암기 요약본
            <TierBadge tier="Premium" />
          </h1>
          <p className="mt-1 text-muted">
            코딩과 이론을 따로 정리했어요. 필요한 요약본을 골라 PDF로
            저장하세요. 최종 수정 {UPDATED_LABEL}.
          </p>
        </div>
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-line bg-card p-6">
          <span className="rounded-full bg-goldsoft px-2.5 py-1 text-xs font-extrabold text-gold">
            실기 코딩
          </span>
          <b className="mt-3 block text-xl tracking-tight">코딩 요약본 PDF</b>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            C, Java, Python, SQL 문법표와 코드 예시, 연산자 우선순위,
            자료구조 비교까지 한 번에 정리했어요.
          </p>
          <Preview group="실기 코딩" />
          <Link
            href="/summary/coding"
            className="mt-4 inline-block rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
          >
            보러 가기
          </Link>
        </div>
        <div className="rounded-3xl border border-line bg-card p-6">
          <span className="rounded-full bg-mint/15 px-2.5 py-1 text-xs font-extrabold text-mint">
            실기 이론
          </span>
          <b className="mt-3 block text-xl tracking-tight">이론 요약본 PDF</b>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            DB, 네트워크·OS, SW 설계, 테스트, 보안 치트시트와 개념별 시험
            직전 체크, 함정 포인트를 모았어요.
          </p>
          <Preview group="실기 이론" />
          <Link
            href="/summary/theory"
            className="mt-4 inline-block rounded-2xl bg-gold px-5 py-3 font-extrabold text-[#ffffff] hover:bg-[#5b9bff]"
          >
            보러 가기
          </Link>
        </div>
      </div>
    </section>
  );
}
