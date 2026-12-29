import { checkRequest, placesProtection } from "@/arcject/config";
import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const BASE_URL = "https://places.googleapis.com/v1/places:searchText";

  const headers = {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": process.env.GOOGLE_MAPS_API_KEY,
    "X-Goog-FieldMask":
      "places.photos.name",
  };

  try {
    const blocked = await checkRequest(placesProtection, request, 1);
    if (blocked) {
      return NextResponse.json({ message: blocked.message }, { status: blocked.status });
    }

    const { placeName } = await request.json();
    if (typeof placeName !== "string" || !placeName.trim()) {
      return NextResponse.json({ photo: null }, { status: 400 });
    }

    const result = await axios.post(
      BASE_URL,
      {
        textQuery: placeName,
        maxResultCount: 5,
      },
      { headers },
    );

    if (!result.data.places || result.data.places.length === 0) {
      return NextResponse.json({
        photo: null,
      });
    }

    const placeRefName = result.data.places[0]?.photos?.[0]?.name;

    if (!placeRefName) {
      return NextResponse.json({
        photo: null,
      });
    }

    const media = await axios.get<{ photoUri?: string }>(
      `https://places.googleapis.com/v1/${placeRefName}/media`,
      {
        headers: { "X-Goog-Api-Key": process.env.GOOGLE_MAPS_API_KEY },
        params: { maxHeightPx: 1000, maxWidthPx: 1000, skipHttpRedirect: true },
      },
    );
    return NextResponse.json({ photo: media.data.photoUri ?? null });
  } catch (error) {
    console.error(
      "Google place photo lookup failed:",
      axios.isAxiosError(error) ? error.response?.status ?? error.code : error,
    );
    return NextResponse.json(
      { error: "Failed to fetch place details" },
      { status: 500 },
    );
  }
}
