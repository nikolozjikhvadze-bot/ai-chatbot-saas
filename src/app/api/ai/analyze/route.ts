import { NextRequest, NextResponse } from "next/server";
import { Type } from "@google/genai";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { getGemini, withModelFallback, isQuotaError } from "@/lib/gemini";
import { requirePaidDbUserId, createBotForProject, NotPaidError, LimitExceededError } from "@/lib/bots";
import { ingestUploadedFiles } from "@/lib/ingest/ingest-uploaded-files";
import { checkRateLimits, rateLimitResponse } from "@/lib/rate-limits";

export const runtime = "nodejs";
export const maxDuration = 300;
const MAX_UPLOAD_BYTES = 20_000_000;
const MAX_UPLOAD_FILES = 100;

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

function extractReadableText(html: string): string {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const metaDescMatch = html.match(
    /<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["'][^>]*>/i
  );

  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const headerInfo = [
    titleMatch?.[1]?.trim() ? `Title: ${titleMatch[1].trim()}` : "",
    metaDescMatch?.[1]?.trim() ? `Description: ${metaDescMatch[1].trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `${headerInfo}\n\n${cleaned}`.trim().slice(0, 15000);
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "საჭიროა ავტორიზაცია." }, { status: 401 });
  }

  let dbUserId: string;
  try {
    dbUserId = await requirePaidDbUserId(userId);
  } catch (error: any) {
    if (error instanceof NotPaidError || error instanceof LimitExceededError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ error: "გამოწერა არ არის აქტიური." }, { status: 403 });
  }

  const rateLimit = await checkRateLimits([
    { policy: "aiAnalyzeHour", key: userId },
    { policy: "aiAnalyzeDay", key: userId },
  ]);
  if (!rateLimit.success) return rateLimitResponse(rateLimit.retryAfter);

  let createdBotId: string | null = null;

  try {
    const contentLength = Number(req.headers.get("content-length") ?? 0);
    if (Number.isFinite(contentLength) && contentLength > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "მონაცემები ძალიან დიდია." }, { status: 413 });
    }

    const formData = await req.formData();
    const title = (formData.get("title") as string | null)?.trim() || "New Project";
    const websiteUrl = (formData.get("websiteUrl") as string | null)?.trim();
    const businessType = (formData.get("businessType") as string | null) || "general";

    const botName = (formData.get("botName") as string | null)?.trim() || title;
    const welcomeMessage =
      (formData.get("welcomeMessage") as string | null)?.trim() ||
      "Hello! How can I help you today?";
    const primaryColor = (formData.get("primaryColor") as string | null)?.trim() || "#7c3aed";
    const theme = (formData.get("theme") as string | null) === "light" ? "light" : "dark";
    const rawIcon = (formData.get("launcherIcon") as string | null)?.trim() || "💬";
    const launcherIcon = rawIcon.length <= 200_000 ? rawIcon : "💬";
    const launcherShape = (formData.get("launcherShape") as string | null) || "circle";
    const position = (formData.get("position") as string | null) === "bottom-left" ? "bottom-left" : "bottom-right";

    const fileEntries = formData.getAll("files");
    const uploadedFiles = fileEntries.filter((entry) => typeof entry !== "string") as File[];

    if (!websiteUrl && uploadedFiles.length === 0) {
      return NextResponse.json(
        { error: "გთხოვთ მიუთითოთ ვებსაიტის ბმული ან ატვირთოთ ფაილები." },
        { status: 400 }
      );
    }

    if (uploadedFiles.length > 0) {
      if (
        uploadedFiles.length > MAX_UPLOAD_FILES ||
        uploadedFiles.reduce((total, file) => total + file.size, 0) > MAX_UPLOAD_BYTES
      ) {
        return NextResponse.json(
          { error: "ფაილების რაოდენობა ან ჯამური ზომა დასაშვებ ზღვარს აჭარბებს." },
          { status: 413 }
        );
      }
    }

    const botId = await createBotForProject(dbUserId, title);
    createdBotId = botId;

    await supabaseAdmin
      .from("bots")
      .update({
        welcome_message: welcomeMessage,
        widget_config: {
          botName,
          primaryColor,
          theme,
          launcherIcon,
          launcherShape,
          position,
        },
      })
      .eq("id", botId);

    let sourceInfo = "";

    if (websiteUrl) {
      try {
        const siteRes = await fetch(websiteUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
        const htmlText = await siteRes.text();
        const readableText = extractReadableText(htmlText);
        sourceInfo = `Website URL: ${websiteUrl}\nExtracted website content:\n${readableText}`;
      } catch {
        sourceInfo = `Website URL: ${websiteUrl} (Direct fetch failed; use accurate general knowledge about this website/business).`;
      }
    } else if (uploadedFiles.length > 0) {
      await ingestUploadedFiles(botId, uploadedFiles);

      const priorityFiles = uploadedFiles
        .filter(
          (f) =>
            /\.(html|htm|tsx|jsx|ts|js|md|txt|json|py|vue|svelte|css)$/i.test(f.name) &&
            !f.name.includes("node_modules") &&
            !f.name.includes("package-lock")
        )
        .slice(0, 12);

      const fileSnippets: string[] = [];
      let totalChars = 0;

      for (const file of priorityFiles) {
        if (totalChars >= 14000) break;
        try {
          const raw = await file.text();
          const trimmed = raw.slice(0, 3500);
          totalChars += trimmed.length;
          fileSnippets.push(`--- FILE: ${file.name} ---\n${trimmed}`);
        } catch {
          // ignore unreadable files
        }
      }

      sourceInfo = `Uploaded files (${uploadedFiles.length} total): ${uploadedFiles
        .slice(0, 40)
        .map((file) => file.name)
        .join(", ")}\n\nActual Code & Content Preview:\n${fileSnippets.join("\n\n")}`;
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!appUrl) {
      throw new Error("NEXT_PUBLIC_APP_URL არ არის დაყენებული.");
    }

    const isMobileApp = businessType === "mobile_app";

    const promptText = isMobileApp
      ? `You are a Senior Mobile Engineer (React Native / Flutter / iOS / Android) and AI Product Architect.
Create a professional AI Chatbot integration tailored specifically for this MOBILE APP project ("${title}").

Uploaded app codebase / files:
${sourceInfo}

Return ONLY a valid JSON object!
Do NOT use Markdown fences (\`\`\`json ... \`\`\`), greetings, or any explanation outside the JSON.

JSON structure requirements:
- "analysis": Write a detailed, insightful review in ENGLISH (5–7 sentences) covering:
  1) What this mobile app is, what framework/structure the uploaded files indicate, and what core features/screens users interact with;
  2) Specifically how the embedded AI assistant will help mobile app users (in-app onboarding, feature guidance, troubleshooting, support);
  3) How the generated mobile chat screen and WebView/REST API integration connect to the YourBot relay endpoint.
- "systemPrompt": Write a clear 4–6 sentence instruction block in ENGLISH summarizing this mobile app's exact features, purpose, and key details from the code so the AI assistant can accurately answer user questions about it.
- "filesToCreate": Array of two files:
  1) "components/MobileChatbotScreen.tsx" — full React Native chat screen component calling \`${appUrl}/api/relay/${botId}\` with \`x-api-key\` header
  2) "lib/yourbotClient.ts" — clean TypeScript API helper for sending messages and conversation history to \`${appUrl}/api/relay/${botId}\``
      : `You are a Senior Full-Stack Engineer and AI Product Architect.
Create a professional AI Chatbot integration for the given business (selected category: ${businessType}).

Data source / website / files:
${sourceInfo}

Return ONLY a valid JSON object!
Do NOT use Markdown fences (\`\`\`json ... \`\`\`), greetings, or any explanation outside the JSON.

JSON structure requirements:
- "analysis": Write a detailed, insightful review in ENGLISH (5–7 sentences) covering:
  1) What this website/platform or business actually is (based strictly on the extracted content/code — never invent another industry if the code shows something specific), what products/services/pages it offers, and who its target audience is;
  2) Specifically what visitor questions, onboarding steps, pricing/support inquiries, and conversion tasks the AI chatbot will handle on this site;
  3) A brief summary of the generated widget and relay integration.
- "systemPrompt": Write a clear 4–6 sentence instruction block in ENGLISH summarizing this exact website/business, its content, structure, products/services, and key facts extracted from the code so the AI assistant can accurately answer any visitor question about it.
- "filesToCreate": Array of two files:
  1) "components/Chatbot.tsx" — full component code
  2) "app/api/chat/route.ts" — full API route code

Strict implementation requirements:
1. Build \`Chatbot.tsx\` (floating ${position} chatbot widget with primary color ${primaryColor}, ${theme} theme, launcher icon "${launcherIcon.startsWith("data:") ? "💬" : launcherIcon}", shape "${launcherShape}", title "${botName}", and welcome message "${welcomeMessage}").
2. At the bottom of the \`Chatbot.tsx\` widget (below the input field and disclaimer), include this exact branding footer:
    <div style="text-align: center; padding: 4px 0; border-top: 1px solid rgba(255,255,255,0.05); font-family: sans-serif;">
      <a href="https://yourbot.site" target="_blank" style="font-size: 10px; color: #9ca3af; text-decoration: none;">
        Powered by <span style="font-weight: 600; color: #a78bfa;">YourBot.site</span>
      </a>
    </div>
3. Build \`app/api/chat/route.ts\` so it forwards requests to the Relay endpoint: \`${appUrl}/api/relay/${botId}\`.
4. Put complete, production-ready code inside the \`content\` fields.`;

    const ai = getGemini();
    const response = await withModelFallback((model) =>
      ai.models.generateContent({
        model,
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              analysis: { type: Type.STRING },
              systemPrompt: { type: Type.STRING },
              filesToCreate: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    path: { type: Type.STRING },
                    content: { type: Type.STRING },
                  },
                  required: ["path", "content"],
                },
              },
            },
            required: ["analysis", "systemPrompt", "filesToCreate"],
          },
        },
      })
    );

    if (!response.text) {
      throw new Error("Empty Gemini response");
    }

    const parsedData: {
      analysis: string;
      systemPrompt: string;
      filesToCreate: { path: string; content: string }[];
    } = JSON.parse(response.text);

    if (parsedData.systemPrompt) {
      await supabaseAdmin
        .from("bots")
        .update({ system_prompt: parsedData.systemPrompt })
        .eq("id", botId);
    }

    const { data: project, error: projectError } = await supabaseAdmin
      .from("projects")
      .insert({
        user_id: userId,
        bot_id: botId,
        title,
        ai_review: parsedData.analysis,
        generated_code: parsedData.filesToCreate || [],
        system_prompt: parsedData.systemPrompt || "",
        widget_color: primaryColor,
        welcome_message: welcomeMessage,
        source_url: websiteUrl || null,
        widget_icon: launcherIcon,
        widget_theme: theme,
        launcher_shape: launcherShape,
        widget_position: position,
      })
      .select("id")
      .single();

    if (projectError || !project) {
      throw new Error(`projects insert failed: ${projectError?.message}`);
    }

    return NextResponse.json({
      success: true,
      projectId: project.id,
      analysis: parsedData.analysis,
      filesToCreate: parsedData.filesToCreate || [],
    });
  } catch (error: any) {
    if (createdBotId) {
      await supabaseAdmin.from("bots").delete().eq("id", createdBotId);
    }
    if (error instanceof NotPaidError || error instanceof LimitExceededError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error("[analyze] Gemini Error:", error);
    const msg = String(error?.message || "");
    const isBusy = isQuotaError(error) || msg.includes("503") || msg.includes("UNAVAILABLE");
    const message = isBusy
      ? "AI სერვერი დროებით გადატვირთულია. გთხოვთ სცადოთ 5-10 წამში."
      : `სერვერის შეცდომა: ${error.message}`;
    return NextResponse.json({ error: message }, { status: isBusy ? 503 : 500 });
  }
}