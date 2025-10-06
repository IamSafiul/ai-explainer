import { NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    const systemPrompt = `
You are a tool that converts natural language tutorial requests into structured JSON steps.
Extract the website URL, actions, and input data from the prompt.

Output strictly in JSON with this structure:
{
  "url": "string",
  "steps": [
    {"action": "open", "target": "URL"},
    {"action": "click", "target": "button/login"},
    {"action": "type", "target": "input/username", "value": "..."},
    {"action": "type", "target": "input/password", "value": "..."},
    {"action": "submit", "target": "form"}
  ]
}
`;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
    });

    const text = completion.choices[0].message?.content ?? "{}";
    const parsed = JSON.parse(text);

    return NextResponse.json({ result: parsed });
  } catch (error: any) {
    console.error("OpenAI Error:", error);
    return NextResponse.json(
      { error: "Failed to generate tutorial steps" },
      { status: 500 }
    );
  }
}
