import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@14.21.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
});

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function sanitizeReturnUrl(url?: string) {
  if (typeof url === 'string') {
    try {
      const parsed = new URL(url);
      const isHttps = parsed.protocol === 'https:';
      const isLocalHttp =
        parsed.protocol === 'http:' &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
      if (isHttps || isLocalHttp) return url;
    } catch {
      // invalid URL
    }
  }
  // Stripe exige http(s) : un scheme grapely:// fait échouer billingPortal.sessions.create
  return 'https://stripe.com';
}

async function findCustomerId(userId: string, email?: string): Promise<string | null> {
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', userId)
    .maybeSingle();

  if (!profileError && profile?.stripe_customer_id) {
    return profile.stripe_customer_id as string;
  }

  try {
    const subs = await stripe.subscriptions.search({
      query: `metadata['userId']:'${userId}'`,
      limit: 1,
    });
    const customer = subs.data[0]?.customer;
    if (customer) return typeof customer === 'string' ? customer : customer.id;
  } catch {
    // search peut être indisponible selon le compte Stripe
  }

  try {
    const customers = await stripe.customers.search({
      query: `metadata['userId']:'${userId}'`,
      limit: 1,
    });
    if (customers.data[0]) return customers.data[0].id;
  } catch {
    // idem
  }

  if (email) {
    const byEmail = await stripe.customers.list({ email, limit: 1 });
    if (byEmail.data[0]) return byEmail.data[0].id;
  }

  return null;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { userId, email, returnUrl } = await req.json();

    if (!userId) return json({ error: 'userId required' }, 400);

    const customerId = await findCustomerId(userId, email);
    if (!customerId) {
      return json({
        error: 'Aucun client Stripe trouvé pour ce compte. Vérifie que l’abonnement a bien été payé.',
      }, 404);
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: sanitizeReturnUrl(returnUrl),
    });

    return json({ url: session.url });
  } catch (err) {
    return json({ error: String(err) }, 500);
  }
});
