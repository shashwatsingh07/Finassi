import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { FILE_UPLOAD, AI_CONSTANTS, ERROR_MESSAGES } from "@/constants";

const analyzeReceiptSchema = z.object({
  fileData: z.string().min(1, "File data is required"),
  mimeType: z.string().min(1, "MIME type is required"),
  fileName: z.string().optional(),
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key not configured" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { fileData, mimeType, fileName } = analyzeReceiptSchema.parse(body);

    // Check file size
    if (fileData.length > FILE_UPLOAD.MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.FILE_TOO_LARGE },
        { status: 400 }
      );
    }

    // Validate file type using constant
    if (
      !(FILE_UPLOAD.SUPPORTED_FILE_TYPES as readonly string[]).includes(
        mimeType
      )
    ) {
      return NextResponse.json(
        { error: ERROR_MESSAGES.INVALID_FILE_TYPE },
        { status: 400 }
      );
    }

    // Initialize Gemini model with vision capabilities
    const model = genAI.getGenerativeModel({
      model: AI_CONSTANTS.GEMINI_MODEL,
    });

    // AI prompt for receipt analysis - works with both images and PDFs
    const prompt = `
Analyze this receipt (image or PDF) and extract the following information in JSON format:

{
  "amount": number (total amount paid, just the number without currency symbol),
  "description": string (merchant/store name or main item description, max ${
    AI_CONSTANTS.MAX_DESCRIPTION_LENGTH
  } chars),
  "date": string (date in YYYY-MM-DD format, use today's date if not found),
  "type": "EXPENSE" (always EXPENSE for receipts),
  "suggestedCategory": string (suggest one of: "Food & Dining", "Transportation", "Shopping", "Entertainment", "Bills & Utilities", "Healthcare", "Education", "Travel", "Other")
}

Rules:
- Extract the TOTAL amount paid (not individual item prices)
- Use the merchant/store name as description
- If date is unclear, use today's date (${
      new Date().toISOString().split("T")[0]
    })
- Suggest the most appropriate category based on the receipt content
- Return ONLY valid JSON, no additional text or formatting
- If you cannot extract clear information, use reasonable defaults
`;

    // Convert base64 to the format expected by Gemini
    const base64Data = fileData.includes(",")
      ? fileData.split(",")[1]
      : fileData;

    const filePart = {
      inlineData: {
        data: base64Data,
        mimeType: mimeType,
      },
    };

    // Analyze the file with Gemini
    const result = await model.generateContent([prompt, filePart]);
    const response = result.response;
    const analysisResult = response.text();

    // Parse the JSON response
    let extractedData;
    try {
      // Clean the response text to extract JSON
      const jsonStart = analysisResult.indexOf("{");
      const jsonEnd = analysisResult.lastIndexOf("}") + 1;

      if (jsonStart === -1 || jsonEnd === 0) {
        throw new Error("No JSON found in response");
      }

      const jsonText = analysisResult.slice(jsonStart, jsonEnd);
      extractedData = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Error parsing Gemini response:", parseError);
      console.error("Raw response:", analysisResult);

      return NextResponse.json(
        {
          error:
            "Could not extract receipt data. Please try with a clearer image.",
        },
        { status: 400 }
      );
    }

    // Validate and clean extracted data
    const validatedData = {
      amount: Math.abs(Number(extractedData.amount)) || 0,
      description: String(
        extractedData.description || AI_CONSTANTS.DEFAULT_DESCRIPTION
      ).slice(0, AI_CONSTANTS.MAX_DESCRIPTION_LENGTH),
      date: extractedData.date || new Date().toISOString().split("T")[0],
      type: "EXPENSE" as const,
      suggestedCategory: String(
        extractedData.suggestedCategory || AI_CONSTANTS.DEFAULT_CATEGORY
      ),
    };

    // Ensure date is valid
    if (isNaN(Date.parse(validatedData.date))) {
      validatedData.date = new Date().toISOString().split("T")[0];
    }

    return NextResponse.json({
      success: true,
      data: validatedData,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid file data", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error analyzing receipt:", error);
    return NextResponse.json(
      { error: "Failed to analyze receipt. Please try again." },
      { status: 500 }
    );
  }
}
