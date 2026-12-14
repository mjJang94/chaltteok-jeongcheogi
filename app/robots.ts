import type { MetadataRoute } from "next";

// AI 학습·수집 크롤러 차단 (검색엔진 색인은 도메인 구매 후 별도 허용 예정)
const AI_BOTS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "CCBot",
  "Google-Extended",
  "Applebot-Extended",
  "Bytespider",
  "Amazonbot",
  "meta-externalagent",
  "FacebookBot",
  "cohere-ai",
  "Diffbot",
  "PerplexityBot",
  "YouBot",
  "AI2Bot",
  "Timpibot",
  "ImagesiftBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: AI_BOTS,
        disallow: "/",
      },
      {
        userAgent: "*",
        disallow: ["/my", "/weak", "/plan", "/curriculum", "/search"],
      },
    ],
  };
}
