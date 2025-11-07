/*
  # Criar Tabela de Configurações do Feed Social

  1. Nova Tabela
    - `social_feed_settings`
      - `id` (uuid, primary key)
      - `platform` (text, unique) - 'instagram' ou 'tiktok'
      - `profile_url` (text)
      - `username` (text)
      - `is_enabled` (boolean)
      - `posts_count` (integer)
      - `last_synced` (timestamptz, nullable)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Segurança
    - Habilitar RLS
    - Leitura pública (para exibir no site)
    - Escrita apenas para usuários autenticados

  3. Dados Iniciais
    - Configurar Instagram com @amandalimacantora
    - Configurar TikTok (desabilitado por padrão)
*/

-- Criar tabela social_feed_settings
CREATE TABLE IF NOT EXISTS social_feed_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text UNIQUE NOT NULL CHECK (platform IN ('instagram', 'tiktok')),
  profile_url text NOT NULL,
  username text NOT NULL,
  is_enabled boolean DEFAULT true,
  posts_count integer DEFAULT 12,
  last_synced timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE social_feed_settings ENABLE ROW LEVEL SECURITY;

-- Políticas
CREATE POLICY "Leitura pública das configurações"
  ON social_feed_settings FOR SELECT
  USING (true);

CREATE POLICY "Apenas autenticados podem atualizar"
  ON social_feed_settings FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Apenas autenticados podem inserir"
  ON social_feed_settings FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Inserir configurações iniciais
INSERT INTO social_feed_settings (platform, profile_url, username, is_enabled, posts_count)
VALUES 
  ('instagram', 'https://www.instagram.com/amandalimacantora/', 'amandalimacantora', true, 12),
  ('tiktok', 'https://tiktok.com/@amandalima', 'amandalima', false, 6)
ON CONFLICT (platform) DO NOTHING;
