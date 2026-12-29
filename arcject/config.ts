import arcjet, { detectBot, shield, tokenBucket } from "@arcjet/next";

const protection = arcjet({
  key: process.env.ARCJET_KEY!,
  characteristics: ["ip.src"],
  rules: [
    shield({ mode: "LIVE" }),
    detectBot({ mode: "LIVE", allow: [] }),
  ],
});

export const aj = protection.withRule(
  tokenBucket({ mode: "LIVE", refillRate: 30, interval: "1d", capacity: 30 }),
);

export const placesProtection = protection.withRule(
  tokenBucket({ mode: "LIVE", refillRate: 120, interval: "1h", capacity: 120 }),
);

export async function checkRequest(
  client: typeof aj,
  request: Request,
  requested: number,
) {
  const decision = await client.protect(request, { requested });
  if (decision.isErrored()) {
    console.error("Arcjet request check failed:", decision.reason);
    return { status: 503, message: "The demo is temporarily unavailable. Please try again later." };
  }
  if (decision.isDenied()) {
    return decision.reason.isRateLimit()
      ? { status: 429, message: "You’ve reached the demo’s request limit. Please try again later." }
      : { status: 403, message: "This request was blocked." };
  }
}
