/*
  # Criar Tabela de Analytics

  1. Nova Tabela
    - `site_analytics`
      - `id` (uuid, primary key)
      - `page_url` (text)
      - `visitor_ip` (text, nullable)
      - `user_agent` (text, nullable)
      - `referrer` (text, nullable)
      - `created_at` (timestamptz)

  2. Segurança
    - Habilitar RLS
    - Permitir inserção anônima (para tracking)
    - Leitura apenas para usuários autenticados
*/

-- Criar tabela site_analytics
CREATE TABLE IF NOT EXISTS site_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_url text NOT NULL,
  visitor_ip text,
  user_agent text,
  referrer text,
  created_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE site_analytics ENABLE ROW LEVEL SECURITY;

-- Políticas
CREATE POLICY "Qualquer um pode inserir analytics"
  ON site_analytics FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Apenas autenticados podem ler analytics"
  ON site_analytics FOR SELECT
  TO authenticated
  USING (true);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_analytics_created ON site_analytics(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_page ON site_analytics(page_url);
