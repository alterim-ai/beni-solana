import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  S3Client,
  PutObjectCommand,
  ObjectCannedACL,
} from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Modality } from "@google/genai";

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY || "AIzaSyDy_dtGtGCvv10HAa6ibEwqr45xEg6onvg"
);

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "AKIAZQ3DOZN3KXSUWUOL",
    secretAccessKey:
      process.env.AWS_SECRET_ACCESS_KEY ||
      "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",
  },
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("image") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    // Convert file to base64 for Gemini processing
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString("base64");

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

    const promptText = `Analyze this character image and create a bust profile image (head and shoulders) of this character. Focus on:
    1. Character's facial features (eyes, nose, mouth, facial structure, skin tone)
    2. Hair style, color, and texture details
    3. Clothing/outfit visible in the upper torso area
    4. Art style (anime, realistic, cartoon, etc.)
    5. Lighting and mood that would work well for a profile portrait
    6. The character should face forward with a neutral or slight smile expression.
    `;
    const ai = new GoogleGenAI({
      apiKey:
        process.env.GEMINI_API_KEY || "AIzaSyBc262ikgufKjIEgRJiKbEUZoIGzIuqQMQ",
    });

    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: file.type,
      },
    };

    const prompt = [
      { text: promptText },
      {
        inlineData: {
          mimeType: "image/png",
          data: base64Image,
        },
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image-preview",
      contents: prompt,
    });

    //@ts-ignore
    for (const part of response.candidates[0].content.parts) {
      if (part.text) {
        console.log(part.text);
      } else if (part.inlineData) {
        const imageData = part.inlineData.data;
        const buffer = Buffer.from(imageData!, "base64");
        const timestamp = Date.now();
        const fileName = `companion-${timestamp}-${file.name}`;

        // Upload original image to S3
        const uploadParams = {
          Bucket: process.env.AWS_S3_BUCKET || "alterim-beni-dev",
          Key: fileName,
          Body: buffer,
          ContentType: file.type,
          ACL: ObjectCannedACL.public_read,
        };

        await s3Client.send(new PutObjectCommand(uploadParams));

        // Generate S3 URL
        const imageUrl = `https://${uploadParams.Bucket}.s3.${
          process.env.AWS_REGION || "us-east-1"
        }.amazonaws.com/${fileName}`;

        return NextResponse.json({
          success: true,
          characterDescription: "desc",
          imageUrl,
          fileName,
        });
        console.log("Image saved as gemini-native-image.png");
      }
    }

    // For now, we'll generate a text description and save the original image to S3
    // In a real implementation, you'd use the description with an image generation service

    // Generate unique filename
  } catch (error) {
    console.error("Error creating companion:", error);
    return NextResponse.json(
      { error: "Failed to create companion" },
      { status: 500 }
    );
  }
}
