import { NextRequest, NextResponse } from "next/server";
import { groq, GROQ_MODEL, buildTripPrompt } from "@/lib/groq";
import type { TripFormData } from "@/types/trip";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const form: TripFormData = await request.json();

    if (!form.destination || !form.days || !form.numTravelers) {
      return NextResponse.json({ error: "חסרים פרטי הטיול" }, { status: 400 });
    }

    const prompt = buildTripPrompt(form);

    const stream = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        {
          role: "system",
          content: "אתה מתכנן טיולים מקצועי. החזר תמיד JSON תקני בלבד, ללא הסברים נוספים.",
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      stream: true,
      temperature: 0.7,
      max_tokens: 6000,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content ?? "";
          if (text) {
            controller.enqueue(encoder.encode(text));
          }
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Groq error:", msg);
    return NextResponse.json(
      { error: `שגיאת Groq: ${msg}` },
      { status: 500 }
    );
  }
}
