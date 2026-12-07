import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  ChatMessage,
  FoundItem,
  ItemCategory,
  SemanticMatch,
  SemanticSearchResponse,
  VisionMetadata,
} from '../src/types/lostAndFound.ts';
import type { ServerFoundItem } from './seedData.ts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const VALID_CATEGORIES: ItemCategory[] = [
  'Bags & Packs',
  'Electronics',
  'Keys & IDs',
  'Drinkware',
  'Eyewear & Apparel',
  'Books & Study',
  'Other',
];

function normalizeCategory(raw?: string): ItemCategory {
  if (!raw) return 'Other';
  const match = VALID_CATEGORIES.find(
    (cat) => cat.toLowerCase() === raw.trim().toLowerCase()
  );
  return match ?? 'Other';
}

export async function analyzeLostItemImage(
  imageBase64: string,
  imageMimeType: string
): Promise<VisionMetadata> {
  const ai = getAiClient();

  const cleanBase64 = imageBase64.includes(',')
    ? imageBase64.split(',')[1]
    : imageBase64;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: imageMimeType || 'image/jpeg',
            data: cleanBase64,
          },
        },
        {
          text: [
            'Analyze this lost-item photo for a campus Lost & Found semantic search engine.',
            'Identify the object type, primary and secondary colors, materials, visible brand/text/stickers/markings, and functional category.',
            'Return concise, accurate metadata that can be appended directly to a user search query to improve match relevance.',
          ].join(' '),
        },
      ],
    },
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          visualSummary: {
            type: Type.STRING,
            description:
              'A concise 1-sentence visual description of the item in the image.',
          },
          detectedCategory: {
            type: Type.STRING,
            description:
              'Best matching category from: Bags & Packs, Electronics, Keys & IDs, Drinkware, Eyewear & Apparel, Books & Study, Other.',
          },
          visualAttributes: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              '4 to 6 short visual descriptors (color, material, accessories, markings).',
          },
          appendedSearchClause: {
            type: Type.STRING,
            description:
              'Compact descriptive phrase summarizing the item appearance to append to the search query.',
          },
        },
        required: [
          'visualSummary',
          'detectedCategory',
          'visualAttributes',
          'appendedSearchClause',
        ],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    visualSummary?: string;
    detectedCategory?: string;
    visualAttributes?: string[];
    appendedSearchClause?: string;
  };

  return {
    visualSummary:
      parsed.visualSummary || 'Visual item detected from uploaded photo.',
    detectedCategory: normalizeCategory(parsed.detectedCategory),
    visualAttributes: Array.isArray(parsed.visualAttributes)
      ? parsed.visualAttributes.slice(0, 6)
      : [],
    appendedSearchClause:
      parsed.appendedSearchClause ||
      parsed.visualSummary ||
      'visually matched item',
  };
}

