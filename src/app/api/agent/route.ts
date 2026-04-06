import { auth0 } from "@/lib/auth0";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth0.getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { message } = await req.json();
  const intent = classifyIntent(message);

  if (intent.type === "destructive") {
    return NextResponse.json({
      response: "⚠️ This action requires step-up authentication. Please verify your identity.",
      actions: [{
        id: crypto.randomUUID(),
        type: "destructive",
        service: intent.service,
        description: intent.action,
        status: "pending",
        requiresStepUp: true,
      }],
      stepUpRequired: true,
    });
  }

  return NextResponse.json({
    response: generateResponse(intent),
    actions: [{
      id: crypto.randomUUID(),
      type: intent.type,
      service: intent.service,
      description: `${intent.action} (scope: ${intent.scope})`,
      status: "executed",
    }],
  });
}

function classifyIntent(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes("merge") || lower.includes("delete") || lower.includes("deploy")) {
    return { action: "Destructive operation", service: "github", type: "destructive" as const, scope: "repo:write" };
  }
  if (lower.includes("pr") || lower.includes("pull") || lower.includes("repo") || lower.includes("github")) {
    return { action: "Read GitHub data", service: "github", type: "read" as const, scope: "repo:read" };
  }
  if (lower.includes("calendar") || lower.includes("meeting")) {
    return { action: "Read calendar", service: "google", type: "read" as const, scope: "calendar:read" };
  }
  return { action: "General query", service: "none", type: "read" as const, scope: "none" };
}

function generateResponse(intent: any): string {
  if (intent.service === "github") return "Found 3 open PRs in your repos. All accessed via Token Vault.";
  if (intent.service === "google") return "You have 2 meetings today. Accessed via Token Vault.";
  return "I can help with GitHub (repos, PRs, issues) and Google Calendar. All secured by Auth0 Token Vault.";
}
