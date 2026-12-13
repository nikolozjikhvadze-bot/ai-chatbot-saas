'use server';

import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

function escapeHtml(text: string): string {
  const amp = String.fromCharCode(38);
  return text
    .replace(/&/g, `${amp}amp;`)
    .replace(/</g, `${amp}lt;`)
    .replace(/>/g, `${amp}gt;`)
    .replace(/"/g, `${amp}quot;`)
    .replace(/'/g, `${amp}#039;`);
}

function isLikelyBotGibberish(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes(' ')) return false;
  if (trimmed.length >= 10 && /^[A-Za-z0-9]+$/.test(trimmed)) {
    const transitions = (trimmed.match(/[a-z][A-Z]|[A-Z][a-z]/g) || []).length;
    if (transitions >= 4) return true;
  }
  return false;
}

function isSuspiciousDotEmail(email: string): boolean {
  const [local, domain] = email.trim().toLowerCase().split('@');
  if (!local || !domain) return true;
  const dotCount = (local.match(/\./g) || []).length;
  if (domain === 'gmail.com' && dotCount >= 4) return true;
  return false;
}

export async function sendEmailAction(formData: {
  name: string;
  email: string;
  message: string;
  website?: string;
  startedAt?: number;
}) {
  try {
    const name = (formData.name || '').trim();
    const email = (formData.email || '').trim();
    const message = (formData.message || '').trim();
    const website = (formData.website || '').trim();
    const startedAt = formData.startedAt;

    // 1. Honeypot triggered -> silently pretend success so bots don't retry
    if (website.length > 0) {
      return { success: true };
    }

    // 2. Submitted too fast (< 2 seconds) -> automated bot
    if (typeof startedAt === 'number' && Date.now() - startedAt < 2000) {
      return { success: true };
    }

    // 3. Basic validation
    if (name.length < 2 || !email.includes('@') || message.length < 3) {
      return { success: false, error: 'გთხოვთ შეავსოთ ყველა ველი სწორად.' };
    }

    // 4. Filter automated gibberish / Gmail dot-trick spam
    if (isLikelyBotGibberish(name) || isLikelyBotGibberish(message) || isSuspiciousDotEmail(email)) {
      return { success: true };
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

    await resend.emails.send({
      from: 'YourBot <onboarding@resend.dev>',
      to: 'yourbot95@gmail.com',
      replyTo: email,
      subject: `ახალი შეტყობინება YourBot-ზე: ${name}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #6d28d9;">ახალი შეტყობინება საიტიდან</h2>
          <p><strong>სახელი:</strong> ${safeName}</p>
          <p><strong>მომხმარებლის ელ.ფოსტა:</strong> ${safeEmail}</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 15px 0;" />
          <p><strong>შეტყობინება:</strong></p>
          <p style="background: #f9fafb; padding: 12px; border-radius: 8px;">${safeMessage}</p>
        </div>
      `,
    });

    return { success: true };
  } catch (error: any) {
    console.error('Resend Error:', error);
    return { success: false, error: error?.message || 'გაგზავნა ვერ მოხერხდა' };
  }
}