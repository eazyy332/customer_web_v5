import { supabase } from '../lib/supabaseClient';

export interface WelcomeEmailData {
  email: string;
  firstName?: string;
  lastName?: string;
}

export interface QuoteEmailData {
  email: string;
  firstName?: string;
  itemName?: string;
  suggestedPrice?: number;
  facilityNote?: string;
  cta_url: string;
  orderNumber?: string;
}

export interface DiscrepancyEmailData {
  email: string;
  firstName?: string;
  orderNumber: string;
  discrepancyItems: Array<{
    product_name: string;
    expected_quantity?: number;
    actual_quantity: number;
    notes?: string;
  }>;
  facilityName?: string;
  cta_url: string;
}

export interface AdminNotificationData {
  type: 'new_user' | 'new_order';
  data: {
    // For new user
    email?: string;
    firstName?: string;
    lastName?: string;
    // For new order
    orderNumber?: string;
    customerName?: string;
    totalAmount?: number;
    items?: Array<{
      product_name: string;
      quantity: number;
      unit_price: number;
    }>;
  };
}

/**
 * Send welcome email to new users
 */
export async function sendWelcomeEmail(data: WelcomeEmailData) {
  try {
    const payload = {
      email: data.email,
      first_name: data.firstName,
      last_name: data.lastName
    };
    console.log('Sending welcome email with payload:', payload);
    
    const { data: result, error } = await supabase.functions.invoke('welcome_email', {
      body: payload
    });

    if (error) {
      console.error('Error sending welcome email:', error);
      throw error;
    }

    console.log('Welcome email sent successfully:', result);
    return result;
  } catch (error) {
    console.error('Failed to send welcome email:', error);
    throw error;
  }
}

/**
 * Send quote reply email to customers
 */
export async function sendQuoteEmail(data: QuoteEmailData) {
  try {
    const { data: result, error } = await supabase.functions.invoke('send-quote-email', {
      body: {
        email: data.email,
        firstName: data.firstName,
        itemName: data.itemName,
        suggestedPrice: data.suggestedPrice,
        facilityNote: data.facilityNote,
        cta_url: data.cta_url,
        orderNumber: data.orderNumber
      }
    });

    if (error) {
      console.error('Error sending quote email:', error);
      throw error;
    }

    return result;
  } catch (error) {
    console.error('Failed to send quote email:', error);
    throw error;
  }
}

/**
 * Send discrepancy notification email to customers
 */
export async function sendDiscrepancyEmail(data: DiscrepancyEmailData) {
  try {
    const { data: result, error } = await supabase.functions.invoke('send-discrepancy-email', {
      body: {
        email: data.email,
        firstName: data.firstName,
        orderNumber: data.orderNumber,
        discrepancyItems: data.discrepancyItems,
        facilityName: data.facilityName,
        cta_url: data.cta_url
      }
    });

    if (error) {
      console.error('Error sending discrepancy email:', error);
      throw error;
    }

    return result;
  } catch (error) {
    console.error('Failed to send discrepancy email:', error);
    throw error;
  }
}

/**
 * Send admin notification email
 */
export async function sendAdminNotification(data: AdminNotificationData) {
  try {
    console.log('Sending admin notification with data:', data);
    
    const { data: result, error } = await supabase.functions.invoke('admin-notification', {
      body: data
    });

    if (error) {
      console.error('Error sending admin notification:', error);
      throw error;
    }

    console.log('Admin notification sent successfully:', result);
    return result;
  } catch (error) {
    console.error('Failed to send admin notification:', error);
    throw error;
  }
} 