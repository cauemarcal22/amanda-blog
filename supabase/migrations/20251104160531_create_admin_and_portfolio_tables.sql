/*
  # Create Admin Panel Tables

  1. New Tables
    - `admin_users`
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `password_hash` (text)
      - `username` (text, unique)
      - `permissions` (jsonb, array of permissions)
      - `created_at` (timestamptz)
      - `last_login` (timestamptz)
    
    - `portfolio_items`
      - `id` (uuid, primary key)
      - `company_name` (text)
      - `company_slug` (text, unique)
      - `category` (text)
      - `brand_icon` (text)
      - `description_html` (text)
      - `video_url` (text)
      - `local_images_path` (text)
      - `images` (jsonb, array of image URLs)
      - `stats` (jsonb, array of stat objects)
      - `results` (jsonb, array of result objects)
      - `social_links` (jsonb)
      - `is_active` (boolean)
      - `order_position` (integer)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `site_analytics`
      - `id` (uuid, primary key)
      - `page_url` (text)
      - `visitor_ip` (text)
      - `user_agent` (text)
      - `referrer` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated admin users
*/

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  username text UNIQUE NOT NULL,
  permissions jsonb DEFAULT '["read", "write"]'::jsonb,
  created_at timestamptz DEFAULT now(),
  last_login timestamptz
);

-- Create portfolio_items table
CREATE TABLE IF NOT EXISTS portfolio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  company_slug text UNIQUE NOT NULL,
  category text NOT NULL,
  brand_icon text DEFAULT 'fas fa-briefcase',
  description_html text NOT NULL,
  video_url text,
  local_images_path text,
  images jsonb DEFAULT '[]'::jsonb,
  stats jsonb DEFAULT '[]'::jsonb,
  results jsonb DEFAULT '[]'::jsonb,
  social_links jsonb DEFAULT '{}'::jsonb,
  is_active boolean DEFAULT true,
  order_position integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create site_analytics table
CREATE TABLE IF NOT EXISTS site_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_url text NOT NULL,
  visitor_ip text,
  user_agent text,
  referrer text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_analytics ENABLE ROW LEVEL SECURITY;

-- Admin users policies (restrict to authenticated users only)
CREATE POLICY "Only authenticated admins can read admin_users"
  ON admin_users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only authenticated admins can update their own profile"
  ON admin_users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Portfolio items policies (public read, authenticated write)
CREATE POLICY "Anyone can view active portfolio items"
  ON portfolio_items FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Authenticated admins can view all portfolio items"
  ON portfolio_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated admins can insert portfolio items"
  ON portfolio_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated admins can update portfolio items"
  ON portfolio_items FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated admins can delete portfolio items"
  ON portfolio_items FOR DELETE
  TO authenticated
  USING (true);

-- Site analytics policies (insert only for anon, read for authenticated)
CREATE POLICY "Anyone can insert site analytics"
  ON site_analytics FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Only authenticated admins can view analytics"
  ON site_analytics FOR SELECT
  TO authenticated
  USING (true);

