import type { EmailProvider, SendEmailInput, SendEmailResult } from "./provider";

/// Dev/fallback provider used when no EMAIL_PROVIDER_API_KEY is
/// configured (the case in this build environment). Logs instead of
/// sending, so the rest of the pipeline (Report rows, EmailLog
/// entries) still exercises real code paths without a live email
/// account — never silently pretends mail went out.
export class ConsoleEmailProvider implements EmailProvider {
  readonly name = "console";

  async send(input: SendEmailInput): Promise<SendEmailResult> {
    console.log(
      `[email:console] Would send to ${input.to} — subject: "${input.subject}" (${input.html.length} bytes of HTML). ` +
        `No EMAIL_PROVIDER_API_KEY configured — see ENVIRONMENT_VARIABLES.md.`
    );
    return { ok: true, providerMessageId: `console-${Date.now()}` };
  }
}
