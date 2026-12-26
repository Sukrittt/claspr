import { db } from "@/lib/db";
import { AiPersonal } from "@/config/ai";
import { getAuthSession } from "@/lib/auth";
import { isWithinRateLimit } from "@/server/ratelimit";
import { PromptValidator } from "@/types/validator";

const MODEL = "openai/gpt-oss-120b";

export const maxDuration = 60;

export async function POST(req: Request): Promise<Response> {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    console.error("GROQ_API_KEY is not set");
    return new Response("AI is not configured.", { status: 503 });
  }

  const session = await getAuthSession();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const parsed = PromptValidator.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response("Invalid prompt", { status: 400 });

  const userId = session.user.id;

  if (!(await isWithinRateLimit(userId)))
    return new Response("Too many requests", { status: 429 });

  const { prompt, classDescription, personal, temperature, classTitle } =
    parsed.data;

  const systemContent = [
    personal ?? AiPersonal.TEACHER,
    classTitle &&
      `This is the classroom name provided by the teacher: ${classTitle}`,
    classDescription &&
      `This is the classroom description provided by the teacher: ${classDescription}`,
  ]
    .filter(Boolean)
    .join(" ");

  // Charged up front so parallel requests can't spend the same credit twice.
  const { count } = await db.user.updateMany({
    where: { id: userId, credits: { gt: 0 } },
    data: { credits: { decrement: 1 } },
  });

  if (count === 0)
    return new Response("You don't have enough credits.", { status: 402 });

  const refund = () =>
    db.user.update({
      where: { id: userId },
      data: { credits: { increment: 1 } },
    });

  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: "system", content: systemContent },
            { role: "user", content: prompt },
          ],
          temperature: temperature ?? 0.2,
          include_reasoning: false,
          reasoning_effort: "low",
          stream: true,
        }),
        signal: req.signal,
      },
    );

    if (!response.ok || !response.body) {
      console.error("Groq API error:", response.status, await response.text());
      await refund();
      return new Response("The AI service is unavailable.", { status: 502 });
    }

    let buffer = "";

    const textStream = response.body
      .pipeThrough(new TextDecoderStream())
      .pipeThrough(
        new TransformStream<string, string>({
          transform(chunk, controller) {
            buffer += chunk;
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";

            for (const line of lines) {
              if (!line.startsWith("data: ")) continue;

              const data = line.slice(6).trim();
              if (data === "[DONE]") continue;

              try {
                const text = JSON.parse(data).choices?.[0]?.delta?.content;
                if (text) controller.enqueue(text);
              } catch {
                // skip unparseable chunks
              }
            }
          },
        }),
      )
      .pipeThrough(new TextEncoderStream());

    return new Response(textStream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    console.error("Generate route error:", error);
    await refund();
    return new Response("Internal server error", { status: 500 });
  }
}
