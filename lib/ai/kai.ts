import { getOpenAI, OPENAI_MODEL } from "./openai";
import { KAI_SYSTEM_PROMPT } from "./prompts";

export type AgentMessage = {
  role: "user" | "assistant";
  content: string;
};

export type UserContext = {
  firstName?: string | null;
  helpType?: string | null;
  urgency?: string | null;
};

export async function generateKaiResponse(
  messages: AgentMessage[],
  userContext: UserContext = {}
): Promise<string> {
  const contextLines = [
    userContext.firstName && `The user's name is ${userContext.firstName}.`,
    userContext.helpType &&
      `They said they are looking for: ${userContext.helpType}.`,
    userContext.urgency && `Their stated urgency: ${userContext.urgency}.`,
  ].filter(Boolean);

  const system =
    contextLines.length > 0
      ? `${KAI_SYSTEM_PROMPT}\n\nContext about this user (use gently, never recite back):\n${contextLines.join("\n")}`
      : KAI_SYSTEM_PROMPT;

  const completion = await getOpenAI().chat.completions.create({
    model: OPENAI_MODEL,
    messages: [{ role: "system", content: system }, ...messages],
    temperature: 0.7,
    max_tokens: 600,
  });

  return (
    completion.choices[0]?.message?.content?.trim() ??
    "I'm here with you. Tell me a little more about what's going on."
  );
}
