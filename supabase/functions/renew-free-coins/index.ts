import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          persistSession: false,
        },
      }
    );

    console.log('Starting free coin renewal process at', new Date().toISOString());

    // Get current time in IST (UTC+5:30)
    const now = new Date();
    
    // Fetch all tutors
    const { data: tutors, error: fetchError } = await supabaseClient
      .from('tutors')
      .select('id, free_coins, paid_coins, free_coin_expiry_at, free_coins_available_at');

    if (fetchError) {
      console.error('Error fetching tutors:', fetchError);
      throw fetchError;
    }

    let renewedCount = 0;
    let expiredCount = 0;

    for (const tutor of tutors || []) {
      try {
        // Case 1: Free coins used (free_coins == 0) and renewal time has passed
        if (
          tutor.free_coins === 0 && 
          tutor.free_coins_available_at && 
          new Date(tutor.free_coins_available_at) <= now
        ) {
          const { error: updateError } = await supabaseClient
            .from('tutors')
            .update({
              free_coins: 20,
              free_coin_expiry_at: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
              free_coins_available_at: null,
            })
            .eq('id', tutor.id);

          if (updateError) {
            console.error(`Error renewing coins for tutor ${tutor.id}:`, updateError);
          } else {
            renewedCount++;
            console.log(`Renewed 20 free coins for tutor ${tutor.id} (used coins)`);
            
            // Log the renewal
            await supabaseClient
              .from('coin_transactions')
              .insert({
                tutor_id: tutor.id,
                type: 'monthly_reset',
                coins_change: 20,
                metadata: { reason: 'free_coins_renewal_after_use', renewed_at: now.toISOString() }
              });
          }
        }
        
        // Case 2: Free coins expired unused (free_coins == 20 and expiry passed)
        else if (
          tutor.free_coins === 20 && 
          tutor.free_coin_expiry_at && 
          new Date(tutor.free_coin_expiry_at) <= now
        ) {
          const { error: updateError } = await supabaseClient
            .from('tutors')
            .update({
              free_coins: 20,
              free_coin_expiry_at: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
            })
            .eq('id', tutor.id);

          if (updateError) {
            console.error(`Error refreshing expired coins for tutor ${tutor.id}:`, updateError);
          } else {
            expiredCount++;
            console.log(`Refreshed expired free coins for tutor ${tutor.id}`);
            
            // Log the refresh
            await supabaseClient
              .from('coin_transactions')
              .insert({
                tutor_id: tutor.id,
                type: 'monthly_reset',
                coins_change: 0,
                metadata: { reason: 'free_coins_expiry_refresh', renewed_at: now.toISOString() }
              });
          }
        }
      } catch (tutorError) {
        console.error(`Error processing tutor ${tutor.id}:`, tutorError);
      }
    }

    console.log(`Free coin renewal completed. Renewed: ${renewedCount}, Expired refreshed: ${expiredCount}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Free coin renewal completed',
        renewed: renewedCount,
        expired_refreshed: expiredCount,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in renew-free-coins function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
