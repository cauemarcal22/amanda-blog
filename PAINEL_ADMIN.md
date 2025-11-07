# Painel Administrativo - Amanda Lima

## Como Acessar

1. **URL do Painel**: `https://seusite.com/admin`
2. **Blog Principal**: `https://seusite.com/` (index.html)

## Instalação e Configuração

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env` e preencha com suas credenciais do Supabase:

```bash
cp .env.example .env
```

Edite o arquivo `.env`:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_anon_key
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key
```

### 3. Criar Usuário Admin

Execute o script para criar o usuário administrador padrão:

```bash
npm run create-admin
```

Credenciais padrão:
- Email: `admin@amandalima.com`
- Senha: `Admin@2025`

**IMPORTANTE**: Altere a senha após o primeiro login!

### 4. Executar o Projeto

```bash
npm run dev
```

Acesse:
- Blog: `http://localhost:5173/`
- Admin: `http://localhost:5173/admin.html`

## Estrutura do Painel

### Dashboard Principal

- Estatísticas gerais
- Total de itens no portfólio
- Itens ativos
- Visitas totais e últimas 24h
- Ações rápidas

### Gerenciar Portfólio

Funcionalidades:
- ✅ Adicionar novos itens
- ✅ Editar itens existentes
- ✅ Excluir itens
- ✅ Ativar/desativar visibilidade
- ✅ Ordenar itens
- ✅ Filtrar por categoria

### Analytics

- Gráfico de visitas por hora (24h)
- Páginas mais visitadas
- Fontes de tráfego
- Lista de visitas recentes
- Estatísticas semanais e mensais

## Campos de um Item de Portfólio

### Campos Obrigatórios

1. **Nome da Empresa**: Nome que aparecerá no card
2. **Categoria**: beleza, moda, alimentos, supermercados, tecnologia, outros
3. **Descrição HTML**: Conteúdo completo da campanha com tags HTML

### Campos Opcionais

4. **Slug**: URL amigável (auto-gerado se vazio)
5. **Ícone**: Classe do FontAwesome (ex: `fas fa-spa`)
6. **Ordem**: Número para ordenação (padrão: 0)
7. **URL do Vídeo**: Caminho para o vídeo da campanha
8. **Caminho das Imagens**: Pasta local das imagens
9. **URLs de Imagens**: Array de links externos
10. **Estatísticas**: Métricas detalhadas (número + label)
11. **Resultados**: Resultados resumidos para o card (valor + nome)
12. **Links Sociais**: Instagram, website, etc.
13. **Status**: Ativo/Inativo

### Exemplo de Descrição HTML

```html
<h3>Objetivos da Campanha</h3>
<p>Descrição dos objetivos...</p>

<h3>Estratégia Desenvolvida</h3>
<p>Detalhes da estratégia...</p>

<h3>Resultados Alcançados</h3>
<p>Resultados obtidos...</p>
```

## Categorias Disponíveis

| Categoria | Slug | Descrição |
|-----------|------|-----------|
| Beleza & Cosméticos | `beleza` | Produtos de beleza |
| Moda & Lifestyle | `moda` | Vestuário e estilo |
| Alimentos | `alimentos` | Comidas e bebidas |
| Supermercados | `supermercados` | Redes de varejo |
| Tecnologia | `tecnologia` | Produtos tech |
| Outros | `outros` | Demais categorias |

## Ícones FontAwesome

Exemplos de ícones:

```
fas fa-spa          - Spa/Beleza
fas fa-shirt        - Moda
fas fa-utensils     - Alimentos
fas fa-shopping-cart - Supermercado
fas fa-laptop       - Tecnologia
fas fa-heart        - Genérico
fas fa-briefcase    - Negócios
```

Veja mais em: https://fontawesome.com/icons

## Banco de Dados

### Tabelas Criadas

1. **admin_users**: Usuários do painel
2. **portfolio_items**: Itens do portfólio
3. **site_analytics**: Analytics de visitas

### Segurança (RLS)

- ✅ Row Level Security ativo em todas as tabelas
- ✅ Políticas de leitura pública para itens ativos
- ✅ Políticas de escrita apenas para autenticados
- ✅ Analytics: inserção anônima, leitura autenticada

## Integração com o Blog

O blog principal (`index.html`) continua funcionando de forma independente.

Para carregar dados dinamicamente do Supabase no blog, adicione no `<head>` do `index.html`:

```html
<meta name="supabase-url" content="https://seu-projeto.supabase.co">
<meta name="supabase-key" content="sua_anon_key">
<script src="/admin-integration.js"></script>
```

## Deploy

### Netlify

1. Build command: `npm run build`
2. Publish directory: `dist`
3. O arquivo `_redirects` já está configurado

### Vercel

1. Build command: `npm run build`
2. Output directory: `dist`
3. O arquivo `vercel.json` já está configurado

### Variáveis de Ambiente

Adicione no painel do seu hosting:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_anon_key
```

## Funcionalidades Futuras

Sugestões para expandir:

- [ ] Upload de imagens direto para Supabase Storage
- [ ] Editor WYSIWYG para descrição
- [ ] Múltiplos usuários admin
- [ ] Sistema de permissões granular
- [ ] Galeria de vídeos
- [ ] Exportação de relatórios
- [ ] Integração com Instagram API
- [ ] Backup automático

## Solução de Problemas

### Erro ao fazer login

1. Verifique se o usuário admin foi criado no Supabase Auth
2. Confirme que as variáveis de ambiente estão corretas
3. Verifique se o email foi confirmado

### Erro ao salvar itens

1. Confirme que você está autenticado
2. Verifique as políticas RLS no Supabase
3. Confira os logs do navegador (F12 > Console)

### Página em branco

1. Limpe o cache do navegador
2. Verifique erros no console
3. Confirme que o build foi executado

## Suporte

Para dúvidas ou problemas:

1. Verifique o arquivo `ADMIN_SETUP.md`
2. Consulte a documentação do Supabase
3. Verifique os logs do navegador
4. Revise as políticas RLS no Supabase Dashboard

---

**Desenvolvido para Amanda Lima - Influenciadora Digital**
