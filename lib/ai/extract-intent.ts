// import openai from '@/lib/openai';

// // TypeScript interface (for type safety in our code)
// export interface ExtractedIntent {
//     intentType?: 'product_search' | 'style_advice' | 'general_chat';
//     colors?: string[];              
//     styleVibes?: string[];          
//     category?: string;              
//     maxPrice?: number;
//     gender?: 'mens' | 'womens' | 'unisex'; 
//     material?: string;              
//     brand?: string;                 
//     fit?: string;                   
//     pattern?: string;               
//     season?: string;                
//     occasion?: string;             
// }

// const intentExtractionSchema = {
//     name: 'extract_search_intent',
//     description: 'Extract structured fashion search preferences from a natural language query',
//     parameters: {
//         type: 'object',
//         properties: {
//             intentType: {
//                 type: 'string',
//                 enum: ['product_search', 'style_advice', 'general_chat'],
//                 description: `Classify user's primary goal:
//                 - "product_search": User wants to FIND/BUY items (e.g., "show me red dresses", "nike shoes under $100")
//                 - "style_advice": User wants STYLING TIPS (e.g., "how to wear black jeans?", "what goes with this?", "help me style")
//                 - "general_chat": Greetings, off-topic, or unclear (e.g., "hi", "how are you", "tell me a joke")`
//             },
//             colors: {
//                 type: 'array',
//                 items: { type: 'string' },
//                 description: 'Color keywords mentioned (e.g., "black", "navy", "red"). Extract broad color families, not specific shades.'
//             },
//             styleVibes: {
//                 type: 'array',
//                 items: { type: 'string' },
//                 description: 'Style aesthetics like "minimal", "bold", "vintage", "casual", "elegant", "streetwear", "preppy", "bohemian"'
//             },
//             category: {
//                 type: 'string',
//                 description: 'Product category/type (e.g., "hoodie", "dress", "shoes", "jacket", "pants")'
//             },
//             maxPrice: {
//                 type: 'number',
//                 description: 'Maximum price in dollars. Extract from phrases like "under $100", "for $50", "less than $200". If user says "around $X", treat as maxPrice.'
//             },
//             gender: {
//                 type: 'string',
//                 enum: ['mens', 'womens', 'unisex'],
//                 description: 'Target demographic. Extract from "mens", "womens", "men\'s", "women\'s", "unisex", "boys", "girls". Default to unisex if ambiguous.'
//             },
//             material: {
//                 type: 'string',
//                 description: 'Fabric or material type if mentioned (e.g., "cotton", "leather", "denim", "wool", "silk")'
//             },
//             brand: {
//                 type: 'string',
//                 description: 'Brand name if specified (e.g., "Nike", "Zara", "Adidas", "H&M")'
//             },
//             fit: {
//                 type: 'string',
//                 description: 'Fit style if mentioned (e.g., "oversized", "fitted", "slim", "relaxed", "loose", "tight")'
//             },
//             pattern: {
//                 type: 'string',
//                 description: 'Pattern type if specified (e.g., "striped", "floral", "polka dot", "graphic", "solid", "plaid")'
//             },
//             season: {
//                 type: 'string',
//                 description: 'Season or weather context (e.g., "winter", "summer", "fall", "spring", "all-season")'
//             },
//             occasion: {
//                 type: 'string',
//                 description: 'Use case or event (e.g., "wedding", "gym", "work", "casual", "formal", "party", "vacation")'
//             }
//         },
//         required: ['intentType']
//     }
// }

// export async function extractIntent(query: string): Promise<ExtractedIntent> {
//     try {
//         const response = await openai.chat.completions.create({
//             model: 'gpt-4o-mini',
//             messages: [
//                 {role: 'system', content: 'You are a fashion search assistant that extracts structured data.'},
//                 {role: 'user', content: query}
//             ],
//             tools: [{type: 'function', function: intentExtractionSchema}],
//             tool_choice: 'auto'
//         });
        
//         const message = response.choices[0]?.message;
        
//         if (!message?.tool_calls || message.tool_calls.length === 0) {
//             return {};
//         }
        
//         const toolCall = message.tool_calls[0];
//         if (toolCall.type === 'function') {
//             const extractedData = JSON.parse(toolCall.function.arguments);
//             return extractedData as ExtractedIntent;
//         }
        
//         return {};
        
//     } catch (error) {
//         console.error("Error during intent extraction:", error);
//         return {};
//     }
// }
