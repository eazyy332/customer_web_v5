import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { Resend } from "npm:resend@3.1.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    )

    const { registration } = await req.json()

    // Send admin notification email
    try {
      const resend = new Resend("re_Czd5vDk8_et36Gn8d85NMPPZKgtb344Wx");
      const adminEmail = "frix779@gmail.com";
      
      const { data: emailData, error: emailError } = await resend.emails.send({
        from: "Eazyy Admin <admin@eazyy.app>",
        to: adminEmail,
        subject: "New Business Registration - Eazyy",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">New Business Registration</h2>
            <p>A new business has registered on Eazyy:</p>
            <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Company:</strong> ${registration.companyName}</p>
              <p><strong>Business Type:</strong> ${registration.businessType}</p>
              <p><strong>Contact Name:</strong> ${registration.firstName} ${registration.lastName}</p>
              <p><strong>Email:</strong> ${registration.email}</p>
              <p><strong>Phone:</strong> ${registration.phone}</p>
              <p><strong>Service Frequency:</strong> ${registration.serviceFrequency}</p>
              <p><strong>Additional Information:</strong></p>
              <p style="margin-left: 20px;">${registration.description}</p>
              <p><strong>Registration Date:</strong> ${new Date().toLocaleString()}</p>
            </div>
            <p style="color: #64748b; font-size: 14px;">This is an automated notification from the Eazyy system.</p>
          </div>
        `
      });

      if (emailError) {
        console.error('Failed to send business registration notification:', emailError);
        // Don't fail the registration if email fails
      } else {
        console.log('Business registration notification sent successfully:', emailData);
      }
    } catch (emailError) {
      console.error('Error sending business registration notification:', emailError);
      // Don't fail the registration if email fails
    }
    
    return new Response(
      JSON.stringify({ success: true }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})