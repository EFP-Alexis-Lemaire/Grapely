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

serve(async (req) => {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature') ?? '';
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '';

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, sig, webhookSecret);
  } catch (err) {
    return new Response(`Webhook Error: ${err}`, { status: 400 });
  }

  switch (event.type) {
    // Abonnement activé → activer premium
    case 'checkout.session.completed':
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const obj = event.data.object as any;
      const userId = obj.metadata?.userId ?? obj.client_reference_id;
      const status = obj.status ?? obj.subscription?.status;

      if (userId && (status === 'active' || status === 'trialing' || event.type === 'checkout.session.completed')) {
        const customerId = typeof obj.customer === 'string' ? obj.customer : obj.customer?.id;
        await supabase
          .from('profiles')
          .update({
            is_premium: true,
            premium_since: new Date().toISOString(),
            ...(customerId ? { stripe_customer_id: customerId } : {}),
          })
          .eq('id', userId);

        if (customerId) {
          try {
            await stripe.customers.update(customerId, { metadata: { userId } });
          } catch {
            // metadata optionnelle — le portail peut aussi retrouver le client par email
          }
        }
      }
      break;
    }

    // Abonnement annulé ou impayé → désactiver premium
    case 'customer.subscription.deleted':
    case 'invoice.payment_failed': {
      const obj = event.data.object as any;
      const userId = obj.metadata?.userId;
      if (userId) {
        await supabase
          .from('profiles')
          .update({ is_premium: false })
          .eq('id', userId);
      }
      break;
    }
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