-- Insert default portfolio items from existing data
INSERT INTO portfolio_items (company_name, company_slug, category, brand_icon, description_html, video_url, local_images_path, images, stats, results, social_links, order_position) VALUES
('Beleza Natural', 'beleza-natural', 'beleza', 'fas fa-spa', '<h3>Objetivos da Campanha</h3><p>A Beleza Natural buscava aumentar o conhecimento da marca entre o público jovem adulto (18-35 anos) e impulsionar as vendas de sua nova linha de cuidados faciais. O desafio era comunicar os benefícios dos produtos de forma autêntica e engajante.</p><h3>Estratégia Desenvolvida</h3><p>Criamos uma campanha focada em "beleza real" e "cuidado autêntico". Desenvolvemos uma série de 5 vídeos mostrando minha rotina de skincare matinal e noturna, utilizando os produtos da marca de forma natural e espontânea.</p><h3>Resultados Alcançados</h3><p>A campanha superou todas as expectativas com +150.000 visualizações orgânicas, taxa de engajamento de 8.5% e aumento de 25% nas vendas online durante o período da campanha. O vídeo principal se tornou viral no TikTok e Instagram Reels.</p>', '/videos/beleza-natural/campanha-principal.mp4', '/images/campanhas/beleza-natural/', '["https://images.pexels.com/photos/3762879/pexels-photo-3762879.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/3762851/pexels-photo-3762851.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb, '[{"number": "150K+", "label": "Visualizações"}, {"number": "8.5%", "label": "Taxa Engajamento"}, {"number": "25%", "label": "Aumento Vendas"}, {"number": "2.3K", "label": "Comentários"}]'::jsonb, '[{"value": "+150K", "name": "Views"}, {"value": "+25%", "name": "Vendas"}]'::jsonb, '{"instagram": "https://instagram.com/belezanatural"}'::jsonb, 1),
('Super Premium', 'super-premium', 'supermercados', 'fas fa-shopping-cart', '<h3>Objetivos da Campanha</h3><p>O Super Premium queria destacar sua linha de produtos orgânicos e sustentáveis, aumentando o tráfego nas lojas físicas e vendas online. O foco era educar o consumidor sobre os benefícios dos alimentos orgânicos.</p><h3>Estratégia Desenvolvida</h3><p>Criamos uma campanha educativa "Vida Saudável Começa no Mercado". Produzi 8 vídeos curtos mostrando como escolher produtos orgânicos, receitas rápidas e saudáveis, além de dicas de armazenamento.</p><h3>Resultados Alcançados</h3><p>A campanha gerou +300.000 impressões, aumentou o tráfego no site em 40% e resultou em 15% de aumento nas vendas de produtos orgânicos. Os vídeos foram compartilhados nas redes sociais do supermercado.</p>', '/videos/super-premium/vida-saudavel.mp4', '/images/campanhas/super-premium/', '["https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1435904/pexels-photo-1435904.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1153369/pexels-photo-1153369.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb, '[{"number": "300K+", "label": "Impressões"}, {"number": "40%", "label": "Aumento Tráfego"}, {"number": "15%", "label": "Vendas Orgânicos"}, {"number": "1.8K", "label": "Shares"}]'::jsonb, '[{"value": "+300K", "name": "Alcance"}, {"value": "+40%", "name": "Tráfego"}]'::jsonb, '{"website": "https://superpremium.com.br"}'::jsonb, 2),
('Moda & Style', 'moda-style', 'moda', 'fas fa-shirt', '<h3>Objetivos da Campanha</h3><p>A Moda & Style lançava sua coleção verão 2025 e precisava gerar buzz e conversões entre o público feminino 20-40 anos. O objetivo era mostrar versatilidade e qualidade das peças.</p><h3>Estratégia Desenvolvida</h3><p>Desenvolvemos a campanha "Verão Sem Limites" com 12 looks diferentes para diversas ocasiões. Criei vídeos de "get ready with me", combinações de peças e dicas de styling para maximizar o guarda-roupa.</p><h3>Resultados Alcançados</h3><p>A campanha alcançou +200.000 usuários únicos, gerou taxa de engajamento de 12% e converteu 60% mais vendas online durante o período. Vários looks se tornaram trending no Instagram.</p>', '/videos/moda-style/verao-2025.mp4', '/images/campanhas/moda-style/', '["https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1381556/pexels-photo-1381556.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb, '[{"number": "200K+", "label": "Usuários Únicos"}, {"number": "12%", "label": "Engajamento"}, {"number": "60%", "label": "Mais Conversões"}, {"number": "3.2K", "label": "Salvos"}]'::jsonb, '[{"value": "+200K", "name": "Engajamento"}, {"value": "+60%", "name": "Conversões"}]'::jsonb, '{"instagram": "https://instagram.com/modastyle"}'::jsonb, 3),
('Gourmet Foods', 'gourmet-foods', 'alimentos', 'fas fa-utensils', '<h3>Objetivos da Campanha</h3><p>A Gourmet Foods queria expandir seu serviço de delivery e educar o mercado sobre pratos gourmet acessíveis. O desafio era quebrar a percepção de que comida gourmet é apenas para ocasiões especiais.</p><h3>Estratégia Desenvolvida</h3><p>Criamos "Gourmet Todo Dia" - uma série de 10 vídeos mostrando diferentes pratos em situações cotidianas. Destaquei a qualidade, sabor e conveniência do delivery, sempre de forma natural e apetitosa.</p><h3>Resultados Alcançados</h3><p>Alcançamos +120.000 visualizações, aumento de 35% nos pedidos online e expansão da base de clientes em 28%. Os vídeos geraram várias menções espontâneas de seguidores testando os pratos.</p>', '/videos/gourmet-foods/gourmet-todo-dia.mp4', '/images/campanhas/gourmet-foods/', '["https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1640774/pexels-photo-1640774.jpeg?auto=compress&cs=tinysrgb&w=800", "https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg?auto=compress&cs=tinysrgb&w=800"]'::jsonb, '[{"number": "120K+", "label": "Visualizações"}, {"number": "35%", "label": "Aumento Pedidos"}, {"number": "28%", "label": "Novos Clientes"}, {"number": "950", "label": "Menções"}]'::jsonb, '[{"value": "+120K", "name": "Views"}, {"value": "+35%", "name": "Pedidos"}]'::jsonb, '{"website": "https://gourmetfoods.com.br"}'::jsonb, 4);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for portfolio_items
CREATE TRIGGER update_portfolio_items_updated_at 
  BEFORE UPDATE ON portfolio_items 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();
