import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function fallbackAds(product: string, platform: string) {
  return [
    `🔥 Upgrade your setup with the ${product}!
Perfect for ${platform} shoppers who love smart tech.
Shop now and power up your lifestyle.
#electroaccesshub #ElectronicsAccessories #TechDeals`,

    `⚡ Looking for quality tech?
The ${product} delivers performance, style, and value.
Order today while stock lasts.
#electroaccesshub #GadgetStore #OnlineShopping`,

    `🚀 Tech that makes life easier!
Get the ${product} today and enjoy next-level convenience.
Tap to shop now.
#electroaccesshub #TechDeals #ElectronicsAccessories`
  ];
}

export async function POST(req: Request) {
  try {
    const { product, platform } = await req.json();

    if (!product) {
      return NextResponse.json(
        { error: "Product name is required" },
        { status: 400 }
      );
    }

    const prompt = `
Create 3 UNIQUE ${platform} ads for "${product}".
Make each one different in tone and structure.
End each ad with relevant tech hashtags only.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.9,
      max_tokens: 300,
    });

    const text = completion.choices[0].message.content || "";
    const ads = text.split("###").map((a) => a.trim());

    return NextResponse.json({ ads });
  } catch (error: any) {
    console.error("OpenAI quota exceeded, using fallback.");

    return NextResponse.json({
      ads: fallbackAds("your product", "social media"),
      warning: "AI quota exceeded – fallback ads used",
    });
  }
}
