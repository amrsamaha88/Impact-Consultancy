import { Resend } from "resend";
import type { EmailProvider, SendEmailInput, SendEmailResult } from "./provider";

export class ResendProvider implements EmailProvider {
  readonly name = "resend";
  private client: Resend;
  private from: string;

  constructor(apiKey: string, from: string) {
    this.client = new Resend(apiKey);
    this.from = from;
  }

  async send(input: SendEmailInput): Promise<SendEmailResult> {
    try {
      const result = await this.client.emails.send({
        from: this.from,
        to: input.to,
        subject: input.subject,
        html: input.html,
      });
      if (result.error) {
        return { ok: false, error: result.error.message };
      }
      return { ok: true, providerMessageId: result.data?.id };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }
}
