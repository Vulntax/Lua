// Daftar endpoint AI. Parameter mengikuti URL curl yang diberikan.
// Jangan masukkan secret/token privat di file frontend.
export const AI_PROVIDERS = [
  { name: "ZAI", endpoint: "https://api.ikyyxd.my.id/ai/zai", parameter: "prompt" },
  { name: "UNLIAI", endpoint: "https://api.ikyyxd.my.id/ai/unliai", parameter: "teks" },
  { name: "Gemini", endpoint: "https://api.ikyyxd.my.id/ai/gemini", parameter: "text" },
  { name: "CICI", endpoint: "https://api.ikyyxd.my.id/ai/cici", parameter: "prompt" },
  { name: "GPT-5 Mini", endpoint: "https://api.ikyyxd.my.id/ai/gpt-5-mini", parameter: "question" }
];
