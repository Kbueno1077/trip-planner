import { aj, checkRequest } from "@/arcject/config";
import { finalPrompt } from "@/data/finalPrompt";
import { NextRequest, NextResponse } from "next/server";

import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, generateObject } from "ai";
import { tripPlanSchema } from "./structuredData";
import { v4 } from "uuid";

export async function POST(req: NextRequest) {
  try {
    const blocked = await checkRequest(aj, req, 5);
    if (blocked) {
      return NextResponse.json({ message: blocked.message }, { status: blocked.status });
    }

    const body = await req.json();
    const messages = body?.messages ?? [];

    // For final trip plan generation with structured output
    const result = await generateObject({
      model: openai("gpt-4o-mini"), // Fixed model name
      schema: tripPlanSchema,
      system: finalPrompt,
      messages: convertToModelMessages(messages, {
        ignoreIncompleteToolCalls: true,
      }),
    });

    return NextResponse.json({
      trip_plan: { ...result.object.trip_plan, id: v4() },
    });
  } catch (error: unknown) {
    console.error("Error in Generate Trip route:", error);
    return NextResponse.json(
      {
        error: String(error),
        message: "Sorry, something went wrong. Please try again.",
      },
      { status: 500 },
    );
  }
}
