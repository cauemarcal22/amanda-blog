# Configuração da Seção "Sobre"

## Overview

A seção "Sobre" foi completamente reformulada com um design moderno e features avançadas:

- **Hero com foto de fundo**: Exibe uma imagem com efeito de zoom lento
- **Detecção facial automática**: Detecta e destaca o rosto de Amanda na foto
- **Customização de cores**: Configure a cor do destaque facial
- **Cards informativos**: Exibe informações em cards modernos com animações
- **Responsivo**: Funciona perfeitamente em mobile e desktop

## Como usar

### 1. Acessar o Painel Admin

1. Vá para `https://seu-dominio.com/admin`
2. Faça login com suas credenciais
3. Clique na aba **"Sobre"** no menu lateral

### 2. Carregar Foto de Fundo

A foto de fundo é exibida no hero section acima do texto. Recomendações:

- **Tamanho**: Qualquer tamanho (será redimensionado automaticamente)
- **Formato**: JPG, PNG, WebP
- **Tamanho máximo**: 5MB
- **Proporção**: Recomenda-se landscape (16:9) para melhor visualização

Para adicionar a foto:

1. Clique em "Clique para fazer upload ou arraste a imagem"
2. Selecione a foto de Amanda
3. Uma prévia será exibida
4. Clique em "Salvar Configurações"

### 3. Editar Textos

Você pode editar:

- **Título**: "Sobre Amanda" (padrão)
- **Subtítulo**: "Conheça minha trajetória e estilo de trabalho"
- **Texto Principal**: Seção "Quem Sou" (máximo 300 caracteres recomendado)
- **Texto Secundário**: Seção "Meu Trabalho" (máximo 300 caracteres recomendado)

### 4. Ativar Detecção Facial (Avançado)

Para ativar o destaque automático do rosto:

1. Expanda **"Configurações Avançadas"**
2. Marque **"Ativar Detecção Facial"**
3. Escolha a cor do destaque (a cor padrão é magenta #a82b83)
4. Salve as configurações

A detecção facial funciona assim:

- A imagem é analisada quando a página carrega
- O rosto de Amanda é detectado automaticamente
- Um oval colorido destaca o rosto
- O destaque é semi-transparente e elegante

**Nota**: A detecção facial usa a biblioteca face-api.js. Funciona melhor com:
- Fotos claras e bem iluminadas
- Rosto visível e frontal
- Sem óculos escuros ou acessórios que cubram o rosto

### 5. Cores Customizáveis

Na seção de configurações avançadas, você pode:

1. Clicar no retângulo de cor para abrir o color picker
2. Selecionar a cor desejada
3. Ou digitar o código hex diretamente (ex: #a82b83, #0ea5e9)

Cores recomendadas:
- **Magenta**: #a82b83 (padrão, elegante)
- **Roxo**: #7c3aed (sofisticado)
- **Azul**: #0ea5e9 (moderno)
- **Rosa**: #ec4899 (vibrante)

## Estrutura da Seção "Sobre"

```
┌─────────────────────────────────────────────┐
│          Hero com Foto de Fundo             │
│     + Título "Sobre Amanda"                 │
│     + Overlay colorido                      │
│     + Detecção facial (opcional)            │
└─────────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────┐
│  Card: "Quem Sou"    │    Card: "Meu Trabalho"  │
└─────────────────────────────────────────────┘
                     ↓
┌─────────────────────────────────────────────┐
│        Meu Estilo de Trabalho (4 items)     │
│   • Autenticidade                           │
│   • Estratégia                              │
│   • Resultados                              │
│   • Criatividade                            │
└─────────────────────────────────────────────┘
```

## Dados Armazenados no Banco

Os dados da seção "Sobre" são salvos na tabela `about_section`:

```sql
{
  id: UUID,                          -- ID único
  title: string,                     -- Título da seção
  subtitle: string,                  -- Subtítulo
  main_text: string,                 -- Texto principal
  work_style_text: string,           -- Texto de trabalho
  profile_photo_url: string,         -- URL da foto (Supabase Storage)
  background_image_url: string,      -- URL alternativa de fundo
  face_detection_enabled: boolean,   -- Ativa detecção facial
  highlight_color: string,           -- Cor do destaque (hex)
  created_at: timestamp,             -- Data de criação
  updated_at: timestamp              -- Última atualização
}
```

## Frontend

### Como a seção é carregada

1. Quando a página carrega, o script `loadAboutSection()` é executado
2. Busca os dados da tabela `about_section`
3. Carrega a foto de fundo
4. Se detecção facial estiver ativa, detecta o rosto
5. Atualiza os textos dinamicamente

### Fallback

Se nenhuma foto for configurada, a seção usa `src/img.jpeg` como foto padrão.

## Troubleshooting

### Foto não aparece no hero

- Verifique se a URL da foto é acessível
- Tente com uma foto diferente
- Certifique-se de que o arquivo não ultrapassa 5MB

### Detecção facial não funciona

- A biblioteca face-api.js pode não estar carregando em conexões lentes
- Certifique-se de que a foto tem boa qualidade
- Tente uma foto com o rosto mais visível e bem iluminado
- Desative e reative a opção

### Cores estranhas

- Verifique se o código hex está correto
- Use o color picker em vez de digitar manualmente
- Teste com as cores recomendadas

## Performance

- Hero section: ~500px de altura em desktop, 350px em mobile
- Foto tem efeito de zoom lento (animação suave de 15s)
- Detecção facial é carregada sob demanda
- Cache de imagens otimizado pelo Supabase Storage

## Próximas Melhorias

Funcionalidades que podem ser adicionadas no futuro:

- [ ] Múltiplas fotos com galeria
- [ ] Efeitos de parallax na foto de fundo
- [ ] Video de fundo (ao invés de foto)
- [ ] Animações mais avançadas
- [ ] Integração com redes sociais no hero
