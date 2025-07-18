/*
  # Add estimated time columns to orders table

  1. New Columns
    - `estimated_pickup_time` (text, nullable) - Estimated pickup time for the order
    - `estimated_dropoff_time` (text, nullable) - Estimated dropoff/delivery time for the order

  2. Changes
    - Add two new columns to the orders table to support estimated pickup and dropoff times
    - Both columns are nullable as they may not always be provided
    - Using text type to match the existing code implementation
*/

-- Add estimated_pickup_time column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'estimated_pickup_time'
  ) THEN
    ALTER TABLE orders ADD COLUMN estimated_pickup_time text;
  END IF;
END $$;

-- Add estimated_dropoff_time column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'estimated_dropoff_time'
  ) THEN
    ALTER TABLE orders ADD COLUMN estimated_dropoff_time text;
  END IF;
END $$;