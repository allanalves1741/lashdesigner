# Lash Studio 💕

Agenda, clientes, financeiro e página de agendamento para lash designers.
Um web app responsivo (funciona no celular como aplicativo) inspirado no melhor do
**Booksy Biz** e do **Minha Agenda**.

> Feito para rodar de graça no **GitHub Pages** — funciona em qualquer rede, sem depender
> do Wi-Fi do estúdio. Os dados ficam salvos no próprio aparelho.

---

## ✨ O que tem

### Agenda (Booksy + Minha Agenda)
- Agenda por dia e semana, com destaque de hoje e resumo do mês.
- Agendamento com cliente, serviço, data, horário, duração, valor e observações.
- Alerta de conflito de horário e cálculo automático do horário de término.
- Status: **Agendado, Confirmado, Concluído, Faltou, Cancelado**.
- Receita do mês e valores previstos do dia.

### Clientes
- Ficha completa: contato, aniversário, observações e histórico de atendimentos.
- Total gasto, número de visitas, última visita e próximo horário.
- **Cartão fidelidade** com selos e brinde.
- Aniversariantes do mês e clientes para reativar (45+ dias sem voltar).
- Botões de WhatsApp e ligação.

### Serviços
- Serviços por categoria (cílios, sobrancelhas, combos…), com duração e preço.
- Ativar/desativar: só os ativos aparecem na página pública.
- Contador de quantas vezes cada serviço foi usado.

### Financeiro
- Receitas dos atendimentos concluídos entram automaticamente.
- Despesas e receitas extras com categoria e forma de pagamento.
- Lucro, ticket médio, gráfico dos últimos 6 meses e **meta mensal**.

### Relatórios
- Filtros por mês atual, mês passado, 30 dias e ano.
- Atendimentos, receita, ticket médio, novas clientes, faltas e ocupação da agenda.
- Serviços mais vendidos, clientes que mais gastam, status e horários de pico.
- Aniversariantes, clientes para reativar.
- **Exportação em CSV** (Excel/Google Planilhas) de agendamentos e clientes.

### Página pública de agendamento
- Link para colocar na bio do Instagram e mandar no WhatsApp.
- A cliente escolhe serviço, dia e horário livre (calculado pelos seus horários de
  funcionamento) e envia o pedido **direto para o WhatsApp** do estúdio, já preenchido.
- Não precisa de servidor: o pedido chega como mensagem para você confirmar.

### Extras
- **Mensagens prontas** com variáveis (`{nome}`, `{servico}`, `{data}`…) para
  confirmação, lembrete, aniversário, pós-atendimento e reativação.
- **Recibo** de atendimento com impressão / salvar em PDF.
- **Backup** em JSON (baixar e restaurar) e exportação CSV.
- **PWA**: dá para instalar na tela de início do iPhone/Android e abrir como app.
- Funciona offline depois de instalado (os dados continuam locais).

---

## 🚀 Rodar no computador

Pré-requisito: [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`.

Build de produção:

```bash
npm run build
npm run preview
```

---

## 📱 Publicar no GitHub Pages (grátis)

O projeto já vem com o workflow `.github/workflows/deploy.yml`, que publica o app a cada
push na branch `main`.

1. Crie um repositório no GitHub (ex.: `lashdesigner`).
2. Envie o projeto:

   ```bash
   git init
   git add .
   git commit -m "Lash Studio"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/lashdesigner.git
   git push -u origin main
   ```

3. No GitHub, abra **Settings → Pages** e em **Source** escolha **GitHub Actions**.
4. Aguarde o workflow **Deploy no GitHub Pages** terminar (aba **Actions**).
5. O app fica em:

   ```
   https://SEU-USUARIO.github.io/lashdesigner/
   ```

A página pública de agendamento fica em:

```
https://SEU-USUARIO.github.io/lashdesigner/#/agendar
```

> O `base: './'` no `vite.config.ts` e o roteamento por `#` fazem o app funcionar em
> qualquer nome de repositório e sem erro 404 ao atualizar a página.

### Instalar no celular
- **iPhone (Safari):** Compartilhar → *Adicionar à Tela de Início*.
- **Android (Chrome):** menu ⋮ → *Instalar app* / *Adicionar à tela inicial*.

---

## ⚙️ Primeiros passos dentro do app

1. **Mais → Perfil do negócio**: nome do estúdio, seu nome, **WhatsApp** (é o número que
   recebe os pedidos da página pública) e Instagram.
2. **Mais → Funcionamento**: horários e dias de atendimento.
3. **Mais → Zona de risco → Começar do zero**: recarrega o catálogo de serviços com os
   preços atuais e apaga clientes/agenda/financeiro de exemplo, mantendo o perfil.
4. **Serviços**: confira preços, durações e categorias.
5. **Mais → Mensagens prontas**: personalize os textos do WhatsApp.
6. **Mais → Backup**: baixe um backup antes de trocar de celular.
7. Se quiser voltar aos dados de demonstração: **Mais → Zona de risco → Dados de exemplo**.
   Para apagar inclusive o catálogo: **Apagar tudo**.

### Catálogo configurado

| Serviço | Duração | Preço |
|---|---|---|
| Volume Brasileiro | 3 h | R$ 90 |
| Volume Egípcio 3D | 3 h | R$ 100 |
| Volume Egípcio 5D | 3 h | R$ 110 |
| Volume Fox | 3 h | R$ 120 |
| Manutenção Volume Brasileiro | 1 h 30 | R$ 70 |
| Manutenção Volume Egípcio 3D | 1 h 30 | R$ 80 |
| Manutenção Volume Egípcio 5D | 1 h 30 | R$ 85 |
| Manutenção Volume Fox | 1 h 30 | R$ 85 |
| Design de Sobrancelha Personalizado | 1 h | R$ 20 |
| Henna de Sobrancelha | 1 h | R$ 40 |
| Remoção de Cílios | 2 h | R$ 20 |

> A duração é o que gera os horários livres da página pública. Se um atendimento demora
> menos na prática, diminua em **Serviços** para liberar mais horários.

---

## 🗂 Estrutura

```
src/
  pages/            Agenda, Clientes, Serviços, Financeiro, Relatórios, Mais, Agendar (público)
  components/       Layout, modais e formulários
  lib/utils.ts      Datas, moeda, WhatsApp, horários livres, CSV
  data/seed.ts      Dados de exemplo
  store.tsx         Estado global + localStorage
public/             Ícones, manifest e service worker (PWA)
.github/workflows/  Deploy automático no GitHub Pages
```

---

## ⚠️ Importante sobre os dados

Este app é **100% local**: as clientes, agenda e financeiro ficam no navegador do aparelho
(`localStorage`). Isso deixa tudo rápido, privado e de graça, mas tem duas consequências:

- **Faça backup** de vez em quando (**Mais → Baixar backup**). Trocar de celular ou limpar
  os dados do navegador apaga tudo.
- A **página pública** não grava o pedido na sua agenda: ela envia a solicitação pelo
  WhatsApp, e você confirma e cadastra no app.

Se no futuro quiser dados sincronizados entre celular e computador (e agendamentos caindo
automaticamente na agenda), o próximo passo é adicionar um backend como Supabase.
