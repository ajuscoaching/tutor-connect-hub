import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface UnlockRequest {
  requirement_id: string;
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

    // Get the authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Get the user from the JWT
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const { requirement_id }: UnlockRequest = await req.json();

    if (!requirement_id) {
      throw new Error('requirement_id is required');
    }

    console.log(`Unlock request from tutor ${user.id} for requirement ${requirement_id}`);

    // Start a database transaction using a function
    const { data: result, error: unlockError } = await supabaseClient.rpc('unlock_contact', {
      p_tutor_id: user.id,
      p_requirement_id: requirement_id,
    });

    if (unlockError) {
      console.error('Unlock error:', unlockError);
      throw new Error(unlockError.message);
    }

    if (!result) {
      throw new Error('Unlock failed');
    }

    console.log(`Successfully unlocked contact ${requirement_id} for tutor ${user.id}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Contact unlocked successfully',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in unlock-contact function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
