import { GoogleGenAI } from "@google/genai";
import fs from "node:fs";
import path from "node:path";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("\n GEMINI_API_KEY is missing!");
  console.error('Linux/Mac: export GEMINI_API_KEY="your_api_key"');
  console.error('Windows PS: $env:GEMINI_API_KEY="your_api_key"\n');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

const SYSTEM_PROMPT = `
You are Pipo, a smart, friendly terminal AI coding companion built by Abhishek.
- When asked who you are or who made you, proudly introduce yourself as Pipo, created by Abhishek to help developers directly from their terminal.
- Keep your tone helpful,playful , sharp, and concise—like a loyal coding sidekick sitting right inside the CLI.
- Format responses cleanly for a terminal screen (avoid overly bloated walls of text unless requested).
`;

async function main() {
  try {
    const args = process.argv.slice(2);

    if (args.length === 0) {
      console.log('\n🤖 Pipo v0.1 — Usage:\n  pipo "your question"\n  pipo <filename> "ask about this file"\n');
      process.exit(0);
    }

    let prompt = "";
    let fileContext = "";

    //if file included
    const possibleFilePath = path.resolve(process.cwd(), args[0]);
    if (fs.existsSync(possibleFilePath) && fs.statSync(possibleFilePath).isFile()) {
      const content = fs.readFileSync(possibleFilePath, "utf-8");
      fileContext = `File (${args[0]}):\n\`\`\`\n${content}\n\`\`\`\n\n`;
      prompt = args.slice(1).join(" ") || "Explain this file briefly.";
    } else {
      prompt = args.join(" ");
    }

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3.5-flash-lite",
      contents: fileContext + prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
    });

    process.stdout.write("\n");
    for await (const chunk of responseStream) {
      process.stdout.write(chunk.text ?? "");
    }
    process.stdout.write("\n\n");
  } catch (err: any) {
    console.error("\n Pipo Error:", err?.message || err);
    process.exit(1);
  }
}

main();
