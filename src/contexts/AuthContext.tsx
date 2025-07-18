import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { sendWelcomeEmail, sendAdminNotification } from '../api/email-service';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signUp: (email: string, password: string, options?: { data?: any }) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const mounted = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    mounted.current = true;

    // DO NOT sign out on mount! This would clear the session and prevent persistent login.
    // The following block was removed to allow users to stay logged in across browser restarts.
    //
    // supabase.auth.signOut().then(() => {
    //   if (mounted.current) {
    //     setUser(null);
    //     setProfile(null);
    //     setLoading(false);
    //   }
    // });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (mounted.current) {
        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
          // Clear any stored auth data
          localStorage.removeItem('eazyy.auth.token');
          localStorage.removeItem('supabase.auth.token');
          localStorage.removeItem('returnTo');
          localStorage.removeItem('orderData');
        }
        setLoading(false);
      }
    });

    return () => {
      mounted.current = false;
      subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (userId: string) => {
    try {

      const { data, error } = await supabase
        .from('profiles')
        .select()
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching profile:', error);
        return;
      }

      if (mounted.current && data) {

        setProfile(data);
      }
    } catch (error) {
      console.error('Error in fetchProfile:', error);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Clear any existing auth data
      localStorage.removeItem('eazyy.auth.token');
      localStorage.removeItem('supabase.auth.token');
      localStorage.removeItem('returnTo');
      localStorage.removeItem('orderData');
      
      const { error } = await supabase.auth.signInWithPassword({ 
        email, 
        password
      });
      if (error) throw error;
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent'
          }
        }
      });

      if (error) throw error;

      // Store return path and order data if they exist
      const returnTo = localStorage.getItem('returnTo');
      const orderData = localStorage.getItem('orderData');
      
      if (returnTo) {
        localStorage.setItem('returnTo', returnTo);
        if (orderData) {
          localStorage.setItem('orderData', orderData);
        }
      }

    } catch (error) {
      console.error('Google sign in error:', error);
      throw error;
    }
  };

  const signInWithApple = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      });
      if (error) throw error;
    } catch (error) {
      console.error('Apple sign in error:', error);
      throw error;
    }
  };

  const signUp = async (email: string, password: string, options?: { data?: any }) => {
    try {
      console.log('Starting signup process for:', email);
      
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: options?.data,
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (signUpError) throw signUpError;

      console.log('Signup successful, user data:', signUpData);

      // Send welcome email immediately after successful signup
      try {
        console.log('Attempting to send welcome email...');
        await sendWelcomeEmail({
          email: email,
          firstName: options?.data?.first_name,
          lastName: options?.data?.last_name
        });
        console.log('Welcome email sent successfully');
      } catch (emailError) {
        console.error('Failed to send welcome email:', emailError);
        // Don't throw error for email failure - signup was successful
      }

      // Send admin notification immediately after successful signup
      try {
        console.log('Attempting to send admin notification...');
        await sendAdminNotification({
          type: 'new_user',
          data: {
            email: email,
            firstName: options?.data?.first_name,
            lastName: options?.data?.last_name
          }
        });
        console.log('Admin notification sent successfully');
      } catch (adminEmailError) {
        console.error('Failed to send admin notification:', adminEmailError);
        // Don't throw error for admin email failure - signup was successful
      }

      // If signup successful and user is confirmed, create profile
      if (signUpData.user && !signUpData.user.email_confirmed_at) {
        console.log('User not confirmed, attempting immediate sign in...');
        // For email confirmation disabled setup, the user should be immediately confirmed
        // Let's wait a moment and then try to sign in
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        try {
          // Try to sign in immediately
          await signIn(email, password);
        } catch (signInError) {
          console.log('Immediate sign in failed, but signup was successful:', signInError);
          // If sign in fails, it might be because email confirmation is required
          // In this case, we don't throw an error as the signup was successful
        }
      } else if (signUpData.user && signUpData.user.email_confirmed_at) {
        console.log('User already confirmed, creating profile...');
        // User is already confirmed, create profile
        await createUserProfile(signUpData.user.id, options?.data, signUpData.user.email);
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      if (error.message === 'over_email_send_rate_limit') {
        throw new Error('Please wait a moment before trying again');
      }
      throw error;
    }
  };

  const createUserProfile = async (userId: string, userData?: any, userEmail?: string) => {
    try {
      console.log('Creating user profile for:', userId);
      
      // Check if profile already exists
      const { data: existingProfile, error: existingProfileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', userId)
        .single();

      if (existingProfile) {
        console.log('Profile already exists, skipping creation');
        // Profile already exists, skip insert
        return;
      }

      // Prepare profile data with only the fields we have
      const profileData: any = {
        id: userId
      };

      // Only add fields if they exist and are not empty
      if (userData?.first_name && userData.first_name.trim()) {
        profileData.first_name = userData.first_name.trim();
      }
      
      if (userData?.last_name && userData.last_name.trim()) {
        profileData.last_name = userData.last_name.trim();
      }
      
      if (userData?.phone && userData.phone.trim()) {
        profileData.phone = userData.phone.trim();
      }

      console.log('Inserting profile data:', profileData);

      const { data, error } = await supabase
        .from('profiles')
        .insert([profileData])
        .select()
        .single();

      if (error) {
        console.error('Profile creation error:', error);
        throw error;
      }

      console.log('Profile created successfully:', data);

      if (mounted.current) {
        setProfile(data);
      }
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      // Clear all auth-related data
      localStorage.removeItem('eazyy.auth.token');
      localStorage.removeItem('supabase.auth.token');
      localStorage.removeItem('returnTo');
      localStorage.removeItem('orderData');
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // Clear user and profile state
      setUser(null);
      setProfile(null);
      
      // Navigate to home page
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const updateProfile = async (data: Partial<Profile>) => {
    if (!user) throw new Error('No user logged in');

    const { error } = await supabase
      .from('profiles')
      .update(data)
      .eq('id', user.id)
      .select()
      .single();

    if (error) throw error;

    // Refresh profile
    await fetchProfile(user.id);
  };

  const value = {
    user,
    profile,
    loading,
    signIn,
    signInWithGoogle,
    signInWithApple,
    signUp,
    signOut,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};