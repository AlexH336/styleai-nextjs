// Manual test script — run with: npx tsx lib/ai/vision.test.ts
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { extractGarmentDescription } from './vision';

interface TestCase {
  label: string;
  url: string;
}

const tests: TestCase[] = [
  // ── Clothing: product thumbnails from search_cache ────────────────────────
  {
    label: 'Mini dress (Edikted Reena Mini Dress)',
    url: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcT81jJQ6ERO_WKf2oc4pPTUSqFczM8k_aiPvB7AenJmOVchbU3YRlrJVOl0B1kuxh91JMbulxm-hZLm9EbgGd-WKAdieeH1HNvrKG3gTOCVYTOrFocoYWycDw',
  },
  {
    label: 'Zip-up hoodie womens (Duluth Trading Co. Full-Zip)',
    url: 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcS-sIq2ujJzw03I2AHc9Ru4MiepVyftijM-S9f4F6u5nztKSgppiC2LKiZftxS_msTkgisT8Dtxk2WIDAcUhD3RGZrzvzMl1UZ-8PhgzYo3Mi_mn0Sd1tyw',
  },
  {
    label: 'Hoodie mens oversized (Gap Heavyweight Oversized Hoodie)',
    url: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRT3jaXUn2-Zdoz3sTFbatvvz0tHL_8ddHQGIJXpWTNSN11nnE7JjoF5-Ew_UT5p-tXPaTtSRYhFZ_N0xlQHIWuqsA_yH5d9Mi6_PdJ6wIQIMj1jo7JJsNI994',
  },
  {
    label: 'Designer hoodie (Kill Crew Oversized Lux Hoodie)',
    url: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRmSTDBD8jVbgxZsaT6Xdpp9i52mfGhvjAiYjde1iA9NJLpR8tlEZxXX70dUzYUnxIVD29C6mYTcvUJep64pflF20GExVgb3GjHDUy1Zk-2Tu-PoH8foWRlMQ',
  },
  {
    label: 'Quarter zip mens (Zara Basic Quarter-Zip Sweatshirt)',
    url: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTH082C3xiVvb6yd0L4yOP4tzXJQuqFT-ztXWgSqQbEn_wCLi4_fDwyneSAONHmSF57jC0Xpkujc6jxvSHrteEvsCyyGKMG6l8sUVbbTz8RxzyD8MRUo1STEhU',
  },
  {
    label: 'Polo shirt mens (Men\'s Luxe Touch Polo)',
    url: 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcRWhmSUWNBHRphm3KdGL4qkkXoG51HQ7P5li8Lp_e7kYjjt1sQzpjJQRGxgKweqk0rbgu4xzHtg7zOCC-zNFR2OFiezfVZpwrOv6sz7fauuP2g_O3078qtgDhrP',
  },
  {
    label: 'Fitted rib tee womens (Old Navy Exhale Seamless Rib T-Shirt)',
    url: 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcR16ux0ZEwi7K8a1w8_zR4DOzpUNOxC7DH0M0WZqWREizhvv8LM8U9iV9eBdlN0X_FpQFTWAhtQq500os99czyHc7AaO2KJh6korF76ne4',
  },
  {
    label: 'Turtleneck sweater womens (Old Navy SoSoft Turtleneck)',
    url: 'https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcSywM86EWTUJq_DCqtxsicJGdZx5op4HU80wmibjt7OMOBHGl4_c_uheh8hd_JB4aM7b9vVZgRbu_zgIVkiuwDv-LRMecuYcp-io1ac2YwAFEbzLt38n2zAIA',
  },
  {
    label: 'Bodysuit womens (H&M Seamless Light Shape Bodysuit)',
    url: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcSO3TASYmVZtYFZgV-xu22zTmvvrSOBpfAdRLvihO4XrV-OAVbiMiTKY11LzOjqfdYwhxuHqb7YL1cQnJSusb8J-WL-B9vxAKoA12eZc05p_yL7ZdqjlCfDyQ',
  },
  {
    label: 'Cargo pants womens (Garage Women\'s Wide Cargo Pants)',
    url: 'https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcSIjfGUZmvvkZ5X9tMQMXbQKjK-iBW3cPMYfSFPoMe3kU1WHILcK0D48nhJnajUvjdKbyMaNjf4cA',
  },
  {
    label: 'Sweatpants mens (H&M Loose-Fit Sweatpants)',
    url: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTlCy3-kcZ1P3JR_tVySrtV5VAuzOcGYoPIerTvwymOZbLdgumv3pAWq8d565jCaJqdcNiWIAjx',
  },
  {
    label: 'Sport fleece joggers (DSG Men\'s Sport Fleece Joggers)',
    url: 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcRnSU31eTasWTGXrMXT3nAreoqfn-UtkeIHAaBa_W7-dELSCBs5wJX4QkG_YgUHN4Sk-8tGizA0RLjqb8VtX7gz4I8Miwy9y-AJ2AL9VSeI104Hl0yUWjwv',
  },
  {
    label: 'Slacks womens (H&M Ladies Slacks)',
    url: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcS0OWtowmpzONKGuB6AGqA_Dux-adGSfP4AiKdL6CpLdSKErZ5fKKHk3ckLrdIAnFnGemGeWGlk',
  },
  {
    label: 'Bomber jacket mens (Old Navy Water-Resistant Zip Bomber)',
    url: 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQjP3Q29E2DuOSUtB-7vs9KQi-iKCYg3tYt1uWwFoe_xE_nbhLMS-BIPbhbJRx3jy7k7l6e8wHMAS_Qxok5t2Y2BF7j9khYCPSUHaHFtLxH6nIFkEzaSPHyJQ',
  },
  {
    label: 'Loafers mens (Old Navy Faux-Leather Loafers)',
    url: 'https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQJe928jA9I15_XeBknOMzeoBatzX-Z9hUQOAbnBxiFRSH4JPAJSXmarm-vBNg_4dSQnB0bYfDe7P9K0Kz0laS4E1ytYNrMgN4rbgnOi9Sqsu80_RhkE9-X_YM',
  },
  {
    label: 'Heels womens (Betsey Johnson Mya Slingback Pumps)',
    url: 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcSIcV-w_Cy_aLuQQR39NEXnbYXwdVjkO5qiPk8sWUJq1IQJdmquMhRYpipJj0fFquZvw8fDSWUNl-DSXz8uYX3SxvPBiwikndUfNu1oUrj7QYhUhJ7XyGb4Hw',
  },
  {
    label: 'Sneakers womens (adidas Barreda Decode)',
    url: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcRUiODEBpT0hu4O5mgFF8BJAnEEbJnhn2z0Rhf8zBK-I1PFX_jJ5TbpWkYl4ZsLdXOMIam2_AFhT71LHCIBvILoqJ9aZnjDD1jT7WTColWUq2tBpSNWb_Zw',
  },
  {
    label: 'Timberland chukka boots mens',
    url: 'https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTcog8HGt--35sqJXPYDN_-YZsGFI0-oXYQBqHO7wMgv21_1zoLNau2dT8qz8EeCoyBIAGq177ngE2QN3Nkl8YcmbNXoI72BjiXZIFuBAwL-w2Ax-UxL7VHQw',
  },
  {
    label: 'Cardigan womens (lightweight open front)',
    url: 'https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcQp6tTtKU5HqD8RQBG95J-6MzVsUtuDPLN7Slz-QiXudc8rssl90QHfaeKcqaXbuWfYJZ63bCx3XjByrdO83Ptm9vFkxNatNoqb1p70tZ8pl-Bu21x9k8p6',
  },
  {
    label: 'Maxi dress colourful (Roller Rabbit Vacation Maxi)',
    url: 'https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcTnDdJgwKNiS1EJuhUVekjwEd3Ky7XfaLKJq9kuekcE-3bqwwXP6gSmKsD2wvkV1zzI4cmE7sqbBs_BakcWVA1naKdidTn-uw',
  },
  {
    label: 'Satin halter maxi dress (Lulus Satin Halter Maxi)',
    url: 'https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcQQJmocvWY55YtN4vBg1jMDV6XcuLRwtZaX91bIOPxa_DwPCA8Hw-E0Q_f3SN_tttQQqr-wO37yS29hyIjcH-bqgORULu8CMvhmN5d4-Nl_hEELCvY-KHR7qA',
  },
  // ── Lifestyle / editorial ─────────────────────────────────────────────────
  {
    label: 'Street style editorial (London Fashion Week AW25)',
    url: 'https://images.squarespace-cdn.com/content/v1/574512d92eeb81676262d877/315b55d0-04e8-4686-a4a3-8b9a2c69d9c4/London-Fashion-Week-AW25-Street-Style-Photography_Copyright-Ian-Kobylanski_%40kobyphotography_KOBY4937.jpg',
  },
  // ── Non-clothing: graceful fallback ──────────────────────────────────────
  {
    label: 'Non-clothing image — ant photo (expects garment_type: "unknown")',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a7/Camponotus_flavomarginatus_ant.jpg',
  },
];

async function run() {
  for (const [i, test] of tests.entries()) {
    console.log(`\n--- Test ${i + 1}: ${test.label} ---`);
    const result = await extractGarmentDescription({ url: test.url });
    console.log(JSON.stringify(result, null, 2));
  }
}

run().catch(console.error);
