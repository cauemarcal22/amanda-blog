/*
  # Create Portfolio and Analytics Tables

  1. New Tables
    - `portfolio_items`: Stores portfolio entries for the admin panel
      - `id` (uuid, primary key)
      - `company_name` (text): Name of the company/brand
      - `company_slug` (text): URL-friendly slug
      - `category` (text): Category of the work (e.g., Cosméticos, Beleza)
      - `brand_icon` (text): Icon class for display
      - `is_active` (boolean): Whether the item is visible on the portfolio
      - `order_position` (integer): Display order
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `site_analytics`: Tracks website visits and interactions
      - `id` (uuid, primary key)
      - `page_path` (text): Page path visited
      - `visitor_ip` (text): Visitor IP address (anonymized)
      - `session_id` (text): Session identifier
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Create public read policies for analytics (authenticated access only)
    - Create admin-only write policies
*/

CREATE TABLE IF NOT EXISTS portfolio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  company_slug text NOT NULL UNIQUE,
  category text NOT NULL,
  brand_icon text DEFAULT 'fab fa-star',
  is_active boolean DEFAULT true,
  order_position integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_path text DEFAULT '/',
  visitor_ip text,
  session_id text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Portfolio items are publicly readable"
  ON portfolio_items FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admin can manage portfolio items"
  ON portfolio_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.jwt() ->> 'email' = 'admin@admin.com');

CREATE POLICY "Admin can update portfolio items"
  ON portfolio_items FOR UPDATE
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'admin@admin.com')
  WITH CHECK (auth.jwt() ->> 'email' = 'admin@admin.com');

CREATE POLICY "Admin can delete portfolio items"
  ON portfolio_items FOR DELETE
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'admin@admin.com');

CREATE POLICY "Analytics are readable by admins"
  ON site_analytics FOR SELECT
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'admin@admin.com');

CREATE POLICY "Analytics can be inserted by anyone"
  ON site_analytics FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE INDEX idx_portfolio_active ON portfolio_items(is_active);
CREATE INDEX idx_portfolio_order ON portfolio_items(order_position);
CREATE INDEX idx_analytics_created_at ON site_analytics(created_at);
