/*
  # Fix profiles table RLS policies for user registration

  1. Security Updates
    - Drop existing problematic INSERT policy
    - Create proper INSERT policy for authenticated users
    - Ensure users can only create their own profile
    - Maintain existing SELECT, UPDATE, DELETE policies

  2. Changes
    - Remove public INSERT access
    - Add authenticated user INSERT policy with proper checks
*/

-- Drop the existing problematic INSERT policy
DROP POLICY IF EXISTS "Enable insert for all users" ON profiles;

-- Create a proper INSERT policy for authenticated users
CREATE POLICY "Users can create own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Ensure the existing policies are correct (recreate if needed)
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can delete own profile" ON profiles;
CREATE POLICY "Users can delete own profile"
  ON profiles
  FOR DELETE
  TO authenticated
  USING (auth.uid() = id);

-- Also ensure service_role can manage all profiles (for admin operations)
DROP POLICY IF EXISTS "Service role can manage all profiles" ON profiles;
CREATE POLICY "Service role can manage all profiles"
  ON profiles
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);