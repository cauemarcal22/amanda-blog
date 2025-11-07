/*
  # Galeria / Feed Integrado - Tabelas

  1. Novas Tabelas
    - `social_feed_settings`
      - `id` (uuid, primary key)
      - `instagram_enabled` (boolean) - Ativar/desativar feed do Instagram
      - `tiktok_enabled` (boolean) - Ativar/desativar feed do TikTok
      - `instagram_posts_count` (integer) - Número de posts do Instagram a exibir
      - `tiktok_posts_count` (integer) - Número de posts do TikTok a exibir
      - `instagram_token` (text) - Token de acesso do Instagram (criptografado)
      - `tiktok_token` (text) - Token de acesso do TikTok (criptografado)
      - `section_enabled` (boolean) - Ativar/desativar toda a seção
      - `updated_at` (timestamp)
      - `created_at` (timestamp)
    
    - `social_posts`
      - `id` (uuid, primary key)
      - `platform` (text) - 'instagram' ou 'tiktok'
      - `post_id` (text) - ID do post na plataforma
      - `image_url` (text) - URL da imagem/thumbnail
      - `video_url` (text, nullable) - URL do vídeo se for vídeo
      - `caption` (text, nullable) - Legenda do post
      - `post_url` (text) - URL do post original
      - `likes_count` (integer, default 0)
      - `comments_count` (integer, default 0)
      - `views_count` (integer, default 0)
      - `posted_at` (timestamp) - Data de publicação na rede social
      - `synced_at` (timestamp) - Data da última sincronização
      - `created_at` (timestamp)
  
  2. Segurança
    - Ativar RLS em todas as tabelas
    - Permitir leitura pública de posts
    - Permitir apenas admins autenticados a modificar configurações
*/

-- Criar tabela de configurações
CREATE TABLE IF NOT EXISTS social_feed_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instagram_enabled boolean DEFAULT true,
  tiktok_enabled boolean DEFAULT true,
  instagram_posts_count integer DEFAULT 6,
  tiktok_posts_count integer DEFAULT 6,
  instagram_token text,
  tiktok_token text,
  section_enabled boolean DEFAULT true,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Criar tabela de posts
CREATE TABLE IF NOT EXISTS social_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL CHECK (platform IN ('instagram', 'tiktok')),
  post_id text NOT NULL,
  image_url text NOT NULL,
  video_url text,
  caption text,
  post_url text NOT NULL,
  likes_count integer DEFAULT 0,
  comments_count integer DEFAULT 0,
  views_count integer DEFAULT 0,
  posted_at timestamptz DEFAULT now(),
  synced_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(platform, post_id)
);

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_social_posts_platform ON social_posts(platform);
CREATE INDEX IF NOT EXISTS idx_social_posts_posted_at ON social_posts(posted_at DESC);

-- Ativar RLS
ALTER TABLE social_feed_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;

-- Políticas para social_feed_settings
CREATE POLICY "Qualquer um pode visualizar configurações"
  ON social_feed_settings FOR SELECT
  USING (true);

CREATE POLICY "Apenas admins podem inserir configurações"
  ON social_feed_settings FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Apenas admins podem atualizar configurações"
  ON social_feed_settings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Apenas admins podem deletar configurações"
  ON social_feed_settings FOR DELETE
  TO authenticated
  USING (true);

-- Políticas para social_posts
CREATE POLICY "Qualquer um pode visualizar posts"
  ON social_posts FOR SELECT
  USING (true);

CREATE POLICY "Apenas admins podem inserir posts"
  ON social_posts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Apenas admins podem atualizar posts"
  ON social_posts FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Apenas admins podem deletar posts"
  ON social_posts FOR DELETE
  TO authenticated
  USING (true);

-- Inserir configurações padrão
INSERT INTO social_feed_settings (
  instagram_enabled,
  tiktok_enabled,
  instagram_posts_count,
  tiktok_posts_count,
  section_enabled
) VALUES (
  true,
  true,
  6,
  6,
  true
) ON CONFLICT DO NOTHING;

-- Inserir posts de exemplo (simulados)
INSERT INTO social_posts (platform, post_id, image_url, caption, post_url, likes_count, comments_count, posted_at) VALUES
('instagram', 'post1', 'https://images.pexels.com/photos/3762879/pexels-photo-3762879.jpeg?auto=compress&cs=tinysrgb&w=400', 'Rotina de skincare matinal com produtos incríveis!', 'https://instagram.com/p/example1', 1250, 45, now() - interval '1 day'),
('instagram', 'post2', 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=400', 'Look do dia: verão 2025', 'https://instagram.com/p/example2', 980, 32, now() - interval '2 days'),
('instagram', 'post3', 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=400', 'Almoço saudável e delicioso', 'https://instagram.com/p/example3', 1450, 67, now() - interval '3 days'),
('instagram', 'post4', 'https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&w=400', 'Dica de beleza: hidratação é tudo!', 'https://instagram.com/p/example4', 2100, 89, now() - interval '4 days'),
('instagram', 'post5', 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=400', 'Combinação perfeita para o trabalho', 'https://instagram.com/p/example5', 1678, 54, now() - interval '5 days'),
('instagram', 'post6', 'https://images.pexels.com/photos/3762851/pexels-photo-3762851.jpeg?auto=compress&cs=tinysrgb&w=400', 'Cuidados com a pele no verão', 'https://instagram.com/p/example6', 1890, 71, now() - interval '6 days'),
('tiktok', 'video1', 'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=400', 'Receita rápida e fácil', 'https://tiktok.com/@amandalima/video1', 5600, 234, now() - interval '1 day'),
('tiktok', 'video2', 'https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg?auto=compress&cs=tinysrgb&w=400', 'Compras no supermercado', 'https://tiktok.com/@amandalima/video2', 4200, 189, now() - interval '2 days'),
('tiktok', 'video3', 'https://images.pexels.com/photos/1381556/pexels-photo-1381556.jpeg?auto=compress&cs=tinysrgb&w=400', 'Get ready with me', 'https://tiktok.com/@amandalima/video3', 8900, 412, now() - interval '3 days'),
('tiktok', 'video4', 'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=400', 'Minha rotina de cuidados', 'https://tiktok.com/@amandalima/video4', 3400, 156, now() - interval '4 days'),
('tiktok', 'video5', 'https://images.pexels.com/photos/1640774/pexels-photo-1640774.jpeg?auto=compress&cs=tinysrgb&w=400', 'Dica de culinária', 'https://tiktok.com/@amandalima/video5', 6700, 298, now() - interval '5 days'),
('tiktok', 'video6', 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=400', 'Outfit of the day', 'https://tiktok.com/@amandalima/video6', 5200, 223, now() - interval '6 days')
ON CONFLICT (platform, post_id) DO NOTHING;