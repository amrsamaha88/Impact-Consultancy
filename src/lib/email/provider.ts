/// Email provider abstraction (spec §25: "provider abstraction so I can
/// configure Resend, SendGrid, Amazon SES or another provider"). Only a
/// Resend adapter ships today since that's the simplest to wire — add
/// another by implementing this interface and registering it in
/// index.ts's getEmailProvider().
export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

export interface SendEmailResult {
  ok: boolean;
  providerMessageId?: string;
  error?: string;
}

export interface EmailProvider {
  readonly name: string;
  send(input: SendEmailInput): Promise<SendEmailResult>;
}
