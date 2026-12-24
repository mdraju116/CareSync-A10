import nodemailer from "nodemailer";

export const runtime = "nodejs";

type ContactInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type TicketResponse = {
  success: boolean;
  message?: string;
  data?: { ticketId: string };
};

function isContactInput(value: unknown): value is ContactInput {
  if (!value || typeof value !== "object") return false;
  const input = value as Record<string, unknown>;
  return typeof input.name === "string" && input.name.trim().length >= 2 && input.name.length <= 100
    && typeof input.email === "string" && input.email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)
    && typeof input.subject === "string" && input.subject.trim().length >= 3 && input.subject.length <= 150
    && typeof input.message === "string" && input.message.trim().length >= 10 && input.message.length <= 5000;
}

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return Response.json({ success: false, message: "Contact request details are invalid." }, { status: 400 });
  }

  if (!isContactInput(input)) {
    return Response.json({ success: false, message: "Contact request details are invalid." }, { status: 400 });
  }

  const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || "https://care-sync-a10-backend.vercel.app/api").replace(/\/$/, "");
  let ticketResponse: Response;
  try {
    ticketResponse = await fetch(`${apiBaseUrl}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    return Response.json({ success: false, message: "We could not submit your support request. Please try again shortly." }, { status: 502 });
  }

  const ticket = await ticketResponse.json().catch(() => null) as TicketResponse | null;
  if (!ticketResponse.ok || !ticket?.success || !ticket.data?.ticketId) {
    return Response.json({ success: false, message: ticket?.message || "We could not submit your support request. Please try again shortly." }, { status: ticketResponse.ok ? 502 : ticketResponse.status });
  }

  const host = process.env.EMAIL_HOST?.trim();
  const port = Number(process.env.EMAIL_PORT);
  const user = process.env.EMAIL_USER?.trim();
  const password = process.env.EMAIL_PASSWORD;
  const from = process.env.EMAIL_FROM?.trim();
  let emailSent = false;

  if (host && Number.isInteger(port) && port > 0 && user && password && from) {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass: password },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        transporter.sendMail({
          from,
          to: user,
          replyTo: input.email.trim(),
          subject: `CareSync contact request: ${input.subject.trim()}`,
          text: [
            "New CareSync contact request",
            `Reference: ${ticket.data.ticketId}`,
            `Name: ${input.name.trim()}`,
            `Email: ${input.email.trim()}`,
            `Subject: ${input.subject.trim()}`,
            "",
            input.message.trim(),
          ].join("\n"),
        }),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => {
            transporter.close();
            reject(new Error("Email delivery timed out."));
          }, 20_000);
        }),
      ]);
      emailSent = true;
    } catch {
      emailSent = false;
    } finally {
      if (timeout) clearTimeout(timeout);
      transporter.close();
    }
  }

  return Response.json({
    success: true,
    message: emailSent ? "Support request submitted and email sent." : "Support request saved, but the notification email could not be sent.",
    data: { ticketId: ticket.data.ticketId, emailSent },
  }, { status: 201 });
}
