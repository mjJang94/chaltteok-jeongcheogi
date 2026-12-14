// 문제 핑거프린트: 눈에 보이지 않는 zero-width 문자 패턴으로 문제 출처를 식별한다.
// 텍스트를 복사해 가면 패턴도 함께 복사되어 우리 문제임을 증명할 수 있다.
const ZW = ["\u200b", "\u200c", "\u200d", "\ufeff"]; // 2비트씩 인코딩

export function fingerprint(id: string): string {
  let hash = 0;
  const seed = `chaltteok:${id}`;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  let out = "";
  for (let i = 0; i < 16; i++) {
    out += ZW[(hash >> (i * 2)) & 3];
  }
  return out;
}

export function withFingerprint(text: string, id: string): string {
  return text + fingerprint(id);
}
