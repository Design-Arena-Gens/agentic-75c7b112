import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      {
        error: "OPENAI_API_KEY is not configured on the server."
      },
      { status: 500 }
    );
  }

  const body = await request.json();
  const { messages } = body as {
    messages?: Array<{ role: "system" | "user" | "assistant"; content: string }>;
  };

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "Messages array is required." },
      { status: 400 }
    );
  }

  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.7,
      max_tokens: 600,
      messages: [
        {
          role: "system",
          content:
            "You are an affable AI assistant that responds with clear, actionable, and concise answers."
        },
        ...messages.map((message) => ({
          role: message.role,
          content: message.content
        }))
      ]
    });

    const assistantMessage =
      completion.choices[0]?.message?.content ??
      "I'm sorry, I wasn't able to generate a response.";

    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    console.error("[chat]", error);
    return NextResponse.json(
      { error: "Failed to reach the OpenAI API." },
      { status: 500 }
    );
  }
}