export async function performSemanticMatch(params: {
  query: string;
  items: FoundItem[];
  imageBase64?: string;
  imageMimeType?: string;
  existingVisionMetadata?: VisionMetadata | null;
}): Promise<SemanticSearchResponse> {
  const {
    query,
    items,
    imageBase64,
    imageMimeType,
    existingVisionMetadata,
  } = params;

  const trimmedQuery = query.trim();
  let visionMetadata: VisionMetadata | null = existingVisionMetadata ?? null;

  if (imageBase64 && !visionMetadata) {
    visionMetadata = await analyzeLostItemImage(
      imageBase64,
      imageMimeType || 'image/jpeg'
    );
  }

  const enrichedQuery = visionMetadata
    ? trimmedQuery
      ? `${trimmedQuery} — Visual metadata from photo: ${visionMetadata.appendedSearchClause} (${visionMetadata.visualAttributes.join(', ')})`
      : `Visual search from uploaded photo: ${visionMetadata.appendedSearchClause} (${visionMetadata.visualAttributes.join(', ')})`
    : trimmedQuery;

  if (!enrichedQuery) {
    throw new Error('Provide a lost-item description or upload a photo.');
  }

  const ai = getAiClient();

  const catalogPayload = items.map((item) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    color: item.color,
    brandOrMarks: item.brandOrMarks,
    description: item.description,
    locationFound: item.locationFound,
    dateFound: item.dateFound,
    status: item.status,
  }));

  const textPrompt = [
    'You are the semantic matching engine for a university Campus Lost & Found portal.',
    'Compare the user lost-item query (plus any attached photo and extracted visual metadata) against the found-items database using SEMANTIC SIMILARITY, functional equivalence, color/material synonyms, and campus context — NOT exact keyword matching.',
    'Examples of semantic matches to reward:',
    '- "black backpack" matches "Charcoal Slim Laptop Commuter Bag" (ballistic nylon backpack with padded sleeve).',
    '- "AirPods with clip" matches "White Wireless Earbuds in Gray Silicone Sleeve" with metal clip.',
    '- "navy Hydro Flask" matches "Slate-Blue Vacuum Insulated Flask".',
    '- "reading glasses" matches "Tortoiseshell Acetate Eyeglasses & Felt Pouch".',
    'Score every plausible item from 0 to 100. Only include items with similarityScore >= 25, sorted highest to lowest.',
    '',
    `User original text query: "${trimmedQuery || '(none — image-only query)'}"`,
    `Enriched search query (with vision metadata if applicable): "${enrichedQuery}"`,
    '',
    `Found Items Database (${catalogPayload.length} items):`,
    JSON.stringify(catalogPayload, null, 2),
  ].join('\n');

  const parts: Array<
    | { text: string }
    | { inlineData: { mimeType: string; data: string } }
  > = [];

  if (imageBase64) {
    const cleanBase64 = imageBase64.includes(',')
      ? imageBase64.split(',')[1]
      : imageBase64;
    parts.push({
      inlineData: {
        mimeType: imageMimeType || 'image/jpeg',
        data: cleanBase64,
      },
    });
  }
  parts.push({ text: textPrompt });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: { parts },
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          queryInterpretation: {
            type: Type.STRING,
            description:
              'Brief 1-sentence explanation of how the query and any photo details were interpreted semantically.',
          },
          matches: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                itemId: {
                  type: Type.STRING,
                  description: 'Exact ID of the matching found item (e.g. LF-2310).',
                },
                similarityScore: {
                  type: Type.INTEGER,
                  description: 'Semantic & visual similarity score from 0 to 100.',
                },
                matchStrength: {
                  type: Type.STRING,
                  description:
                    'One of: Strong Match, Possible Match, Related Item.',
                },
                reasoning: {
                  type: Type.STRING,
                  description:
                    '1-2 clear sentences explaining the semantic/visual overlap even when wording differs.',
                },
                matchedAttributes: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2 to 4 short shared conceptual or visual attributes.',
                },
              },
              required: [
                'itemId',
                'similarityScore',
                'matchStrength',
                'reasoning',
                'matchedAttributes',
              ],
            },
          },
        },
        required: ['queryInterpretation', 'matches'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    queryInterpretation?: string;
    matches?: Array<{
      itemId: string;
      similarityScore: number;
      matchStrength: string;
      reasoning: string;
      matchedAttributes?: string[];
    }>;
  };

  const itemMap = new Map(items.map((it) => [it.id, it]));
  const rankedMatches: SemanticMatch[] = [];

  for (const raw of parsed.matches ?? []) {
    const matchedItem = itemMap.get(raw.itemId);
    if (!matchedItem) continue;
    const score = Math.max(0, Math.min(100, Math.round(raw.similarityScore)));
    if (score < 25) continue;

    const strength: SemanticMatch['matchStrength'] =
      score >= 75
        ? 'Strong Match'
        : score >= 50
          ? 'Possible Match'
          : 'Related Item';

    rankedMatches.push({
      itemId: raw.itemId,
      similarityScore: score,
      matchStrength: strength,
      reasoning: raw.reasoning,
      matchedAttributes: Array.isArray(raw.matchedAttributes)
        ? raw.matchedAttributes.slice(0, 4)
        : [],
      item: matchedItem,
    });
  }

  rankedMatches.sort((a, b) => b.similarityScore - a.similarityScore);

  return {
    originalQuery: trimmedQuery,
    enrichedQuery,
    visionMetadata,
    queryInterpretation:
      parsed.queryInterpretation ||
      'Evaluated semantic, functional, and visual similarity across all campus intake records.',
    matches: rankedMatches,
  };
}

