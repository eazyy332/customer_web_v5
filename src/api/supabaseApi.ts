import { supabase } from '../lib/supabaseClient';
import type { Service } from '../types';

export const fetchServices = async (): Promise<Service[]> => {
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('status', true)
      .order('sequence', { ascending: true });
    
    if (error) throw error;
    
    return data || [];
  } catch (error) {
    console.error('Error fetching services:', error);
    throw error;
  }
};

export const fetchCategories = async (serviceId?: string) => {
  try {
    let query = supabase
      .from('categories')
      .select('*')
      .eq('status', true)
      .order('sequence', { ascending: true });
    
    if (serviceId) {
      query = query.eq('service_id', serviceId);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    return data || [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

export const fetchItems = async (categoryId?: string) => {
  try {
    let query = supabase
      .from('items')
      .select('*')
      .eq('status', true)
      .order('sequence', { ascending: true });
    
    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    return data || [];
  } catch (error) {
    console.error('Error fetching items:', error);
    throw error;
  }
};