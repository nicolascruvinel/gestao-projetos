# 14 - Deploy de testes no Cloudflare

## 1. Regra de seguranca

Nunca registrar neste repositorio, em `README.md`, em migracoes, no GitHub ou em arquivos versionados:

- token da API Cloudflare;
- chave global da API Cloudflare;
- senha de usuario;
- chave privada, cookie de sessao ou segredo de bootstrap;
- identificador pessoal que nao seja estritamente necessario ao codigo.

Documentar somente o nome de cada segredo e onde ele deve ser configurado.

## 2. Estrategia aprovada para testes

Usar a integracao nativa GitHub para Cloudflare Pages:

1. O repositorio GitHub e conectado ao projeto Cloudflare Pages.
2. Cada push em branch de teste gera um deploy de preview.
3. A branch `main` sera a branch de producao quando houver aprovacao para isso.
4. Cloudflare Pages executa o build e hospeda o frontend e as Pages Functions.
5. As Pages Functions acessam o Cloudflare D1 pelo binding `DB`.

Essa integracao nao exige token Cloudflare armazenado no GitHub. A autorizacao ocorre entre a conta GitHub e a conta Cloudflare no momento da conexao.

## 3. Recursos a criar no Cloudflare

### Banco D1

- Nome configurado: `gestao-projetos`.
- Identificador configurado: `3bfe35f4-7dc0-43bb-870b-6c1a65188990`.
- Criar inicialmente um banco de testes separado de qualquer futuro banco de producao.
- Guardar o `database_id` apenas na configuracao da Cloudflare ou em segredo de automacao, nunca em documento com credenciais.
- Criar o binding D1 com nome exato `DB` para os ambientes Preview e Production do projeto Pages.

### Projeto Pages

- Nome sugerido: `gestao-projetos`.
- Conectar ao repositorio GitHub deste projeto.
- Framework: Vite/React.
- Comando de build: `npm run build`.
- Diretorio de saida: `dist`.
- Diretorio de Functions: `functions` no repositorio.
- Branch de preview sugerida: `develop`.
- Branch de producao futura: `main`.

Antes do primeiro deploy remoto, a configuracao D1 deve receber o identificador real do banco e as migracoes devem ser aplicadas de forma controlada.

## 4. Conta Master inicial

A conta Master inicial e apenas para ambiente local. Em preview ou producao:

- nao usar senha padrao;
- nao deixar dados pessoais ou hash de senha em migracao versionada;
- criar a conta de bootstrap por segredo de ambiente e processo de uso unico;
- exigir troca de senha no primeiro acesso;
- remover ou encerrar o perfil Master antes de testes com multiplos usuarios.

Criar como secrets de ambiente no Cloudflare Pages, para Preview e Production:

- `BOOTSTRAP_MASTER_FULL_NAME`
- `BOOTSTRAP_MASTER_SARAM`
- `BOOTSTRAP_MASTER_WAR_NAME`
- `BOOTSTRAP_MASTER_USERNAME`
- `BOOTSTRAP_MASTER_PASSWORD`

Esses valores sao usados somente quando o banco ainda nao possui usuarios. Depois do bootstrap, a conta exige troca de senha no primeiro acesso. Os valores nunca devem ser gravados neste documento ou em arquivo versionado.

## 5. Token Cloudflare: apenas se usar automacao por GitHub Actions

O deploy normal pelo Git integration nao usa token no GitHub. Criar token somente se futuramente for adotado GitHub Actions ou deploy via Wrangler.

Criar um **API Token**, nunca uma Global API Key, com escopo limitado a esta conta/projeto e prazo de expiracao definido.

Permissoes minimas conforme o objetivo:

- Deploy de Pages: `Cloudflare Pages - Edit`.
- Criar, aplicar migracoes ou consultar D1 por automacao: `D1 - Read` e `D1 - Write` somente se necessario.

Segredos no GitHub Actions, se esse caminho for adotado:

- `CLOUDFLARE_API_TOKEN`: valor do token com menor privilegio necessario.
- `CLOUDFLARE_ACCOUNT_ID`: identificador da conta Cloudflare; nao e segredo, mas deve ficar em variavel de repositorio para centralizar configuracao.
- `CLOUDFLARE_D1_DATABASE_ID`: identificador do D1, preferencialmente em variavel ou segredo de ambiente.

Nao criar `GITHUB_TOKEN` manualmente: o GitHub fornece esse token automaticamente aos workflows. Para a integracao nativa Pages, nao criar nenhum secret no GitHub.

## 6. Sequencia operacional

1. Criar repositorio privado no GitHub e enviar o codigo, sem segredos.
2. Criar o D1 de testes no Cloudflare.
3. Criar o projeto Pages por `Workers & Pages > Create > Pages > Connect to Git`.
4. Autorizar a aplicacao Cloudflare no GitHub e selecionar o repositorio.
5. Configurar o build, diretorio de saida e binding `DB`.
6. Configurar branch de preview e manter `main` sem uso como producao ate aprovacao.
7. Aplicar migracoes apenas depois de revisar o bootstrap seguro da conta Master.
8. Fazer o primeiro push para a branch de teste e validar a URL de preview.

## 7. Decisao pendente antes do primeiro deploy remoto

O seed atual de desenvolvimento local nao pode ser aplicado remotamente porque a conta Master inicial precisa ser criada sem expor senha ou dados pessoais no Git. O proximo ajuste de implementacao deve substituir esse seed por bootstrap temporario configurado por segredo no ambiente Cloudflare.
