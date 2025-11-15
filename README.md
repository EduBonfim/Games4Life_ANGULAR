## Games4Life

Projeto front-end criado com Angular — marketplace de jogos, consoles e acessórios com funcionalidade de aluguel e área administrativa (exemplo didático).

Este README cobre configuração local, execução, testes, build e deploy no Vercel.

---

## 🚀 Principais features
- Páginas públicas: `Home`, `Games`, `Accessories`, `Rent` e `Login`.
- Área do usuário: `User Area` (endereço, histórico de aluguel, etc.) — exige autenticação.
- Área administrativa (`Admin`): acesso protegido por guard (autenticação) para gerenciar inventário.
- Registro de clientes (com validação de CPF), login local usando `localStorage` e dados de exemplo carregados pelo `DataService`.
- Cálculo de preços para planos, jogos e acessórios; opção de compra.
- Uso de `Bootstrap`, `FontAwesome` e `Tailwind` para estilo.

## 🗂 Estrutura principal
- `src/app/components` — componentes da UI (home, games, accessories, admin, rent, login, user-area).
- `src/app/services` — `auth.service.ts`, `data.service.ts` (simulador de backend via `localStorage`).
- `src/app/models` — tipos TypeScript (`Game`, `Console`, `Accessory`, `Rental`, `Client`).
- `src/app/validators` — validadores personalizados (CPF, CEP).
- `src/assets` — imagens e ativos necessários.

## ⚙️ Scripts úteis
Veja `package.json` para os scripts disponíveis. Principais:

- `npm start` (ou `ng serve`) — executa o servidor de desenvolvimento em `http://localhost:4200`.
- `npm run build` — compila o projeto (saida: `dist/games4life`).
- `npm run test` — executa testes unitários (Karma).

Exemplo (PowerShell):
```powershell
npm install
npm start
```

---

## 🔧 Dependências
- Angular 17
- Bootstrap 5
- FontAwesome
- TailwindCSS

Essas dependências estão no `package.json` e são instaladas com `npm install`.

## ✅ Como rodar localmente
1. Instale dependências:
```powershell
npm install
```
2. Inicie em modo de desenvolvimento:
```powershell
npm start
# ou ng serve
```
3. Acesse `http://localhost:4200`.

---

## 🧪 Testes
Rodar testes unitários com Karma:
```powershell
npm run test
```

## 📦 Build e produção
Gerar o build com:
```powershell
npm run build
```
Os arquivos finais serão gerados em `dist/games4life` (conforme `angular.json`).

### 🔎 Preview do build de produção
Para testar localmente a versão já compilada você pode usar um servidor estático simples:

```powershell
# usando serve (recomendado)
npx serve -s dist/games4life

# ou http-server
npx http-server dist/games4life
```

## ☁️ Deploy no Vercel
Vercel reconhece automaticamente projetos Angular. Recomendações:

- Build Command: `npm run build`
- Output Directory: `dist/games4life`

Em `Vercel Dashboard` → Project Settings → Environment Variables, adicione suas variáveis de ambiente (se necessário). No caso deste projeto, o backend é simulado com `localStorage`, então não há variáveis obrigatórias.

Caso tenha configurado tokens locais (por exemplo `.vercel`), certifique-se de que `.vercel` e arquivos `.env*` estejam em `.gitignore` (eu já adicionei isso).

---

## 🔐 Segurança e boas práticas
- Não comitar `.env` nem arquivos com tokens. Use as variáveis do Vercel para secrets.
- Manter `package-lock.json` para reprodutibilidade do build no Vercel.

## 📝 Notas sobre a implementação
- `DataService` inicializa dados fictícios (consoles, jogos, acessórios) no `localStorage` — útil para desenvolvimento e demonstrações.
- `AuthService` usa `localStorage` e tem um administrador fixo (username `admin`, password `1234`) — ideal para testes locais.

---

## 🤝 Contribuições
Sinta-se à vontade para abrir issues ou PRs — descreva o bug ou feature que deseja implementar.

## 📬 Contato
Se precisar, posso ajudar a configurar o deploy automático no Vercel, adicionar CI ou implementar um backend real (Express, Spring Boot, Firebase etc.).

---

Feito com ❤️ para demonstrar conceitos de SPA e gestão de inventário com Angular.
