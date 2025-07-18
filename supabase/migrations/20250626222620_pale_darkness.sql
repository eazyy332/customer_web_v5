-- Create how_it_works_steps table
CREATE TABLE IF NOT EXISTS how_it_works_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  icon_name text NOT NULL,
  color text NOT NULL,
  sequence integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  color_hex text,
  icon_url text
);

-- Add comment to icon_url column separately
COMMENT ON COLUMN how_it_works_steps.icon_url IS 'URL to the uploaded icon image';

-- Disable RLS for public access
ALTER TABLE how_it_works_steps DISABLE ROW LEVEL SECURITY;

-- Create trigger for updated_at only if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'how_it_works_steps_updated_at'
    AND tgrelid = 'how_it_works_steps'::regclass
  ) THEN
    CREATE TRIGGER how_it_works_steps_updated_at
      BEFORE UPDATE ON how_it_works_steps
      FOR EACH ROW
      EXECUTE FUNCTION handle_updated_at();
  END IF;
END $$;

-- Insert initial data only if table is empty
INSERT INTO how_it_works_steps (number, title, description, icon_name, color, sequence, color_hex, icon_url)
SELECT
  '01', 'Pick Your Service', 'Choose from Easy Bag, Wash & Iron, Dry Cleaning, or Custom services. Select your preferred pickup time.', 'Calendar', 'primary', 1, '#2C70E8', 'https://images.pexels.com/photos/3760529/pexels-photo-3760529.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
WHERE NOT EXISTS (SELECT 1 FROM how_it_works_steps WHERE sequence = 1);

INSERT INTO how_it_works_steps (number, title, description, icon_name, color, sequence, color_hex, icon_url)
SELECT
  '02', 'Schedule Pickup & Delivery', 'Set your convenient pickup and delivery times. We work around your schedule, 7 days a week.', 'Truck', 'secondary', 2, '#0ea5e9', 'https://images.pexels.com/photos/4393668/pexels-photo-4393668.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
WHERE NOT EXISTS (SELECT 1 FROM how_it_works_steps WHERE sequence = 2);

INSERT INTO how_it_works_steps (number, title, description, icon_name, color, sequence, color_hex, icon_url)
SELECT
  '03', 'We Collect, Clean & Perfect', 'Our team picks up, professionally cleans, and prepares your items with premium care and attention.', 'Sparkles', 'success', 3, '#22c55e', 'https://images.pexels.com/photos/5591663/pexels-photo-5591663.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
WHERE NOT EXISTS (SELECT 1 FROM how_it_works_steps WHERE sequence = 3);

INSERT INTO how_it_works_steps (number, title, description, icon_name, color, sequence, color_hex, icon_url)
SELECT
  '04', 'Fresh Delivery to You', 'Receive your perfectly cleaned items at your doorstep, ready to wear and perfectly presented.', 'Home', 'warning', 4, '#f59e0b', 'https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop'
WHERE NOT EXISTS (SELECT 1 FROM how_it_works_steps WHERE sequence = 4);