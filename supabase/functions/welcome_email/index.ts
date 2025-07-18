import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend@3.1.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-client-info, apikey"
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log('Received body:', body);
    const { email, first_name, last_name } = body;

    if (!email) {
      console.log('Missing email in request');
      return new Response(JSON.stringify({ error: "Missing email", received: body }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const userName = first_name || "there";
    const fullName = first_name && last_name ? `${first_name} ${last_name}` : first_name || "Valued Customer";

    // Send the welcome email using Resend
    const { data, error } = await resend.emails.send({
      from: "Eazyy <welcome@eazyy.app>",
      to: email,
      subject: "Welcome to Eazyy! 🧺",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to Eazyy</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .feature { margin: 15px 0; padding: 15px; background: white; border-radius: 5px; border-left: 4px solid #667eea; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Eazyy! 🧺</h1>
              <p>Your laundry journey starts here</p>
            </div>
            
            <div class="content">
              <h2>Hello ${userName}!</h2>
              
              <p>Welcome to Eazyy! We're excited to have you join our community of customers who have discovered the easiest way to handle their laundry needs.</p>
              
              <div class="feature">
                <h3>🚀 What you can do with Eazyy:</h3>
                <ul>
                  <li><strong>Easy Bag Service:</strong> Just fill your bag and we'll handle the rest</li>
                  <li><strong>Wash & Iron:</strong> Professional cleaning and pressing</li>
                  <li><strong>Dry Cleaning:</strong> Gentle care for your delicate items</li>
                  <li><strong>Repairs & Alterations:</strong> Expert tailoring services</li>
                </ul>
              </div>
              
              <div class="feature">
                <h3>🎯 Why choose Eazyy?</h3>
                <ul>
                  <li>Convenient pickup and delivery</li>
                  <li>Professional quality service</li>
                  <li>Transparent pricing</li>
                  <li>Track your orders in real-time</li>
                </ul>
              </div>
              
              <p>Ready to get started? Place your first order and experience the Eazyy difference!</p>
              
              <a href="https://eazyy.app" class="button">Start Your First Order</a>
              
              <p>If you have any questions, our support team is here to help. Just reply to this email or contact us through our website.</p>
              
              <p>Best regards,<br>The Eazyy Team</p>
            </div>
            
            <div class="footer">
              <p>© 2024 Eazyy. All rights reserved.</p>
              <p>This email was sent to ${email}</p>
            </div>
          </div>
        </body>
        </html>
      `
    });

    if (error) {
      console.error('Resend error:', error);
      return new Response(JSON.stringify({ error }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    console.log('Welcome email sent successfully:', data);
    return new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (err) {
    console.error('Welcome email function error:', err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
}); 