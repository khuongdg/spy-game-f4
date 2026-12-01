import { NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import fallbackData from '@/data/fallbackKeywords.json';
import { KeywordPair } from '@/types/game';

interface GenerateRequest {
  topic?: string;
  usedWords?: string[];
}

function shuffleSwapPairs(pairs: KeywordPair[]): KeywordPair[] {
  return pairs.map((pair) => {
    if (Math.random() < 0.5) {
      return {
        civilianWord: pair.spyWord,
        spyWord: pair.civilianWord,
      };
    }
    return pair;
  });
}

function isPureVietnamese(word: string): boolean {
  const trimmed = word.trim();
  if (!trimmed) return false;
  // Reject letters not in the Vietnamese alphabet
  if (/[fjwz]/i.test(trimmed)) return false;
  const hasDiacritic = /[\u00C0-\u1EF9]/.test(trimmed);
  // Reject single-word ASCII loanwords (e.g., "Hiking", "Laptop", "Camping")
  if (!trimmed.includes(' ') && !hasDiacritic) return false;
  // Reject multi-word ASCII phrases without any Vietnamese diacritics that use common English tokens
  if (
    !hasDiacritic &&
    /\b\w*(ing|tion|ment|ship|ness|able|oo|ee|sh|ck)\b/i.test(trimmed)
  ) {
    return false;
  }
  return true;
}

const SYNONYM_GROUPS: string[][] = [
  ['cái dù', 'cái ô', 'dù', 'ô'],
  ['cái mũ', 'cái nón', 'mũ', 'nón'],
  ['xe hơi', 'ô tô', 'xe ô tô'],
  ['quả dứa', 'quả thơm', 'trái thơm', 'trái dứa'],
  ['cái bát', 'cái chén', 'bát', 'chén'],
  ['cái thìa', 'cái muỗng', 'thìa', 'muỗng'],
  ['quả bắp', 'trái bắp', 'bắp', 'ngô', 'bắp ngô'],
  ['con lợn', 'con heo', 'lợn', 'heo'],
  ['mì tôm', 'mì gói', 'mì ăn liền'],
  ['hoa quả', 'trái cây'],
  ['bố', 'ba', 'cha', 'tía'],
  ['mẹ', 'má', 'u', 'bầm'],
];

function areRegionalSynonyms(wordA: string, wordB: string): boolean {
  const a = wordA.trim().toLowerCase();
  const b = wordB.trim().toLowerCase();
  return SYNONYM_GROUPS.some((group) => group.includes(a) && group.includes(b));
}

function hasSharedRootWord(wordA: string, wordB: string): boolean {
  const tokensA = wordA.trim().toLowerCase().split(/\s+/);
  const tokensB = wordB.trim().toLowerCase().split(/\s+/);

  // Loại bỏ các cặp từ ghép (>= 2 tiếng) bị trùng từ gốc (VD: "Máy tính để bàn" vs "Máy tính xách tay", "Trà đào" vs "Trà vải")
  if (tokensA.length >= 2 && tokensB.length >= 2) {
    const common = tokensA.filter((t) => tokensB.includes(t));
    if (common.length >= 1) return true;
  }
  return false;
}

function sanitizePairs(raw: unknown): KeywordPair[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((p): p is KeywordPair => {
      if (
        !p ||
        typeof (p as KeywordPair).civilianWord !== 'string' ||
        typeof (p as KeywordPair).spyWord !== 'string'
      ) {
        return false;
      }

      const cw = (p as KeywordPair).civilianWord.trim();
      const sw = (p as KeywordPair).spyWord.trim();

      return (
        isPureVietnamese(cw) &&
        isPureVietnamese(sw) &&
        cw.toLowerCase() !== sw.toLowerCase() &&
        !areRegionalSynonyms(cw, sw) &&
        !hasSharedRootWord(cw, sw)
      );
    })
    .map((p) => ({
      civilianWord: p.civilianWord.trim(),
      spyWord: p.spyWord.trim(),
    }));
}

function getFallbackPairs(topic: string, usedWords: string[]): KeywordPair[] {
  const usedSet = new Set(usedWords.map((w) => w.trim().toLowerCase()));
  const typedData = fallbackData as Record<string, KeywordPair[]>;

  const topicPool = typedData[topic] ?? Object.values(typedData).flat();
  const unused = topicPool.filter(
    (p) =>
      !usedSet.has(p.civilianWord.toLowerCase()) &&
      !usedSet.has(p.spyWord.toLowerCase())
  );

  const sourcePool = unused.length > 0 ? unused : topicPool;
  const shuffled = [...sourcePool].sort(() => Math.random() - 0.5);
  return shuffleSwapPairs(shuffled.slice(0, 5));
}

async function generateWithGemini(
  apiKey: string,
  systemInstruction: string,
  prompt: string
): Promise<KeywordPair[]> {
  const ai = new GoogleGenAI({ apiKey });
  const candidateModels = ['gemini-3.8-flash', 'gemini-3.8-flash-lite'];

  let lastError: unknown;

  for (const modelName of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                civilianWord: {
                  type: Type.STRING,
                  description: 'Từ khóa thứ nhất bằng tiếng Việt',
                },
                spyWord: {
                  type: Type.STRING,
                  description:
                    'Từ khóa thứ hai cùng nhóm ngữ cảnh nhưng khác biệt rõ nét bằng tiếng Việt',
                },
              },
              required: ['civilianWord', 'spyWord'],
            },
          },
          temperature: 0.85,
        },
      });

      if (response.text) {
        const valid = sanitizePairs(JSON.parse(response.text));
        if (valid.length > 0) return valid;
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError ?? new Error('Gemini generation failed');
}

