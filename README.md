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
