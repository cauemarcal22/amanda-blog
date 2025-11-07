# Configuração do Feed Social - Guia Rápido

## Como Funciona Agora

O sistema foi simplificado! Agora você gerencia seu feed social direto do painel administrativo.

## Configuração Inicial

### 1. Configure as Meta Tags (Uma vez apenas)

Edite o arquivo `index.html` e atualize as meta tags com suas credenciais do Supabase:

```html
<meta name="supabase-url" content="https://seu-projeto.supabase.co" />
<meta name="supabase-key" content="sua_anon_key_aqui" />
```

### 2. Acesse o Painel Admin

1. Acesse: `https://seusite.com/admin`
2. Faça login com suas credenciais
3. Clique em **Feed Social** no menu lateral

## Gerenciar Feed Social

### Instagram

1. Cole a URL completa do seu perfil:
   - Exemplo: `https://instagram.com/seu_usuario`
   - O sistema detecta automaticamente seu username

2. Configure quantos posts mostrar (padrão: 12)

3. Ative/desative o feed com o botão de olho

### TikTok

1. Cole a URL completa do seu perfil:
   - Exemplo: `https://tiktok.com/@seu_usuario`
   - O sistema detecta automaticamente seu username

2. Configure quantos posts mostrar (padrão: 6)

3. Ative/desative o feed com o botão de olho

## Recursos

### Detecção Automática de Username

O sistema extrai automaticamente o username da URL:
- `https://instagram.com/amandalima` → Username: `amandalima`
- `https://tiktok.com/@amandalima` → Username: `amandalima`

### Ativação Individual

Você pode:
- Ativar apenas Instagram
- Ativar apenas TikTok
- Ativar ambos
- Desativar ambos

### Links Automáticos

Os botões "Ver mais no Instagram/TikTok" no site são atualizados automaticamente com suas URLs configuradas.

## Funcionamento Técnico

### Carregamento de Posts

1. O sistema tenta carregar posts públicos do seu perfil
2. Se não conseguir, usa posts de exemplo (mock data)
3. Os posts são filtrados por plataforma
4. Respeita o número de posts configurado

### Banco de Dados

A tabela `social_feed_settings` armazena:
- Plataforma (instagram/tiktok)
- URL do perfil
- Username
- Status (ativo/inativo)
- Número de posts
- Última sincronização

### Segurança

- Leitura pública dos dados (para exibir no site)
- Apenas usuários autenticados podem editar
- Row Level Security (RLS) ativo

## Solução de Problemas

### Posts não aparecem

1. Verifique se as meta tags estão configuradas no `index.html`
2. Confirme que o feed está ativo no painel admin
3. Verifique se o username está correto
4. Certifique-se que o perfil é público

### Username não detectado

Copie e cole a URL completa do perfil:
- Correto: `https://instagram.com/usuario`
- Incorreto: `usuario` ou `@usuario`

### Alterações não aparecem

1. Clique em "Salvar Alterações"
2. Aguarde alguns segundos
3. Recarregue a página do site (Ctrl+F5)

## Vantagens

✅ **Centralizado**: Tudo gerenciado em um único lugar
✅ **Simples**: Apenas cole a URL do perfil
✅ **Flexível**: Ative/desative quando quiser
✅ **Automático**: Username detectado automaticamente
✅ **Seguro**: Configurações protegidas por autenticação

## Próximos Passos

Para usar no seu site:

1. Configure as meta tags no `index.html` com suas credenciais do Supabase
2. Acesse o painel admin e vá em "Feed Social"
3. Cole as URLs dos seus perfis
4. Clique em "Salvar Alterações"
5. Pronto! O feed estará funcionando no site

---

**Nota**: O modal de configuração antigo foi removido. Agora tudo é gerenciado pelo painel admin!
