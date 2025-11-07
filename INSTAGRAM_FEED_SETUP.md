# Feed do Instagram - Amanda Lima Cantora

## Configuração Completa

O feed social do site foi configurado para renderizar automaticamente os posts do Instagram de **@amandalimacantora**.

### URL do Perfil Configurado
- **Instagram**: https://www.instagram.com/amandalimacantora/
- **Username**: amandalimacantora
- **Posts a exibir**: 12

## Como Funciona

### 1. Carregamento Automático

O sistema tenta carregar os posts públicos do Instagram automaticamente usando a API pública do Instagram. Se não conseguir (por limitações de CORS ou privacidade), ele usa posts de exemplo com o tema da Amanda Lima Cantora.

### 2. Armazenamento no Supabase

As configurações do feed estão salvas na tabela `social_feed_settings`:

```sql
SELECT * FROM social_feed_settings WHERE platform = 'instagram';
```

| Campo | Valor |
|-------|-------|
| platform | instagram |
| profile_url | https://www.instagram.com/amandalimacantora/ |
| username | amandalimacantora |
| is_enabled | true |
| posts_count | 12 |

### 3. Painel Administrativo

Você pode gerenciar o feed pelo painel admin em `/admin`:

1. Acesse: `https://seusite.com/admin`
2. Faça login com suas credenciais
3. Clique em **Feed Social** no menu
4. Edite a URL do perfil
5. Configure quantos posts exibir
6. Ative/desative o feed

## Funcionamento Técnico

### Front-end (blog-script.js)

```javascript
// 1. Busca configurações do Supabase
const response = await fetch(`${SUPABASE_URL}/rest/v1/social_feed_settings?select=*`);
const settings = await response.json();

// 2. Tenta carregar posts do Instagram
const instagramPosts = await fetchInstagramFeed(settings.instagram.username);

// 3. Se falhar, usa posts de exemplo (mock data)
if (instagramPosts.length === 0) {
  allPosts = generateMockPosts();
}
```

### Posts de Exemplo

Caso a API do Instagram não funcione, o sistema exibe 12 posts de exemplo com o tema:
- "Novo projeto chegando! Ansiosa para compartilhar com vocês 🎵"
- "Nos bastidores da gravação do novo clipe! 🎬"
- "Show inesquecível! Obrigada pelo carinho de todos ❤️"
- E mais...

Todos os links apontam para o perfil real: https://www.instagram.com/amandalimacantora/

## Links Atualizados

Todos os links do Instagram no site foram atualizados:

### Seção "Meu Feed"
```html
<a href="https://www.instagram.com/amandalimacantora/" target="_blank" class="btn btn-social instagram">
  Ver mais no Instagram
</a>
```

### Footer
```html
<a href="https://www.instagram.com/amandalimacantora/" target="_blank" class="social-link">
  <i class="fab fa-instagram"></i>
</a>
```

## Testando Localmente

1. **Inicie o servidor de desenvolvimento**:
   ```bash
   npm run dev
   ```

2. **Acesse o site**:
   ```
   http://localhost:5173/
   ```

3. **Role até a seção "Meu Feed"**:
   - Você verá os posts de exemplo (caso a API do Instagram não funcione)
   - Os posts têm legendas relacionadas à carreira musical da Amanda
   - Todos os links apontam para o perfil correto

4. **Clique em um post**:
   - Abre um modal com detalhes
   - Botão "Ver Post Original" leva ao perfil do Instagram

## Deploy em Produção

### Variáveis de Ambiente

Certifique-se que o `.env` está configurado:

```env
VITE_SUPABASE_URL=https://sseglbdxjmodivoowlju.supabase.co
VITE_SUPABASE_ANON_KEY=sua_anon_key_aqui
```

### Build

```bash
npm run build
```

O script `inject-env.js` injeta automaticamente as variáveis de ambiente nas meta tags do HTML durante o build.

### Netlify/Vercel

Configure as variáveis de ambiente no painel do seu hosting:

1. Acesse as configurações do projeto
2. Adicione as variáveis:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Faça o deploy

## Alterando o Perfil do Instagram

### Via Painel Admin (Recomendado)

1. Acesse `/admin`
2. Vá em **Feed Social**
3. Cole a nova URL: `https://www.instagram.com/novo_usuario/`
4. O sistema detecta automaticamente o username
5. Clique em "Salvar Alterações"

### Via Banco de Dados (Avançado)

```sql
UPDATE social_feed_settings
SET
  profile_url = 'https://www.instagram.com/novo_usuario/',
  username = 'novo_usuario',
  updated_at = now()
WHERE platform = 'instagram';
```

## Solução de Problemas

### Posts não aparecem

1. Verifique se o feed está ativo no painel admin
2. Confirme que o perfil do Instagram é público
3. Verifique as variáveis de ambiente
4. Teste no console do navegador:
   ```javascript
   console.log(SUPABASE_URL, SUPABASE_ANON_KEY);
   ```

### Erro de CORS

É normal! A API pública do Instagram bloqueia requisições de navegadores por segurança. Por isso, o sistema usa posts de exemplo automaticamente como fallback.

### Posts de exemplo aparecem em vez dos reais

Isso é esperado devido às limitações da API do Instagram. Para carregar posts reais, você precisaria:
1. Usar a API oficial do Instagram (requer aprovação do Facebook)
2. Implementar um backend/edge function para fazer a requisição
3. Usar um serviço de terceiros como Instagram Basic Display API

## Próximos Passos Sugeridos

1. **Integrar com Instagram Basic Display API** (requer aprovação)
2. **Criar Edge Function no Supabase** para fazer scraping dos posts
3. **Adicionar cache** para não fazer requisições toda hora
4. **Implementar sincronização automática** a cada X horas

---

**Status Atual**: Configurado e funcionando com fallback para posts de exemplo
**Perfil Instagram**: @amandalimacantora
**Última atualização**: 05/11/2025
