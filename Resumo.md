# Games4Life — Resumo do Projeto

![Angular](https://img.shields.io/badge/Angular-17-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

Este documento resume o projeto Games4Life para publicação no GitHub. Ele complementa o `README.md` atual sem modificá-lo.

## 📌 Visão Geral
- SPA construída com Angular 17.
- Catálogo de consoles, jogos e acessórios.
- Fluxo de aluguel com cálculo de plano, jogos e acessórios, e opção de compra.
- Autenticação simples via `localStorage` com administrador fixo e registro de clientes.
- Estilização com Bootstrap, FontAwesome e TailwindCSS.

## 🧾 Especificações Técnicas
- Angular CLI: 17.3.17 (TypeScript ~5.4, RxJS ~7.8, Zone.js ~0.14)
- Estilos globais: `bootstrap.min.css`, `@fortawesome/fontawesome-free`, `src/styles.css`
- Scripts globais: `bootstrap.bundle.min.js`
- Tailwind: `tailwind.config.js` com `content: ["./src/**/*.{html,ts}"]`
- Build (produção): `outputPath: dist/games4life`, `outputHashing: all`, budgets iniciais (`500kb` aviso / `1mb` erro), estilos por componente (`2kb` aviso / `4kb` erro)
- Dev server: `ng serve` com configuração `development` (sem otimização, com sourcemaps)
- Assets: cópia de `src/assets/**`, além de subpastas `assets/consoles` e `assets/planos`
- Roteamento: `scrollPositionRestoration: 'top'`, `anchorScrolling: 'enabled'`

## 🗂 Estrutura Essencial
- `src/app/components/` — componentes UI (home, games, accessories, rent, login, admin, user-area).
- `src/app/services/` — `auth.service.ts` (login/registro) e `data.service.ts` (dados simulados em `localStorage`).
- `src/app/models/` — modelos: `Console`, `Game`, `Accessory`, `Client`, `Rental`, `Address`.
- `src/app/validators/` — validadores: `cpf.validator.ts`, `cep.validator.ts`.
- `src/app/guards/` — `auth.guard.ts` (protege rotas como `admin` e `user-area`).
- `src/assets/` — imagens usadas nas páginas.

## 🔀 Rotas
Conforme `src/app/app-routing.module.ts`:
- `/home`, `/games`, `/accessories`, `/rent`, `/login` — públicas.
- `/admin`, `/user-area` — protegidas por `authGuard`.
- Redirecionamentos: `'' → /home` e coringa `** → /home`.

## 🔐 Autenticação
- Admin fixo: usuário `admin`, senha `1234`.
- Registro e login de cliente usando `localStorage`.
- `auth.guard.ts` redireciona para `/login` se não autenticado.

## 🧠 Dados e Lógica
- `DataService` popula dados iniciais em `localStorage` (consoles, jogos, acessórios) e expõe métodos de CRUD e cálculo de totais.
- `AuthService` gerencia sessão, registro, alteração de senha e tipo de usuário (`admin`/`cliente`).
- Validadores: `CPF` e `CEP` prontos para formulários.

## 🧩 Arquitetura e Decisões
- `AuthService`
	- Sessão em `localStorage` (`loggedIn`, `userType`, `currentUser`).
	- Admin fixo para demonstração e clientes persistidos localmente.
	- `changePasswordByCpf` atualiza senha e sincroniza `currentUser`.
- `DataService`
	- Inicializa dados seed (catálogos) e fornece CRUD básico (add/delete) por tipo.
	- Geração de `id` a partir do `name` (`toLowerCase` + `-`).
	- `fixDuplicateAccessoryIds` garante unicidade de IDs após migrações manuais.
	- `finalizeRental` gera ID sequencial e salva pedido com `orderDate` ISO.
- `Validators`
	- `cpf.validator.ts`: dígitos verificadores válidos e bloqueio de repetições.
	- `cep.validator.ts`: formato `00000-000` ou `00000000`.
- `Guards`
	- Redireciona não autenticados para `/login`.
	- Se `requireAddress` ativo e sem endereços, redireciona para `/user-area`.

## ⚙️ Scripts (package.json)
- `start` — servidor de desenvolvimento (`http://localhost:4200`).
- `build` — build de produção.
- `test` — testes unitários (Karma).

### Execução Rápida (PowerShell)
```powershell
npm install
npm start
```

## 📦 Build
Output definido em `angular.json`:
- Diretório de saída: `dist/games4life`.

Gerar build:
```powershell
npm run build
```

### Preview do build
```powershell
# com serve
npx serve -s dist/games4life

# com http-server
npx http-server dist/games4life
```

## 🧰 Stack e Bibliotecas
- Angular 17 (`@angular/*`), CLI `^17.3.17`
- TypeScript `~5.4.2`
- RxJS `~7.8.0`
- TailwindCSS `^3.4.18`
- Bootstrap `^5.3.8`
- FontAwesome `^7.1.0`

## ☁️ Deploy no Vercel
Configuração típica:
- Build Command: `npm run build`
- Output Directory: `dist/games4life`

Variáveis de ambiente devem ser configuradas no painel do Vercel (o projeto atual não exige obrigatórias por usar `localStorage`).

## 🖼 Screenshots
Coloque imagens em `docs/screenshots/` e referencie aqui. Exemplos de nomes esperados:

```
docs/
	screenshots/
		home.png
		games.png
		admin.png
```

Exemplos de marcação (funcionarão após você adicionar os arquivos):

![Home](docs/screenshots/home.png)
![Games](docs/screenshots/games.png)
![Admin](docs/screenshots/admin.png)

## 🧪 Qualidade e Testes
- Testes unitários com Karma/Jasmine:
```powershell
npm run test
```
- Cobertura: saída em `coverage/` (ignorada no repositório).

## 🧾 .gitignore (essencial)
Inclua pelo menos:
```
/node_modules/
/dist/
/out-tsc/
/.angular/
.vercel
.env
.env.*
/coverage/
.vscode/
.idea/
.DS_Store
Thumbs.db
```
Obs.: Mantenha o lockfile (`package-lock.json`/`yarn.lock`) versionado para builds reprodutíveis.

## 💻 Requisitos de Sistema (recomendado)
- Node.js LTS (18.x ou 20.x) e npm atualizados
- Navegadores modernos (Chrome, Edge, Firefox, Safari)

## 🧭 Roadmap (sugestões)
- Backend real (REST) para substituir `localStorage`.
- Integração de autenticação com JWT/OAuth.
- Testes E2E (Cypress/Playwright) e pipeline CI.
- Internacionalização (i18n).

## 📐 Padrões e Convenções
- Mensagens de commit claras e descritivas.
- Nomes de IDs gerados a partir do `name` (minúsculas com `-`).
- Evitar dados sensíveis no repositório (`.env*`, `.vercel`).

## 🤝 Contribuição
1. Abra uma issue descrevendo a proposta.
2. Crie um branch a partir de `main`.
3. Faça commit com mensagens claras.
4. Abra um Pull Request relacionando à issue.

---

Feito para facilitar a leitura do repositório e o deploy no Vercel. Se quiser, posso adicionar uma versão em inglês (`SUMMARY.md`).