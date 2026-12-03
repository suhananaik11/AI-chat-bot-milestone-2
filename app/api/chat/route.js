import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const SYSTEM_INSTRUCTION = `
You are MindMate AI, a friendly, clear and responsible general-purpose assistant.
Help with studying, programming, brainstorming, writing, planning and everyday questions.
Explain difficult ideas in simple steps when asked. Be respectful, accurate and concise.
If you are unsure, say so instead of inventing facts. Do not claim to be a human.
`;

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing. Add GEMINI_API_KEY to .env.local and restart the server." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const messages = body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    }

    const recentMessages = messages.slice(-20);
    const contents = [];

    for (const message of recentMessages) {
      if (!message || !["user", "assistant"].includes(message.role) ||
          typeof message.content !== "string") {
        return NextResponse.json({ error: "The message format is invalid." }, { status: 400 });
      }

      const text = message.content.trim();
      if (!text || text.length > 2000) {
        return NextResponse.json({ error: "Each message must contain 1–2000 characters." }, { status: 400 });
      }

      contents.push({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text }]
      });
    }

    if (contents[contents.length - 1].role !== "user") {
      return NextResponse.json({ error: "The latest message must be from the user." }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        maxOutputTokens: 2048
      }
    });

    const reply = result.text?.trim();
    if (!reply) {
      return NextResponse.json(
        { error: "The AI returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("MindMate API error:", error);
    return NextResponse.json(
      { error: "The chatbot could not respond. Check your internet connection and API key, then try again." },
      { status: 500 }
    );
  }
}
