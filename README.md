# Coleta Cidadã

Protótipo funcional em **React + TypeScript + Vite**, baseado nas telas em PDF do projeto de IHC. A interface mantém as cores, a marca e as ilustrações fornecidas, com navegação adaptada ao celular e apresentação centralizada no desktop.

## Executar

Requer Node.js **22.18 ou superior** e npm.

```bash
npm install
npm run dev
```

Abra **http://localhost:5173**. Para testar no celular na mesma rede, utilize o endereço `Network` exibido pelo Vite. Todos os recursos visuais são locais: o aplicativo não depende de fontes, mapas ou serviços externos para funcionar depois de instalado.

Também há tarefas de desenvolvimento, build e testes em [.vscode/tasks.json](./.vscode/tasks.json), disponíveis em **Terminal → Executar tarefa** no VS Code.

## Experimentar

- **Visitante:** toque em “Continuar sem login”.
- **Conta demonstrativa:** use o botão na tela de login ou entre com `ricardo@gmail.com` e senha `coleta123`.
- **CPF demonstrativo:** a mesma conta aceita `529.982.247-25`.
- **Nova conta:** preencha nome, e-mail e senha de exemplo. O CPF é opcional. A conta fica disponível apenas no navegador em que foi criada.

## Fluxos implementados

- Boas-vindas, login por e-mail ou CPF, cadastro com validação, visualização de senha e saída da conta.
- Recuperação de acesso demonstrativa, explicitamente sem envio de e-mail.
- Início com próxima coleta calculada pela data/hora local e atalhos funcionais.
- Calendário semanal, filtro por coleta domiciliar ou reciclável e orientações de descarte.
- Rastreamento ilustrativo: atualizar avança a posição do caminhão, a previsão e o itinerário; ao concluir, a simulação pode ser reiniciada.
- Avisos com busca, detalhe, filtro de não lidos e marcação de leitura.
- Serviços de coleta não realizada, descarte irregular e limpeza urbana, com protocolo fictício e histórico de solicitações.
- Edição de nome, e-mail e endereço, preferências de notificação, texto ampliado, alto contraste e redução de animações.
- Central de ajuda, perguntas frequentes, privacidade e remoção dos dados locais mediante confirmação.
- Navegação pelo histórico do navegador, foco visível, diálogos com Escape e navegação por teclado.

## Dados e limitações

Este é um protótipo acadêmico **sem backend**. Não há integração com GPS, autenticação de produção, prefeitura, e-mail ou notificações push. Avisos, programação e itinerário são exemplos. O endereço personaliza a interface e não consulta a disponibilidade de coleta real do município.

Contas, preferências e solicitações ficam em `localStorage`, na chave `coleta-cidada:v1`. Senhas cadastradas são representadas por SHA-256 no armazenamento; isso demonstra o login local, **não constitui autenticação segura de produção**. Utilize dados e senhas de exemplo. A posição do caminhão é reiniciada ao recarregar a página. Preferências de acessibilidade e notificação são compartilhadas neste navegador; solicitações e perfis são separados por conta.

## Verificação

```bash
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

O build faz a verificação de tipos antes de gerar [dist/](./dist/). Os testes de unidade cobrem cálculo de próxima coleta e recuperação do armazenamento. Os testes de navegador verificam cadastro/login, calendário, edição de perfil, persistência, rastreamento, avisos, serviços e navegação em celular e desktop.

Para servir a versão compilada:

```bash
npm run preview
```

## Publicar gratuitamente no GitHub Pages

O workflow [.github/workflows/deploy-pages.yml](./.github/workflows/deploy-pages.yml) instala as dependências com `npm ci`, executa os testes de unidade, verifica os tipos TypeScript, compila o site e publica o conteúdo de [dist/](./dist/). Ele roda a cada push na branch `main` e também pode ser iniciado manualmente pela aba **Actions**.

1. Crie um repositório **público** no GitHub e envie este projeto para a branch `main`. O GitHub Pages está disponível para repositórios públicos no plano gratuito.
2. No repositório, abra **Settings → Pages → Build and deployment → Source** e selecione **GitHub Actions**.
3. Faça um push na `main` ou execute **Actions → Deploy to GitHub Pages → Run workflow**, selecionando `main`.
4. Após a publicação, o endereço estará em **Settings → Pages** e no ambiente `github-pages`. Sem domínio próprio, normalmente será `https://SEU_USUARIO.github.io/NOME_DO_REPOSITORIO/`.

Não é necessário criar uma branch `gh-pages`, versionar os arquivos compilados nem cadastrar um token pessoal: o workflow usa as permissões do `GITHUB_TOKEN` fornecido pelo GitHub Actions.

### Configurar ihc.ricardinst.com.br

Quando quiser usar o domínio próprio:

1. Em **Settings → Pages → Custom domain**, informe `ihc.ricardinst.com.br` e salve.
2. No provedor DNS que administra `ricardinst.com.br`, adicione o registro abaixo:

   | Tipo  | Nome/Host | Destino/Valor           | TTL                |
   | ----- | --------- | ----------------------- | ------------------ |
   | CNAME | `ihc`     | `SEU_USUARIO.github.io` | Automático ou 3600 |

   Substitua `SEU_USUARIO` pelo proprietário do repositório no GitHub (usuário ou organização). O destino é apenas o hostname, sem `https://` e sem o nome do repositório. Se o provedor pedir o nome completo, use `ihc.ricardinst.com.br` no campo Host.

3. Aguarde a validação do DNS e a emissão do certificado em **Settings → Pages**. Habilite **Enforce HTTPS** quando a opção estiver disponível. A propagação do DNS e a disponibilidade do HTTPS podem levar até 24 horas.
4. Acesse `https://ihc.ricardinst.com.br`.

Como a publicação usa GitHub Actions, o domínio é configurado nas opções do GitHub Pages; um arquivo `CNAME` no código não substitui essa configuração e não é necessário.

O build usa URLs relativas para carregar JavaScript, CSS, favicon e imagens, funcionando tanto em `/NOME_DO_REPOSITORIO/` quanto na raiz do domínio personalizado. As rotas usam hash (`#/calendario`, por exemplo), então não precisam de redirecionamentos de servidor nem de uma página 404 especial. Os dados locais salvos no endereço `github.io` não são transferidos automaticamente para o domínio próprio, pois cada origem tem seu próprio armazenamento.

Referências: [workflows oficiais do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [domínios personalizados e subdomínios](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) e [disponibilidade no GitHub Free](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

## Organização

- [src/App.tsx](./src/App.tsx): navegação, sessão, persistência e estado global.
- [src/Auth.tsx](./src/Auth.tsx): boas-vindas e acesso.
- [src/CollectionPages.tsx](./src/CollectionPages.tsx): início, calendário, rastreamento e itinerário.
- [src/Profile.tsx](./src/Profile.tsx): perfil, endereço, preferências e suporte.
- [src/CommunityPages.tsx](./src/CommunityPages.tsx): avisos e serviços.
- [src/components.tsx](./src/components.tsx): componentes compartilhados e mapa ilustrativo.
- [src/domain.ts](./src/domain.ts): modelos, validação e programação de coleta.
- [src/styles.css](./src/styles.css): identidade visual, responsividade e acessibilidade.
- [public/assets/](./public/assets/): imagens extraídas dos PDFs fornecidos pelo usuário.

As imagens originais dos PDFs são reutilizadas exclusivamente como recursos visuais; textos, formulários, navegação, mapa e controles são componentes React interativos.
