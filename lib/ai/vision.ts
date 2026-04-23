import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';

export interface GarmentDescription {
  garment_type: string;        // e.g. "maxi dress", "polo shirt", "chelsea boots"
  colours: string[];           // dominant colours in plain English, e.g. ["olive green", "cream"]
  style_category: string;      // one of: "casual", "smart casual", "formal", "activewear", "streetwear", "evening"
  key_attributes: string[];    // fabric appearance, silhouette, pattern, fit — only what is visually confirmable
}

const garmentSchema = z.object({
  garment_type: z.string().describe(
    'The specific garment type, e.g. "maxi dress", "polo shirt", "chelsea boots". ' +
    'Use "unknown" if the image contains no clothing at all.'
  ),
  colours: z.array(z.string()).describe(
    'Dominant colours in plain English, e.g. ["olive green", "cream"]. ' +
    'Return an empty array if garment_type is "unknown".'
  ),
  style_category: z.enum(['casual', 'smart casual', 'formal', 'activewear', 'streetwear', 'evening']).describe(
    'Overall style classification. Choose the closest match from the allowed values.'
  ),
  key_attributes: z.array(z.string()).describe(
    'Visually observable properties only: silhouette, fit, pattern, texture, hemline, neckline, etc. ' +
    'Do NOT infer material from brand name or price — only describe what is directly visible. ' +
    'Return an empty array if garment_type is "unknown".'
  ),
});

const FALLBACK: GarmentDescription = {
  garment_type: 'unknown',
  colours: [],
  style_category: 'casual',
  key_attributes: [],
};

const SYSTEM_PROMPT =
  'You are a fashion analysis assistant. Examine the provided image and return a structured garment description. ' +
  'If the image does not contain any clothing, set garment_type to "unknown" and return empty arrays for colours and key_attributes. ' +
  'Never infer material, brand, or price tier from context — describe only what is visually present in the image.';

export async function extractGarmentDescription(
  input: { url: string } | { base64: string; mimeType: string }
): Promise<GarmentDescription> {
  const imagePart =
    'url' in input
      ? ({ type: 'image' as const, image: input.url })
      : ({ type: 'image' as const, image: input.base64, mimeType: input.mimeType });

  try {
    const { object } = await generateObject({
      model: openai('gpt-4o-mini'),
      schema: garmentSchema,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            imagePart,
            { type: 'text' as const, text: 'Analyse this image and return the garment description.' },
          ],
        },
      ],
    });

    if (object.garment_type === 'unknown') {
      return FALLBACK;
    }

    return object;
  } catch {
    return FALLBACK;
  }
}
