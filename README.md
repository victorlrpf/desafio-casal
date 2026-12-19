# Desafio do casal

Site do desafio dos quadrinhos para casal: cada pessoa tem uma grade numerada (o casal escolhe de 10 a 500
quadrinhos) e cada quadrinho vale o seu número em reais. Quando a pessoa guarda o valor, marca o quadrinho.
Com 200 quadrinhos, cada um guarda R$ 20.100 e o casal R$ 40.200.

- React + Vite + TypeScript, Tailwind, React Query
- Supabase (mesmo projeto do app de caixinhas, tabelas `desafio_*`), login por e-mail e senha
- Publicado na Vercel

## Rodar

```bash
cp .env.example .env.local   # preencha com a URL e a chave pública do Supabase
npm install
npm run dev
```

## Banco

As migrations estão em `supabase/migrations`. Regras principais:

- Cada pessoa participa de um desafio por vez, com no máximo duas pessoas por desafio.
- Quem cria o desafio recebe um código de convite; o outro entra pelo código.
- Os dois veem as duas grades, mas cada um só marca e desmarca a própria.
- O tamanho pode aumentar a qualquer momento; só diminui se nenhum quadrinho marcado ficar de fora.
