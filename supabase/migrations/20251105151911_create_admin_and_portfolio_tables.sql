/*
  # Criar Tabelas de Administração e Portfólio

  1. Novas Tabelas
    - `admin_users`
      - `id` (uuid, primary key)
      - `username` (text, unique)
      - `email` (text, unique, referencia auth.users)
      - `permissions` (text array)
      - `created_at` (timestamptz)
      - `last_login` (timestamptz)
    
    - `portfolio_items`
      - `id` (uuid, primary key)
      - `company_name` (text)
      - `company_slug` (text, unique)
      - `category` (text)
      - `brand_icon` (text)
      - `description_html` (text)
      - `video_url` (text, nullable)
      - `local_images_path` (text, nullable)
      - `images` (text array)
      - `stats` (jsonb array)
      - `results` (jsonb array)
      - `social_links` (jsonb)
      - `is_active` (boolean)
      - `order_position` (integer)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Segurança
    - Habilitar RLS em ambas as tabelas
    - Políticas para admin_users: apenas usuários autenticados podem ler
    - Políticas para portfolio_items: leitura pública de itens ativos, escrita apenas autenticados
*/

-- Criar tabela admin_users
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  email text UNIQUE NOT NULL,
  permissions text[] DEFAULT ARRAY['read', 'write']::text[],
  created_at timestamptz DEFAULT now(),
  last_login timestamptz
);

-- Criar tabela portfolio_items
CREATE TABLE IF NOT EXISTS portfolio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  company_slug text UNIQUE NOT NULL,
  category text NOT NULL CHECK (category IN ('beleza', 'moda', 'alimentos', 'supermercados', 'tecnologia', 'outros')),
  brand_icon text DEFAULT 'fas fa-briefcase',
  description_html text NOT NULL,
  video_url text,
  local_images_path text,
  images text[] DEFAULT ARRAY[]::text[],
  stats jsonb DEFAULT '[]'::jsonb,
  results jsonb DEFAULT '[]'::jsonb,
  social_links jsonb DEFAULT '{}'::jsonb,
  is_active boolean DEFAULT true,
  order_position integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;

-- Políticas para admin_users
CREATE POLICY "Admin users podem ler próprios dados"
  ON admin_users FOR SELECT
  TO authenticated
  USING (auth.uid()::text = email OR auth.jwt()->>'email' = email);

CREATE POLICY "Admin users podem atualizar próprios dados"
  ON admin_users FOR UPDATE
  TO authenticated
  USING (auth.uid()::text = email OR auth.jwt()->>'email' = email);

-- Políticas para portfolio_items
CREATE POLICY "Leitura pública de itens ativos"
  ON portfolio_items FOR SELECT
  USING (is_active = true OR auth.role() = 'authenticated');

CREATE POLICY "Usuários autenticados podem inserir"
  ON portfolio_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Usuários autenticados podem atualizar"
  ON portfolio_items FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Usuários autenticados podem excluir"
  ON portfolio_items FOR DELETE
  TO authenticated
  USING (true);

-- Criar índices
CREATE INDEX IF NOT EXISTS idx_portfolio_category ON portfolio_items(category);
CREATE INDEX IF NOT EXISTS idx_portfolio_active ON portfolio_items(is_active);
CREATE INDEX IF NOT EXISTS idx_portfolio_order ON portfolio_items(order_position);

-- Inserir dados iniciais de portfólio
INSERT INTO portfolio_items (
  company_name,
  company_slug,
  category,
  brand_icon,
  description_html,
  video_url,
  local_images_path,
  images,
  stats,
  results,
  social_links,
  is_active,
  order_position
) VALUES
(
  'Beleza Natural',
  'beleza-natural',
  'beleza',
  'fas fa-spa',
  '<h3>Objetivos da Campanha</h3><p>A Beleza Natural buscava aumentar o conhecimento da marca entre o público jovem adulto.</p>',
  '/videos/beleza-natural/campanha-principal.mp4',
  '/images/campanhas/beleza-natural/',
  ARRAY['https://images.pexels.com/photos/3762879/pexels-photo-3762879.jpeg'],
  '[{"number": "150K+", "label": "Visualizações"}]'::jsonb,
  '[{"value": "+150K", "name": "Views"}]'::jsonb,
  '{"instagram": "https://instagram.com/belezanatural"}'::jsonb,
  true,
  1
),
(
  'Super Premium',
  'super-premium',
  'supermercados',
  'fas fa-shopping-cart',
  '<h3>Objetivos da Campanha</h3><p>O Super Premium queria destacar sua linha de produtos orgânicos.</p>',
  '/videos/super-premium/vida-saudavel.mp4',
  '/images/campanhas/super-premium/',
  ARRAY['https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg'],
  '[{"number": "300K+", "label": "Alcance"}]'::jsonb,
  '[{"value": "+300K", "name": "Alcance"}]'::jsonb,
  '{"website": "https://superpremium.com.br"}'::jsonb,
  true,
  2
),
(
  'Moda & Style',
  'moda-style',
  'moda',
  'fas fa-shirt',
  '<h3>Objetivos da Campanha</h3><p>A Moda & Style lançava sua coleção verão 2025.</p>',
  '/videos/moda-style/verao-2025.mp4',
  '/images/campanhas/moda-style/',
  ARRAY['https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg'],
  '[{"number": "200K+", "label": "Engajamento"}]'::jsonb,
  '[{"value": "+200K", "name": "Engajamento"}]'::jsonb,
  '{"instagram": "https://instagram.com/modastyle"}'::jsonb,
  true,
  3
),
(
  'Gourmet Foods',
  'gourmet-foods',
  'alimentos',
  'fas fa-utensils',
  '<h3>Objetivos da Campanha</h3><p>A Gourmet Foods queria expandir seu serviço de delivery.</p>',
  '/videos/gourmet-foods/gourmet-todo-dia.mp4',
  '/images/campanhas/gourmet-foods/',
  ARRAY['https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'],
  '[{"number": "120K+", "label": "Visualizações"}]'::jsonb,
  '[{"value": "+120K", "name": "Views"}]'::jsonb,
  '{"website": "https://gourmetfoods.com.br"}'::jsonb,
  true,
  4
);
