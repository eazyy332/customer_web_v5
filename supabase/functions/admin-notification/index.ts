import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend@3.1.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-client-info, apikey"
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const ADMIN_EMAIL = "frix779@gmail.com";

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log('Received admin notification request:', body);
    const { type, data } = body;

    if (!type || !data) {
      console.log('Missing type or data in request');
      return new Response(JSON.stringify({ error: "Missing type or data", received: body }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    let subject = "";
    let htmlContent = "";

    if (type === "new_user") {
      const { email, firstName, lastName } = data;
      subject = "New User Registration - Eazyy";
      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">New User Registration</h2>
          <p>A new user has registered on Eazyy:</p>
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>First Name:</strong> ${firstName || 'Not provided'}</p>
            <p><strong>Last Name:</strong> ${lastName || 'Not provided'}</p>
            <p><strong>Registration Date:</strong> ${new Date().toLocaleString()}</p>
          </div>
          <p style="color: #64748b; font-size: 14px;">This is an automated notification from the Eazyy system.</p>
        </div>
      `;
    } else if (type === "new_order") {
      const { orderNumber, customerName, email, totalAmount, items } = data;
      subject = `New Order #${orderNumber} - Eazyy`;
      
      const itemsList = items ? items.map((item: any) => 
        `<li>${item.product_name} - Qty: ${item.quantity} - €${item.unit_price}</li>`
      ).join('') : '<li>No items details available</li>';

      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">New Order Received</h2>
          <p>A new order has been placed on Eazyy:</p>
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Order Number:</strong> ${orderNumber}</p>
            <p><strong>Customer Name:</strong> ${customerName}</p>
            <p><strong>Customer Email:</strong> ${email}</p>
            <p><strong>Total Amount:</strong> €${totalAmount}</p>
            <p><strong>Order Date:</strong> ${new Date().toLocaleString()}</p>
            <div style="margin-top: 15px;">
              <p><strong>Order Items:</strong></p>
              <ul style="margin: 10px 0; padding-left: 20px;">
                ${itemsList}
              </ul>
            </div>
          </div>
          <p style="color: #64748b; font-size: 14px;">This is an automated notification from the Eazyy system.</p>
        </div>
      `;
    } else {
      return new Response(JSON.stringify({ error: "Invalid notification type" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    // Send the admin notification email using Resend
    const { data: emailData, error } = await resend.emails.send({
      from: "Eazyy Admin <admin@eazyy.app>",
      to: ADMIN_EMAIL,
      subject: subject,
      html: htmlContent
    });

    if (error) {
      console.error('Resend error:', error);
      return new Response(JSON.stringify({ error }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    console.log('Admin notification sent successfully:', emailData);
    return new Response(JSON.stringify({ success: true, data: emailData }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (err) {
    console.error('Admin notification error:', err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
}); 