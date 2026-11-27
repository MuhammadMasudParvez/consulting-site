"use server";
import { z } from "zod";
import { run } from "@/lib/db";
import { rateLimit } from "@/lib/security";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> };

const str = (max: number) => z.string().trim().max(max);

function fieldErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const k = String(issue.path[0] ?? "form");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}

const contactSchema = z.object({
  name: str(120).min(2, "Please enter your name."),
  email: z.string().trim().max(200).email("Please enter a valid email address."),
  phone: str(40),
  subject: str(200),
  message: str(5000).min(10, "Please write a little more (at least 10 characters)."),
});

export async function submitContact(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("website")) return { ok: true, message: "Thank you. Your message has been sent." }; // honeypot
  const parsed = contactSchema.safeParse(Object.fromEntries(["name", "email", "phone", "subject", "message"].map((k) => [k, String(fd.get(k) ?? "")])));
  if (!parsed.success) return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(parsed.error) };
  if (!(await rateLimit("contact", 5, 3600))) return { ok: false, message: "Too many messages from your connection. Please try again in an hour, or contact us by email or WhatsApp." };
  const d = parsed.data;
  await run("INSERT INTO contact_submissions (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)", d.name, d.email, d.phone, d.subject, d.message);
  return { ok: true, message: "Thank you. Your message has been sent, and I will reply as soon as possible." };
}

const bookingSchema = z.object({
  name: str(120).min(2, "Please enter your name."),
  email: z.string().trim().max(200).email("Please enter a valid email address."),
  phone: str(40).min(6, "Please enter a phone or WhatsApp number."),
  company: str(160),
  service: str(160),
  preferred_date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date."),
  preferred_time: str(40).min(1, "Please choose a time."),
  message: str(5000),
});

export async function submitBooking(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("website")) return { ok: true, message: "Thank you. Your request has been received." };
  const keys = ["name", "email", "phone", "company", "service", "preferred_date", "preferred_time", "message"];
  const parsed = bookingSchema.safeParse(Object.fromEntries(keys.map((k) => [k, String(fd.get(k) ?? "")])));
  if (!parsed.success) return { ok: false, message: "Please check the highlighted fields.", errors: fieldErrors(parsed.error) };
  const today = new Date().toISOString().slice(0, 10);
  if (parsed.data.preferred_date < today) return { ok: false, message: "Please check the highlighted fields.", errors: { preferred_date: "Please choose today or a future date." } };
  if (!(await rateLimit("booking", 5, 3600))) return { ok: false, message: "Too many requests from your connection. Please try again later, or contact us by email or WhatsApp." };
  const d = parsed.data;
  await run(
    "INSERT INTO booking_requests (name, email, phone, company, service, preferred_date, preferred_time, message) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    d.name, d.email, d.phone, d.company, d.service, d.preferred_date, d.preferred_time, d.message,
  );
  return { ok: true, message: "Thank you. Your consultation request has been received. This is a request, not a confirmed appointment: I will contact you by email or WhatsApp to confirm the time." };
}
