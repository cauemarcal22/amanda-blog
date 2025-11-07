/*
  # Configurações de Feed Social

  1. Nova Tabela
    - `social_feed_settings`
      - `id` (uuid, primary key)
      - `platform` (text) - 'instagram' ou 'tiktok'
      - `profile_url` (text) - URL completa do perfil
      - `username` (text) - Username extraído
      - `is_enabled` (boolean) - Se o feed está ativo
      - `posts_count` (int) - Número de posts para mostrar
      - `last_synced` (timestamptz) - Última sincronização
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Segurança
    - Enable RLS
    - Políticas de leitura pública
    - Políticas de escrita apenas para autenticados
*/

CREATE TABLE IF NOT EXISTS social_feed_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL CHECK (platform IN ('instagram', 'tiktok')),
  profile_url text NOT NULL,
  username text NOT NULL,
  is_enabled boolean DEFAULT true,
  posts_count int DEFAULT 12,
  last_synced timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(platform)
);

ALTER TABLE social_feed_settings ENABLE ROW LEVEL SECURITY;

-- Política de leitura pública
CREATE POLICY "Anyone can read social feed settings"
  ON social_feed_settings
  FOR SELECT
  TO public
  USING (true);

-- Política de inserção para autenticados
CREATE POLICY "Authenticated users can insert social feed settings"
  ON social_feed_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Política de atualização para autenticados
CREATE POLICY "Authenticated users can update social feed settings"
  ON social_feed_settings
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Política de exclusão para autenticados
CREATE POLICY "Authenticated users can delete social feed settings"
  ON social_feed_settings
  FOR DELETE
  TO authenticated
  USING (true);

-- Inserir configurações padrão
INSERT INTO social_feed_settings (platform, profile_url, username, is_enabled, posts_count)
VALUES 
  ('instagram', 'https://instagram.com/amandalima', 'amandalima', true, 12),
  ('tiktok', 'https://tiktok.com/@amandalima', 'amandalima', true, 6)
ON CONFLICT (platform) DO NOTHING;