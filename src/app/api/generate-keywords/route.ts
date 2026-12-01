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

function sanitizePairs(raw: unknown): KeywordPair[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (p): p is KeywordPair =>
        Boolean(p) &&
        typeof (p as KeywordPair).civilianWord === 'string' &&
        typeof (p as KeywordPair).spyWord === 'string' &&
        isPureVietnamese((p as KeywordPair).civilianWord) &&
        isPureVietnamese((p as KeywordPair).spyWord) &&
        (p as KeywordPair).civilianWord.trim().toLowerCase() !==
          (p as KeywordPair).spyWord.trim().toLowerCase() &&
        !areRegionalSynonyms(
          (p as KeywordPair).civilianWord,
          (p as KeywordPair).spyWord
        )
    )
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
                    'Từ khóa thứ hai tương đồng nhưng khác biệt bằng tiếng Việt',
                },
              },
              required: ['civilianWord', 'spyWord'],
            },
          },
          temperature: 0.9,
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
              content: `${systemInstruction}\nTrả về JSON hợp lệ theo đúng cấu trúc: {"pairs": [{"civilianWord": "...", "spyWord": "...", "difference": "Nêu ngắn gọn điểm khác biệt vật lý/chức năng chứng minh 2 từ KHÔNG phải 1 vật"}]}`,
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
      ? 'Hãy tự chọn ngẫu nhiên 6 chủ đề đa dạng, thú vị khác nhau (ví dụ: đời sống, giải trí, thiên nhiên, công nghệ, thể thao, ẩm thực, địa danh...) — mỗi cặp từ khóa thuộc một chủ đề bất kỳ.'
      : `Hãy tạo chính xác 6 cặp từ khóa tiếng Việt thú vị thuộc chủ đề: "${topic}".`;

  const systemInstruction = `Bạn là chuyên gia thiết kế từ khóa cho trò chơi suy luận xã hội Undercover / Spyfall bằng tiếng Việt.
Quy tắc bắt buộc cho từng cặp từ khóa (civilianWord, spyWord):
1. Hai từ phải cùng một danh mục, có một số điểm chung về ngữ cảnh để người chơi mô tả, NHƯNG phải có ít nhất 2-3 đặc điểm khác biệt rõ ràng (hình dáng, cách dùng, nguyên liệu, nơi xuất hiện...) để người chơi dễ phân biệt và suy luận ra gián điệp (tránh các cặp công dụng/mô tả gần như y hệt nhau như "Máy tính bảng" và "Laptop").
2. TUYỆT ĐỐI KHÔNG dùng từ đồng nghĩa hoàn toàn hoặc từ đồng nghĩa vùng miền Bắc – Trung – Nam (ví dụ: không dùng "Cái dù" và "Cái ô", "Xe hơi" và "Ô tô", "Cái mũ" và "Cái nón", "Quả dứa" và "Quả thơm", "Cái bát" và "Cái chén", "Cái thìa" và "Cái muỗng", "Con heo" và "Con lợn"). Nếu hai từ chỉ là tên gọi khác nhau của CÙNG 1 VẬT thì phải loại bỏ ngay. Không dùng cặp từ quá khác biệt (ví dụ: không dùng "Cái bàn" và "Con mèo").
3. Tuyệt đối KHÔNG dùng cặp từ cha–con, từ ghép chung chung hoặc danh từ nhóm bao hàm nhau (ví dụ: không dùng "Cây cảnh" và "Cây xanh", "Bánh ngọt" và "Bánh quy", "Trang phục" và "Đồ bơi", "Trái cây" và "Quả xoài", "Đồ uống" và "Trà sữa", "Phương tiện" và "Xe máy",...). Cả hai từ đều phải là tên gọi CỤ THỂ, ĐỘC LẬP và ngang cấp với nhau (ví dụ: "Cây xương rồng" và "Cây sen đá", "Bánh kem" và "Bánh quy", "Đồ bơi" và "Đồ ngủ", "Áo dài" và "Váy cưới",...).
4. Bắt buộc 100% tiếng Việt có dấu tự nhiên, KHÔNG dùng từ tiếng Anh, KHÔNG dùng từ vay mượn chưa Việt hóa, và KHÔNG dùng bản dịch tiếng Anh của từ kia (ví dụ: không dùng "Hiking", "Camping", "Laptop", "Smartphone", "Tablet", "Sofa", hãy dùng "Leo núi", "Cắm trại", "Máy tính xách tay", "Ghế dài", v.v.).
5. Độ dài mỗi từ từ 1 đến 4 tiếng, phổ biến, quen thuộc với người Việt, không dùng từ quá hàn lâm hoặc quá tối nghĩa.
6. Các cặp trong cùng một lô không được trùng lặp nhau.`;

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
