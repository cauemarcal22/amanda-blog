# Configuração do Painel Administrativo

## Acesso ao Painel

- URL: `https://seusite.com/admin`
- Login: Acesse `/admin` para fazer login

## Configuração Inicial

### 1. Criar Usuário Admin no Supabase

Como as migrações do banco de dados já foram aplicadas, você precisa criar o usuário admin manualmente no Supabase:

1. Acesse o Supabase Dashboard
2. Vá em Authentication > Users
3. Clique em "Add User"
4. Preencha:
   - Email: `admin@amandalima.com` (ou seu email)
   - Password: Crie uma senha segura
   - Auto Confirm User: ✓ (marque)
5. Clique em "Create User"

### 2. Verificar Tabelas

As seguintes tabelas foram criadas automaticamente:

- `admin_users` - Usuários do painel admin
- `portfolio_items` - Itens do portfólio
- `site_analytics` - Analytics do site

### 3. Dados Iniciais

Os seguintes itens de portfólio já foram adicionados:

1. Beleza Natural (Beleza & Cosméticos)
2. Super Premium (Supermercados)
3. Moda & Style (Moda & Lifestyle)
4. Gourmet Foods (Alimentos)

## Funcionalidades do Painel

### Dashboard Principal
- Visão geral com estatísticas
- Total de itens no portfólio
- Itens ativos
- Visitas totais
- Visitas nas últimas 24h

### Gerenciar Portfólio
- Adicionar novos itens
- Editar itens existentes
- Excluir itens
- Ativar/desativar itens
- Ordenar itens

### Analytics
- Gráfico de visitas por hora
- Páginas mais visitadas
- Fontes de tráfego
- Lista de visitas recentes

## Estrutura de um Item de Portfólio

Cada item possui:

- Nome da empresa
- Slug (URL amigável)
- Categoria (beleza, moda, alimentos, supermercados, tecnologia, outros)
- Ícone do FontAwesome
- Descrição HTML (com tags `<h3>` e `<p>`)
- URL do vídeo
- Caminho das imagens locais
- Array de URLs de imagens
- Array de estatísticas (número + label)
- Array de resultados (valor + nome)
- Links sociais (Instagram, website, etc.)
- Status ativo/inativo
- Posição de ordenação

## Categorias Disponíveis

- Beleza & Cosméticos (`beleza`)
- Moda & Lifestyle (`moda`)
- Alimentos (`alimentos`)
- Supermercados (`supermercados`)
- Tecnologia (`tecnologia`)
- Outros (`outros`)

## Ícones FontAwesome

Use classes do FontAwesome para os ícones:

- `fas fa-spa` - Spa/Beleza
- `fas fa-shirt` - Moda
- `fas fa-utensils` - Alimentos
- `fas fa-shopping-cart` - Supermercado
- `fas fa-laptop` - Tecnologia
- `fas fa-briefcase` - Genérico

## Segurança

- Row Level Security (RLS) está ativado em todas as tabelas
- Apenas usuários autenticados podem acessar o painel
- Analytics são coletados de forma anônima
- Políticas de segurança implementadas:
  - Leitura pública dos itens ativos
  - Escrita apenas para usuários autenticados
  - Analytics: inserção pública, leitura restrita

## Integração com o Blog

O blog principal (`index.html`) pode carregar dados do Supabase automaticamente.

Para ativar, adicione no `<head>` do `index.html`:

```html
<meta name="supabase-url" content="SUA_SUPABASE_URL">
<meta name="supabase-key" content="SUA_SUPABASE_ANON_KEY">
<script src="/admin-integration.js"></script>
```

## Suporte

Para problemas ou dúvidas sobre o painel administrativo, verifique:

1. Se o usuário admin foi criado corretamente no Supabase Auth
2. Se as variáveis de ambiente estão configuradas (`.env`)
3. Se as migrações do banco foram aplicadas com sucesso
4. Se o RLS está ativado e as políticas foram criadas

## Próximos Passos

1. Faça login no painel com suas credenciais
2. Adicione ou edite os itens do portfólio
3. Monitore as analytics do site
4. Personalize as campanhas conforme necessário