async function generateWithOpenAI(
  apiKey: string,
  systemInstruction: string,
  prompt: string
): Promise<KeywordPair[]> {
  return generateWithOpenAICompatible(
    'https://api.openai.com/v1/chat/completions',
    apiKey,
    ['gpt-5.4-mini', 'gpt-4o-mini'],
    systemInstruction,
    prompt,
    'OpenAI'
  );
}

async function generateWithOpenRouter(
  apiKey: string,
  systemInstruction: string,
  prompt: string
): Promise<KeywordPair[]> {
  return generateWithOpenAICompatible(
    'https://openrouter.ai/api/v1/chat/completions',
    apiKey,
    ['openai/gpt-4o', 'openai/gpt-4o-mini'],
    systemInstruction,
    prompt,
    'OpenRouter'
  );
}

async function generateWithOpenAICompatible(
  endpoint: string,
  apiKey: string,
  candidateModels: string[],
  systemInstruction: string,
  prompt: string,
  providerLabel: string
): Promise<KeywordPair[]> {
  let lastError: unknown;

  for (const modelName of candidateModels) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: modelName,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content: `${systemInstruction}\nTrả về JSON hợp lệ theo đúng cấu trúc: {"pairs": [{"civilianWord": "...", "spyWord": "...", "difference": "Nêu ngắn gọn điểm khác biệt vật lý/chức năng chứng minh 2 từ KHÔNG phải biến thể của nhau"}]}`,
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        const error = new Error(
          `${providerLabel} API error (${res.status}): ${errText}`
        );
        if (res.status === 401 || res.status === 429) {
          throw error;
        }
        lastError = error;
        continue;
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error(`Empty response from ${providerLabel}`);
      }

      const parsed = JSON.parse(content) as { pairs?: unknown } | unknown[];
      const rawArray = Array.isArray(parsed) ? parsed : parsed.pairs;
      const valid = sanitizePairs(rawArray);

      if (valid.length > 0) {
        return valid;
      }
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError ?? new Error(`No valid pairs returned from ${providerLabel}`);
}

