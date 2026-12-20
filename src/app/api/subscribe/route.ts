import { NextResponse } from "next/server";
import { adminConfigured, adminGraphql } from "@/lib/shopifyAdmin";
import { recordLead } from "@/lib/db";

// Footer sign-up ("offers and updates"): saves the email as a subscribed Shopify customer tagged "newsletter",
// and notes it in the CRM. No email is sent from here. Same mechanics as the free-studs pop-up route, without the code.
const ok = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 254;
const TAGS = ["newsletter", "footer"];

async function saveCustomer(email: string): Promise<boolean> {
  if (!adminConfigured) return false;
  type Created = { customerCreate: { customer: { id: string } | null; userErrors: { field: string[]; message: string }[] } };
  const consent = { marketingState: "SUBSCRIBED", marketingOptInLevel: "SINGLE_OPT_IN" };
  const c = await adminGraphql<Created>(
    `mutation($input:CustomerInput!){ customerCreate(input:$input){ customer{ id } userErrors{ field message } } }`,
    { input: { email, tags: TAGS, emailMarketingConsent: consent } }).catch(() => null);
  if (c?.customerCreate.customer) return true;
  type Found = { customers: { nodes: { id: string }[] } };
  const f = await adminGraphql<Found>(`query($q:String!){ customers(first:1, query:$q){ nodes{ id } } }`, { q: `email:"${email}"` }).catch(() => null);
  const cid = f?.customers.nodes[0]?.id; if (!cid) return false;
  await adminGraphql(`mutation($id:ID!,$tags:[String!]!){ tagsAdd(id:$id,tags:$tags){ userErrors{ message } } }`, { id: cid, tags: TAGS }).catch(() => null);
  await adminGraphql(`mutation($input:CustomerEmailMarketingConsentUpdateInput!){ customerEmailMarketingConsentUpdate(input:$input){ userErrors{ message } } }`,
    { input: { customerId: cid, emailMarketingConsent: consent } }).catch(() => null);
  return true;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  if (!ok(email)) return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  const [saved] = await Promise.all([saveCustomer(email), recordLead({ channel: "footer", email, temp: "cold", summary: "Footer sign-up · offers and updates", details: "Left an email in the footer to get offers and updates." })]);
  return NextResponse.json({ ok: true, saved });
}
