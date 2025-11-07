/*
  # Configuração do Feed Social - Amanda Lima Cantora

  1. Nova Tabela
    - `social_feed_settings`
      - `id` (uuid, primary key)
      - `platform` (text) - instagram ou tiktok
      - `profile_url` (text) - URL completa do perfil
      - `username` (text) - Username extraído
      - `is_enabled` (boolean) - Feed ativo/inativo
      - `posts_count` (int) - Quantidade de posts para exibir
      - `last_synced` (timestamp) - Última sincronização
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Segurança
    - Enable RLS na tabela
    - Política de leitura pública (para exibir no site)
    - Política de escrita apenas para usuários autenticados

  3. Dados Iniciais
    - Instagram: amandalimacantora
    - URL: https://www.instagram.com/amandalimacantora/
*/

-- Criar tabela de configurações do feed social
CREATE TABLE IF NOT EXISTS social_feed_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL UNIQUE,
  profile_url text NOT NULL,
  username text NOT NULL,
  is_enabled boolean DEFAULT true,
  posts_count integer DEFAULT 12,
  last_synced timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE social_feed_settings ENABLE ROW LEVEL SECURITY;

-- Política: Qualquer um pode ler (para exibir no site)
CREATE POLICY "Anyone can read social feed settings"
  ON social_feed_settings
  FOR SELECT
  TO public
  USING (true);

-- Política: Apenas usuários autenticados podem atualizar
CREATE POLICY "Authenticated users can update social feed settings"
  ON social_feed_settings
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Política: Apenas usuários autenticados podem inserir
CREATE POLICY "Authenticated users can insert social feed settings"
  ON social_feed_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Inserir configuração do Instagram da Amanda Lima Cantora
INSERT INTO social_feed_settings (platform, profile_url, username, is_enabled, posts_count)
VALUES 
  ('instagram', 'https://www.instagram.com/amandalimacantora/', 'amandalimacantora', true, 12),
  ('tiktok', 'https://tiktok.com/@amandalima', 'amandalima', false, 6)
ON CONFLICT (platform) DO UPDATE
SET 
  profile_url = EXCLUDED.profile_url,
  username = EXCLUDED.username,
  is_enabled = EXCLUDED.is_enabled,
  posts_count = EXCLUDED.posts_count,
  updated_at = now();
