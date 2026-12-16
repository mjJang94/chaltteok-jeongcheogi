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
import shutil
import sys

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
        base["contentHash"] = s["contentHash"]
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
                "insufficientExamples", "tolerance", "scoringBasis", "source",
            ]:
                base[k] = s.get(k)
        elif s["format"] == "practical-task":
            base["requiredCount"] = s["requiredCount"]
            base["publicSituation"] = s["publicSituation"]
            base["imageFile"] = "/sanangi/" + os.path.basename(s["imageFile"])
            base["validAnswers"] = [
                {
                    "groupId": v["group_id"],
                    "hazard": v["hazard"],
                    "measure": v["measure"],
                    "imageVerdict": v["image_verdict"],
                    "scoringExcluded": bool(v.get("scoring_excluded")),
                    "scoringExcludedNotice": v.get("scoring_excluded_notice"),
                }
                for v in s["validAnswers"]
            ]
            dt = s.get("disasterType") or {}
            base["disasterType"] = {
                "modelAnswer": dt.get("model_answer"),
                "acceptedVariants": dt.get("accepted_variants") or [],
                "requiredCount": dt.get("required_count", 1),
                "scoringBasis": dt.get("scoring_basis"),
            }
            base["scoringBasis"] = s["scoringBasis"]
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
        "dataset": "service",
        "rule": data["meta"]["rule"],
        "counts": data["meta"]["counts"],
        "sourceSha256": data["meta"]["sourceSha256"],
        "note": "dataset-service.json에서 게시 가능 문항만 추리고 내부 검증 상세를 제외한 서비스용 사본. 재생성: scripts/build-sanangi-data.py",
    }
    dest = os.path.join(ROOT, "lib", "sanangi", "questions.json")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, "w", encoding="utf-8") as f:
        json.dump({"meta": meta, "questions": out}, f, ensure_ascii=False, indent=1)
    print(f"sanangi questions: {len(out)} -> {dest}")


if __name__ == "__main__":
    main()