export async function POST(req: Request) {
  let topic = 'Ẩm thực';
  let usedWords: string[] = [];

  try {
    const body = (await req.json()) as GenerateRequest;
    if (body.topic && body.topic.trim()) {
      topic = body.topic.trim();
    }
    if (Array.isArray(body.usedWords)) {
      usedWords = body.usedWords;
    }
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }

  const usedWordsText =
    usedWords.length > 0
      ? `Tuyệt đối không trùng với danh sách từ đã dùng: [${usedWords.slice(-30).join(', ')}].`
      : 'Không có từ đã dùng trước đó.';

  const topicInstruction =
    topic === 'Ngẫu nhiên'
      ? 'Hãy tự chọn ngẫu nhiên 8 chủ đề đa dạng, thú vị khác nhau (ví dụ: đời sống, giải trí, thiên nhiên, công nghệ, thể thao, ẩm thực, địa danh...) — mỗi cặp từ khóa thuộc một chủ đề bất kỳ.'
      : `Hãy tạo chính xác 8 cặp từ khóa tiếng Việt thú vị thuộc chủ đề: "${topic}".`;

  const systemInstruction = `Bạn là chuyên gia thiết kế từ khóa cho trò chơi suy luận xã hội Undercover / Spyfall bằng tiếng Việt.
Quy tắc bắt buộc cho từng cặp từ khóa (civilianWord, spyWord):
1. ĐỘ TƯƠNG ĐỒNG VỪA PHẢI (50-60% giống nhau, 40-50% khác biệt): Hai từ phải thuộc CÙNG MỘT NHÓM NGỮ CẢNH để người chơi mô tả chung chung được, NHƯNG KHÔNG ĐƯỢC là biến thể trực tiếp hay anh em ruột của nhau, phải có ít nhất 2-3 đặc điểm khác biệt rõ rệt về hình dáng, nguyên liệu, cách dùng hoặc trải nghiệm để người chơi suy luận ra gián điệp.
   - Ví dụ TỐT (chuẩn độ khó): "Cà phê" và "Trà sữa", "Rạp chiếu phim" và "Sân khấu kịch", "Kính râm" và "Kính cận", "Đàn ghi-ta" và "Đàn dương cầm", "Hồ bơi" và "Bãi biển".
   - Ví dụ XẤU (quá sát, cấm dùng): "Máy tính để bàn" và "Máy tính xách tay", "Bút bi" và "Bút chì", "Áo thun" và "Áo polo".
2. TUYỆT ĐỐI KHÔNG TRÙNG TỪ GỐC HOẶC LẶP CHỮ: Hai từ ghép không được chung từ khóa chính (cấm "Máy tính để bàn" - "Máy tính xách tay", cấm "Trà đào" - "Trà vải", cấm "Bánh kem" - "Bánh quy", cấm "Sữa tươi" - "Sữa chua"). Hai từ phải có tên gọi độc lập hoàn toàn.
3. TUYỆT ĐỐI KHÔNG dùng từ đồng nghĩa hoàn toàn hoặc từ đồng nghĩa vùng miền Bắc – Trung – Nam (ví dụ: cấm "Cái dù" - "Cái ô", "Xe hơi" - "Ô tô", "Cái mũ" - "Cái nón", "Quả dứa" - "Quả thơm", "Cái bát" - "Cái chén", "Cái thìa" - "Cái muỗng", "Con heo" - "Con lợn"). Cũng không dùng cặp từ quá khác biệt (ví dụ: "Cái bàn" - "Con mèo").
4. Tuyệt đối KHÔNG dùng cặp từ cha–con, từ ghép chung chung hoặc danh từ nhóm bao hàm nhau (ví dụ: cấm "Cây cảnh" - "Cây xanh", "Trang phục" - "Đồ bơi", "Trái cây" - "Quả xoài", "Đồ uống" - "Trà sữa", "Phương tiện" - "Xe máy"). Cả hai từ đều phải là danh từ CỤ THỂ và ngang cấp với nhau.
5. Bắt buộc 100% tiếng Việt có dấu tự nhiên, KHÔNG dùng từ tiếng Anh, KHÔNG dùng từ vay mượn chưa Việt hóa (cấm "Hiking", "Camping", "Laptop", "Smartphone", "Tablet", "Sofa"...).
6. Độ dài mỗi từ từ 1 đến 4 tiếng, phổ biến, quen thuộc với người Việt.
7. Các cặp trong cùng một lô không được trùng lặp nhau.`;

  const prompt = `${topicInstruction}
${usedWordsText}`;

  const openRouterKey = process.env.OPENROUTER_API_KEY;
  if (openRouterKey && openRouterKey !== 'your_openrouter_api_key_here') {
    try {
      const pairs = await generateWithOpenRouter(
        openRouterKey,
        systemInstruction,
        prompt
      );
      return NextResponse.json({
        pairs: shuffleSwapPairs(pairs.slice(0, 5)),
        source: 'openrouter',
      });
    } catch (error) {
      console.error('OpenRouter failed, trying Gemini fallback:', error);
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey !== 'your_gemini_api_key_here') {
    try {
      const pairs = await generateWithGemini(
        geminiKey,
        systemInstruction,
        prompt
      );
      return NextResponse.json({
        pairs: shuffleSwapPairs(pairs.slice(0, 5)),
        source: 'gemini',
      });
    } catch (error) {
      console.error('Gemini failed, trying OpenAI fallback:', error);
    }
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey && openaiKey !== 'your_openai_api_key_here') {
    try {
      const pairs = await generateWithOpenAI(
        openaiKey,
        systemInstruction,
        prompt
      );
      return NextResponse.json({
        pairs: shuffleSwapPairs(pairs.slice(0, 5)),
        source: 'openai',
      });
    } catch (error) {
      console.error('OpenAI failed, using local fallback:', error);
    }
  }

  const pairs = getFallbackPairs(topic, usedWords);
  return NextResponse.json({ pairs, source: 'fallback' });
}