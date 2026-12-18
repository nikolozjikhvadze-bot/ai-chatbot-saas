import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

const PLAN_ID_MAP: Record<string, string> = {
  plan_WHaU3Xzw0nVry: 'starter',
  plan_rSbXS6vO4OcIY: 'pro',
  plan_FtrRHrDJyeN5n: 'scale',
};

function safeEqualString(aStr: string, bStr: string): boolean {
  const a = Buffer.from(aStr, 'utf8');
  const b = Buffer.from(bStr, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function verifyWhopSignature(
  rawBody: string,
  headers: Headers,
  secret: string
): boolean {
  if (!secret) return false;

  const webhookId = headers.get('webhook-id');
  const webhookTimestamp = headers.get('webhook-timestamp');
  const webhookSignature = headers.get('webhook-signature');

  // 1. Whop v1 Standard Webhooks verification (webhook-id + webhook-timestamp + rawBody -> base64)
  if (webhookId && webhookTimestamp && webhookSignature) {
    const tsNumber = Number(webhookTimestamp);
    if (!Number.isFinite(tsNumber)) return false;

    const nowSeconds = Math.floor(Date.now() / 1000);
    if (Math.abs(nowSeconds - tsNumber) > 300) {
      return false;
    }

    const signedContent = `${webhookId}.${webhookTimestamp}.${rawBody}`;
    const expectedBase64 = createHmac('sha256', secret)
      .update(signedContent)
      .digest('base64');

    const candidates = webhookSignature
      .split(' ')
      .map((part) => part.trim())
      .filter(Boolean);

    for (const part of candidates) {
      const sigValue = part.startsWith('v1,') ? part.slice(3).trim() : part;
      if (sigValue && safeEqualString(sigValue, expectedBase64)) {
        return true;
      }
    }
  }

  // 2. Legacy signature fallback (x-whop-signature / whop-signature hex)
  const legacyHeader =
    headers.get('x-whop-signature') ||
    headers.get('whop-signature') ||
    webhookSignature;

  if (!legacyHeader) return false;

  let receivedSig = legacyHeader.trim();
  if (receivedSig.includes('v1=')) {
    const match = receivedSig.match(/v1=([a-fA-F0-9]+)/);
    receivedSig = match ? match[1] : '';
  } else if (receivedSig.startsWith('v1,')) {
    receivedSig = receivedSig.slice(3).trim();
  }

  if (!receivedSig) return false;

  const expectedHex = createHmac('sha256', secret).update(rawBody).digest('hex');
  return safeEqualString(receivedSig, expectedHex);
}

function extractCustomerEmail(data: Record<string, unknown> | undefined): string {
  if (!data) return '';
  const userObj = data.user as Record<string, unknown> | undefined;
  const memberObj = data.member as Record<string, unknown> | undefined;
  const rawEmail =
    (data.customer_email as string) ||
    (userObj?.email as string) ||
    (memberObj?.email as string) ||
    (data.email as string) ||
    '';
  return rawEmail.trim().toLowerCase();
}

function resolveAssignedPlan(data: Record<string, unknown> | undefined): string | null {
  if (!data) return null;

  const planObj = data.plan as Record<string, unknown> | undefined;
  const variantObj = data.variant as Record<string, unknown> | undefined;
  const productObj = data.product as Record<string, unknown> | undefined;
  const passObj = data.pass as Record<string, unknown> | undefined;

  const planId =
    (planObj?.id as string) ||
    (data.plan_id as string) ||
    (variantObj?.id as string) ||
    (data.checkout_plan_id as string) ||
    '';

  if (planId && PLAN_ID_MAP[planId]) {
    return PLAN_ID_MAP[planId];
  }

  const productName = (
    (productObj?.name as string) ||
    (passObj?.name as string) ||
    (planObj?.name as string) ||
    ''
  ).toLowerCase();

  // Whole-word matches only ("product" must not match "pro").
  if (/\bscale\b/.test(productName)) return 'scale';
  if (/\bpro\b/.test(productName)) return 'pro';
  if (/\bstarter\b/.test(productName)) return 'starter';

  // Unknown plan: never guess. The caller returns an error and updates nothing.
  return null;
}

export async function POST(req: Request) {
  try {
    const secret = process.env.WHOP_WEBHOOK_SECRET;
    if (!secret) {
      console.error('WHOP_WEBHOOK_SECRET is not configured');
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
    }

    const rawBody = await req.text();

    if (!verifyWhopSignature(rawBody, req.headers, secret)) {
      console.warn('LOG - Invalid Whop webhook signature rejected');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const body = JSON.parse(rawBody) as {
      type?: string;
      action?: string;
      data?: Record<string, unknown>;
    };

    const eventType = body.type || body.action;
    const data = body.data;
    const membershipStatus = ((data?.status as string) || '').toLowerCase();

    const isActivationEvent =
      eventType === 'payment.succeeded' ||
      eventType === 'membership.activated' ||
      eventType === 'membership.went_valid' ||
      eventType === 'membership.go_live' ||
      eventType === 'subscription.renewed' ||
      (eventType === 'membership.updated' &&
        (membershipStatus === 'active' || membershipStatus === 'trialing'));

    const isDeactivationEvent =
      eventType === 'membership.deactivated' ||
      eventType === 'membership.went_invalid' ||
      eventType === 'membership.went_terminated' ||
      eventType === 'payment.failed' ||
      (eventType === 'membership.updated' &&
        (membershipStatus === 'canceled' ||
          membershipStatus === 'expired' ||
          membershipStatus === 'past_due'));

    if (isActivationEvent) {
      const customerEmail = extractCustomerEmail(data);
      if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
        return NextResponse.json({ received: true }, { status: 200 });
      }

      const assignedPlan = resolveAssignedPlan(data);
      if (!assignedPlan) {
        console.error('LOG - Whop webhook: unknown plan, user not updated', {
          eventType,
          planId:
            ((data?.plan as Record<string, unknown> | undefined)?.id as string) ||
            (data?.plan_id as string) ||
            null,
        });
        return NextResponse.json({ error: 'unknown_plan' }, { status: 422 });
      }
      const safeEmailPattern = customerEmail.replace(/[%_]/g, '\\$&');

      const { error: updateError } = await supabase
        .from('users')
        .update({
          is_paid: true,
          plan: assignedPlan,
        })
        .ilike('email', safeEmailPattern);

      if (updateError) {
        console.error('LOG - Supabase webhook update error:', updateError);
        return NextResponse.json({ error: 'db_update_failed' }, { status: 500 });
      }

      try {
        if (process.env.DATAFAST_API_KEY) {
          const rawAmount = Number(data?.amount ?? data?.total ?? 0);
          await fetch('https://datafa.st/api/v1/payments', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${process.env.DATAFAST_API_KEY}`,
            },
            body: JSON.stringify({
              amount: Number.isFinite(rawAmount) ? rawAmount / 100 : 0,
              currency: (data?.currency as string) || 'USD',
              transaction_id: (data?.id as string) || (data?.payment_id as string),
              customer_email: customerEmail,
            }),
          });
        }
      } catch (datafastErr) {
        console.error('LOG - DataFast API error:', datafastErr);
      }
    } else if (isDeactivationEvent) {
      const customerEmail = extractCustomerEmail(data);
      if (customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
        const safeEmailPattern = customerEmail.replace(/[%_]/g, '\\$&');
        await supabase
          .from('users')
          .update({
            is_paid: false,
            plan: 'free',
          })
          .ilike('email', safeEmailPattern);
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error('LOG - Whop webhook catch error:', err);
    return NextResponse.json({ error: 'Webhook failed' }, { status: 500 });
  }
}