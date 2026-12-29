import { openai } from "@ai-sdk/openai";
import { NextRequest } from "next/server";

import { aj, checkRequest } from "@/arcject/config";
import {
  convertToModelMessages,
  InferUITools,
  smoothStream,
  stepCountIs,
  streamText,
  tool,
  UIDataTypes,
  UIMessage,
} from "ai";
import { z } from "zod";
import { prompt } from "./_components/prompt";

const CHAT_ERROR_MESSAGE = "Trip chat couldn’t respond. Please try again.";

const tools = {
  showBudgetUI: tool({
    description:
      "Show budget selection UI to the user. Only use this when you need to ask about budget preferences.",
    inputSchema: z.object({
      message: z.string().describe("Message to display with the budget UI"),
      genUI: z.string().describe("The UI Component we are going to render"),
    }),
    execute: async ({ message }) => {
      return {
        message,
        uiType: "budget-selection",
      };
    },
  }),
  showGroupSizeUI: tool({
    description:
      "Show group size selection UI to the user. Only use this when you need to ask about group size.",
    inputSchema: z.object({
      message: z.string().describe("Message to display with the group size UI"),
      genUI: z.string().describe("The UI Component we are going to render"),
    }),
    execute: async ({ message }) => {
      return {
        message,
        uiType: "group-size-selection",
      };
    },
  }),
  showTripDurationUI: tool({
    description:
      "Show trip duration selection UI to the user. Only use this when you need to ask about trip duration.",
    inputSchema: z.object({
      message: z
        .string()
        .describe("Message to display with the trip duration UI"),
      genUI: z.string().describe("The UI Component we are going to render"),
    }),
    execute: async ({ message }) => {
      return {
        message,
        uiType: "trip-duration-selection",
      };
    },
  }),
  showInterestsUI: tool({
    description:
      "Show interests selection UI to the user. Only use this when you need to ask about travel interests and preferences.",
    inputSchema: z.object({
      message: z.string().describe("Message to display with the interests UI"),
      genUI: z.string().describe("The UI Component we are going to render"),
    }),
    execute: async ({ message }) => {
      return {
        message,
        uiType: "interests-selection",
      };
    },
  }),
  showAccommodationUI: tool({
    description:
      "Show accommodation selection UI to the user. Only use this when you need to ask about accommodation preferences.",
    inputSchema: z.object({
      message: z
        .string()
        .describe("Message to display with the accommodation UI"),
      genUI: z.string().describe("The UI Component we are going to render"),
    }),
    execute: async ({ message }) => {
      return {
        message,
        uiType: "accommodation-selection",
      };
    },
  }),
  showFinalUI: tool({
    description:
      "Show final trip generation UI to the user. Only use this when all required information has been collected.",
    inputSchema: z.object({
      message: z.string().describe("Message to display with the final UI"),
      genUI: z.string().describe("The UI Component we are going to render"),
    }),
    execute: async ({ message }) => {
      return {
        message,
        uiType: "final-trip-generation",
      };
    },
  }),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessages = UIMessage<ChatTools, UIDataTypes>;

export async function POST(req: NextRequest) {
  try {
    const blocked = await checkRequest(aj, req, 1);
    if (blocked) {
      return new Response(blocked.message, { status: blocked.status });
    }

    const body = await req.json();
    const messages = body?.messages ?? [];

    const result = streamText({
      model: openai.responses("gpt-6-luna"),
      providerOptions: {
        openai: {
          reasoningEffort: "none",
          parallelToolCalls: false,
        },
      },
      tools,
      system: prompt,
      experimental_transform: smoothStream({ chunking: "word" }),
      toolChoice: "auto",
      messages: convertToModelMessages(messages, {
        ignoreIncompleteToolCalls: true,
        tools,
      }),
      stopWhen: stepCountIs(2),
      onError({ error }) {
        console.error("OpenAI chat stream failed:", error);
      },
    });

    return result.toUIMessageStreamResponse({
      onError: () => CHAT_ERROR_MESSAGE,
    });
  } catch (error: unknown) {
    console.error("OpenAI chat request failed:", error);
    return new Response(CHAT_ERROR_MESSAGE, { status: 500 });
  }
}
