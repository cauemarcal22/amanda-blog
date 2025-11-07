/*
  # Criar Tabela de Configuração da Seção "Sobre"

  1. Nova Tabela
    - `about_section`
      - `id` (uuid, primary key)
      - `background_image_url` (text, nullable)
      - `profile_photo_url` (text, nullable)
      - `title` (text)
      - `subtitle` (text)
      - `main_text` (text)
      - `work_style_text` (text)
      - `face_detection_enabled` (boolean)
      - `face_coordinates` (jsonb) - armazena coordenadas faciais
      - `highlight_color` (text) - cor do destaque na face
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Segurança
    - Habilitar RLS
    - Leitura pública
    - Escrita apenas para usuários autenticados

  3. Dados Iniciais
    - Inserir configuração padrão
*/

-- Criar tabela about_section
CREATE TABLE IF NOT EXISTS about_section (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  background_image_url text,
  profile_photo_url text,
  title text DEFAULT 'Sobre Amanda',
  subtitle text DEFAULT 'Conheça minha trajetória e estilo de trabalho',
  main_text text DEFAULT 'Sou Amanda Lima, influenciadora digital e criadora de conteúdo especializada em conectar marcas aos seus públicos de forma autêntica e estratégica.',
  work_style_text text DEFAULT 'Meu trabalho vai além de simples posts. Produzo vídeos publicitários personalizados para cada marca, criando narrativas envolventes que convertem visualizações em vendas.',
  face_detection_enabled boolean DEFAULT false,
  face_coordinates jsonb DEFAULT '{}'::jsonb,
  highlight_color text DEFAULT '#a82b83',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE about_section ENABLE ROW LEVEL SECURITY;

-- Políticas
CREATE POLICY "Leitura pública da seção sobre"
  ON about_section FOR SELECT
  USING (true);

CREATE POLICY "Apenas autenticados podem atualizar"
  ON about_section FOR UPDATE
  TO authenticated
  USING (true);

-- Inserir configuração padrão
INSERT INTO about_section (
  title,
  subtitle,
  main_text,
  work_style_text,
  face_detection_enabled,
  highlight_color
) VALUES (
  'Sobre Amanda',
  'Conheça minha trajetória e estilo de trabalho',
  'Sou Amanda Lima, influenciadora digital e criadora de conteúdo especializada em conectar marcas aos seus públicos de forma autêntica e estratégica. Com anos de experiência no mercado digital, desenvolvo campanhas que geram resultados reais e engajamento genuíno.',
  'Meu trabalho vai além de simples posts. Produzo vídeos publicitários personalizados para cada marca, criando narrativas envolventes que convertem visualizações em vendas. Atuo com diversos setores como beleza, alimentos, supermercados, moda e muito mais.',
  true,
  '#a82b83'
)
ON CONFLICT DO NOTHING;
