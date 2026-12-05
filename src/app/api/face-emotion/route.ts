import { NextResponse } from "next/server";
import { mockFaceEmotion } from "@/lib/mock-inference";

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("video");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Missing video file under field `video`." },
      { status: 400 },
    );
  }

  // TODO: replace with real EmoAffectNet / Qwen2.5-VL / ViT / Swin-FER inference
  const result = mockFaceEmotion(file.name, file.size);
  return NextResponse.json(result);
}