export async function verifyOwnershipTruth(params: {
  item: ServerFoundItem;
  verificationAnswer: string;
}): Promise<{ verified: boolean; reason: string }> {
  const { item, verificationAnswer } = params;
  const ai = getAiClient();

  const prompt = [
    'You are the Campus Lost & Found ownership verification officer.',
    'A user selected "Yes, it\'s mine" for a found item and provided an answer to verify they are speaking the truth.',
    'Compare their verification answer against the PRIVATE ground-truth record below.',
    'Verification rules:',
    '- Approve (verified: true) if the user accurately identifies at least one concrete physical/content detail from the private verification record (accept reasonable synonyms, abbreviations, or paraphrasing, e.g. "USB stick/adapter" for "USB-A adapter", "carabiner" for "brass clip", "MK" for "M.K.").',
    '- Reject (verified: false) if the user gives vague guesses ("it is mine", "looks like mine", "normal bag"), contradicts the actual item (wrong color, wrong stickers, wrong pocket contents), or gives irrelevant/nonsensical text.',
    '- NEVER reveal the exact secret details in your reason if verified is false! Just politely explain that the detail did not match the intake record and invite them to try another detail or pick "No, it\'s not mine".',
    '',
    `Item Title: ${item.title}`,
    `Verification Question Asked: ${item.verificationQuestion}`,
    `PRIVATE Ground-Truth Verification Record: ${item.hiddenVerificationFact}`,
    `Claimant Answer: "${verificationAnswer.trim()}"`,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          verified: {
            type: Type.BOOLEAN,
            description:
              'True only if the claimant accurately proved ownership against the ground-truth record.',
          },
          reason: {
            type: Type.STRING,
            description:
              '1 concise sentence confirming verification or explaining politely why it could not be verified without leaking hidden facts.',
          },
        },
        required: ['verified', 'reason'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    verified?: boolean;
    reason?: string;
  };

  return {
    verified: Boolean(parsed.verified),
    reason:
      parsed.reason ||
      (parsed.verified
        ? 'Your identifying detail matches our intake record.'
        : 'That detail did not match our intake verification record.'),
  };
}

export async function replyInScopedFinderChat(params: {
  item: ServerFoundItem;
  history: ChatMessage[];
  userMessage: string;
}): Promise<{ topicAllowed: boolean; reply: string }> {
  const { item, history, userMessage } = params;
  const ai = getAiClient();

  const transcript = history
    .map((m) => `${m.sender.toUpperCase()}: ${m.text}`)
    .join('\n');

  const prompt = [
    `You are ${item.finderName}, the person/staff member who found item ${item.id} (${item.title}).`,
    'You are speaking in a strictly scoped Lost & Found handoff chat with the verified owner.',
    'STRICT TOPIC POLICY:',
    '- You may ONLY answer questions about: (1) the LOCATION of the item (where it was found, exact spot, which campus pickup desk holds it, desk room/hours) and (2) the PHYSICAL DESCRIPTION of the item (condition, color, size, pockets, marks, attachments).',
    '- If the user asks about ANYTHING else (personal contact info, phone numbers/socials, off-campus meetups, small talk, jokes, general knowledge, coding, homework, unrelated requests), set topicAllowed = false and respond briefly that this chat is restricted solely to the item’s location and physical description.',
    '- Keep replies concise, practical, and factual (1–2 sentences) based only on the facts below.',
    '',
    'Item Facts:',
    `- Title: ${item.title}`,
    `- Color & Marks: ${item.color} | ${item.brandOrMarks}`,
    `- Description: ${item.description}`,
    `- Private Physical Details (safe to share now that owner is verified): ${item.hiddenVerificationFact}`,
    `- Exact Location & Pickup Desk: ${item.exactLocationNote}`,
    `- Assigned Desk: ${item.dropoffDesk}`,
    '',
    transcript ? `Conversation so far:\n${transcript}\n` : '',
    `Latest owner message: "${userMessage.trim()}"`,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topicAllowed: {
            type: Type.BOOLEAN,
            description:
              'True only if the user message pertains to the item location, pickup desk, or physical description.',
          },
          reply: {
            type: Type.STRING,
            description:
              'Concise 1-2 sentence reply from the finder, or polite policy refusal if topicAllowed is false.',
          },
        },
        required: ['topicAllowed', 'reply'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    topicAllowed?: boolean;
    reply?: string;
  };

  const allowed = parsed.topicAllowed !== false;
  return {
    topicAllowed: allowed,
    reply:
      parsed.reply ||
      (allowed
        ? `It was recovered at ${item.locationFound} and is currently held at ${item.dropoffDesk}.`
        : 'This chat is limited strictly to the item’s location and physical description.'),
  };
}
