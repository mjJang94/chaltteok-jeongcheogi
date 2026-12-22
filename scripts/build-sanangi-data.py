#!/usr/bin/env python3
"""찰떡산안기 데이터 연결 스크립트.

원본: ~/workspace/projects/chaltteok-sanangi/dataset-service.json (게시 가능 문항만)
출력: lib/sanangi/questions.json (내부 검증 상세 제외한 서비스용 사본)
      public/sanangi/*.webp (작업형 이미지)

산안기 문제은행이 갱신되면 이 스크립트를 다시 실행하고 빌드·커밋한다.
dataset-hold.json(미게시 문항)은 절대 포함하지 않는다.
"""
import json
import os
import re
import shutil
import sys

# 사용자 화면·번들에 나가면 안 되는 내부 표기 (2026-12-16 사용자 지적).
# 순수 enum 값(answerMode 등 코드에서만 쓰는 값)은 검사에서 제외한다.
INTERNAL_TOKEN = re.compile(
    r"scoring_excluded|out_of_pool|scene_spec|CONFIRMED|AMBIGUOUS|NOT_VISIBLE"
    r"|별도 검증|이미지 제작 후|게시하지 않는다|법령 원문 대조는 완료"
)
ENUM_VALUES = {"all_required", "choose_n", "written-mcq", "practical-written", "practical-task"}


def clean_user_text(raw):
    """채점 안내 원문에서 내부 표기를 걷어낸다. 표시 단계(displayText.ts)와 이중 방어."""
    if not raw:
        return raw
    sentences = [
        s for s in re.split(r"(?<=\.)\s+", raw)
        if s.strip() and not INTERNAL_TOKEN.search(s)
    ]
    text = " ".join(sentences)
    text = re.sub(r"\s*\([^)]*[A-Za-z][A-Za-z0-9_]{2,}[^)]*\)", "", text)
    text = re.sub(r"[A-Za-z][A-Za-z0-9]*(_[A-Za-z0-9]+)+\s*", "", text)
    text = text.replace("CONFIRMED 위험요인만 채점하며", "사진에서 확인할 수 있는 위험요인만 채점하고")
    text = text.replace("유효 답안 풀", "유효 답안 예시")
    text = text.replace("풀에서", "예시 중에서").replace("풀 밖", "예시에 없는")
    text = text.replace("풀에 없어도", "예시에 없어도").replace("풀의", "예시의")
    return re.sub(r"\s{2,}", " ", text).strip()


def assert_no_internal_text(value, path="") -> None:
    if isinstance(value, dict):
        for k, v in value.items():
            assert_no_internal_text(v, f"{path}.{k}")
    elif isinstance(value, list):
        for i, v in enumerate(value):
            assert_no_internal_text(v, f"{path}[{i}]")
    elif isinstance(value, str) and value not in ENUM_VALUES:
        assert not INTERNAL_TOKEN.search(value), f"내부 표기 노출: {path} = {value[:120]}"

SRC = os.path.expanduser("~/workspace/projects/chaltteok-sanangi")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main() -> None:
    with open(os.path.join(SRC, "dataset-service.json"), encoding="utf-8") as f:
        data = json.load(f)

    out = []
    for q in data["questions"]:
        s = q["sanangi"]
        assert s["publishable"] is True, f"미게시 문항 포함: {q['id']}"
        assert "scene_spec" not in json.dumps(s), f"scene_spec 노출: {q['id']}"
        base = {
            k: q[k]
            for k in [
                "id", "subjectId", "unit", "kind", "difficulty",
                "frequency", "question", "options", "answer", "explanation",
            ]
        }
        base["format"] = s["format"]
        if s["format"] != "written-mcq":
            # 실기 해설은 모범답안과 별도 필드(sanangi.explanation)만 화면에 쓴다.
            # 아직 해설이 없는 문항은 빈 문자열로 두어 모범답안·채점 기준과 섞지 않는다.
            base["explanation"] = s.get("explanation") or ""
        diagram = q.get("explanationDiagram") or s.get("explanationDiagram")
        if diagram:
            dest = os.path.join(ROOT, "public", "sanangi")
            os.makedirs(dest, exist_ok=True)
            shutil.copy(
                os.path.join(SRC, diagram["file"]),
                os.path.join(dest, os.path.basename(diagram["file"])),
            )
            base["explanationDiagram"] = {
                "src": "/sanangi/" + os.path.basename(diagram["file"]),
                "alt": diagram["alt"],
                "caption": diagram.get("caption"),
            }
        if s["format"] == "written-mcq":
            base["type"] = s.get("type")
            base["optionsDetail"] = [
                {
                    "id": o["id"],
                    "text": o["text"],
                    "explanation": o.get("explanation"),
                    "shuffleExcluded": o.get("shuffle_excluded", False),
                }
                for o in s["optionsDetail"]
            ]
            base["answerOptionId"] = s["answerOptionId"]
            if s.get("source"):
                base["source"] = s["source"]
        elif s["format"] == "practical-written":
            for k in [
                "answerMode", "requiredCount", "modelAnswer",
                "requiredElements", "validAnswerPool", "acceptedVariants",
                "insufficientExamples", "scoringBasis", "source",
            ]:
                base[k] = s.get(k)
            base["scoringBasis"] = clean_user_text(base.get("scoringBasis"))
        elif s["format"] == "practical-task":
            base["requiredCount"] = s["requiredCount"]
            base["publicSituation"] = s["publicSituation"]
            base["imageFile"] = "/sanangi/" + os.path.basename(s["imageFile"])
            base["validAnswers"] = [
                {
                    "groupId": v["group_id"],
                    "hazard": v["hazard"],
                    "measure": v["measure"],
                    "scoringExcluded": bool(v.get("scoring_excluded")),
                    "scoringExcludedNotice": clean_user_text(v.get("scoring_excluded_notice")),
                }
                for v in s["validAnswers"]
            ]
            dt = s.get("disasterType") or {}
            base["disasterType"] = {
                "modelAnswer": dt.get("model_answer"),
                "acceptedVariants": dt.get("accepted_variants") or [],
                "requiredCount": dt.get("required_count", 1),
                "scoringBasis": clean_user_text(dt.get("scoring_basis")),
            }
            base["scoringBasis"] = clean_user_text(s["scoringBasis"])
            dest = os.path.join(ROOT, "public", "sanangi")
            os.makedirs(dest, exist_ok=True)
            shutil.copy(
                os.path.join(SRC, s["imageFile"]),
                os.path.join(dest, os.path.basename(s["imageFile"])),
            )
        else:
            sys.exit(f"알 수 없는 format: {s['format']}")
        out.append(base)

    ids = [q["id"] for q in out]
    assert len(ids) == len(set(ids)), "문항 ID 중복"
    meta = {
        "examId": "sanangi",
        "counts": data["meta"]["counts"],
    }
    assert_no_internal_text({"meta": meta, "questions": out})
    dest = os.path.join(ROOT, "lib", "sanangi", "questions.json")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "w", encoding="utf-8") as f:
        json.dump({"meta": meta, "questions": out}, f, ensure_ascii=False, indent=1)
    print(f"sanangi questions: {len(out)} -> {dest}")


if __name__ == "__main__":
    main()
