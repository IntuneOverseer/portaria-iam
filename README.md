<p align="center">**Português** · [English](README.en.md)</p>

<p align="center"><img src="docs/img/capa.jpg" alt="Portaria IAM" width="100%"></p>

<h1 align="center">Portaria IAM</h1>

<p align="center"><b>Identidade, acesso e licenças em uma única portaria: Keycloak + Active Directory.</b></p>

<p align="center">
<img alt="version" src="https://img.shields.io/badge/version-0.11.3-c4572f">
<img alt="license" src="https://img.shields.io/badge/license-MIT-2e7d32">
<img alt="tests" src="https://img.shields.io/badge/tests-27%20passing-2e7d32">
<img alt="dependencies" src="https://img.shields.io/badge/dependencies-none-555">
</p>

<p align="center">
<a href="https://intuneoverseer.github.io/portaria-iam/"><b>▶ Abrir o sistema no navegador</b></a> ·
<a href="docs/pdf/portaria-iam-como-funciona-v0.10.0.pdf">Como funciona (PDF)</a> ·
<a href="docs/pdf/portaria-iam-implantacao-v0.10.0.pdf">Como implementar (PDF)</a> ·
<a href="#dedicatória">Dedicatória</a>
</p>

> Simulador com dados 100% fictícios. **Não é o Keycloak** e não se conecta a AD, Keycloak ou Microsoft 365.

## A ideia

Desligou no AD? O acesso é cortado. O RH altera a pessoa no diretório, o sistema monta um plano, o analista confere e aplica, e tudo fica na auditoria.

| Descobre | Libera | Protege | Corta |
|---|---|---|---|
| Usuário novo no AD entra no plano | Grupos, papel e licença pela área | MFA, bloqueio e trava em massa | Conta desabilitada e sessão encerrada |

## Destaques

- Ciclo de vida: admissão, mudança, afastamento, retorno, desligamento e recontratação.
- Afastado nunca perde a licença. Desligado perde grupos e licença após 60 dias, com aprovação.
- Controle de estoque de licenças e inclusão ou remoção manual.
- Atendimento com diagnóstico por sintoma, número de chamado e nota de fechamento.
- Login único no estilo Keycloak: OIDC, SAML ilustrativo, MFA por TOTP e token RS256.
- Cinco perfis de uso, três temas, português e inglês, relatórios executivos.

## Telas

<table>
<tr><td width="50%"><img src="docs/img/pt/01-entrada.jpg" alt="Entrada com a assistente virtual"><br><sub>Entrada com a assistente virtual</sub></td><td width="50%"><img src="docs/img/pt/03-visao-geral.jpg" alt="Visão geral"><br><sub>Visão geral</sub></td></tr>
<tr><td width="50%"><img src="docs/img/pt/04-atendimento.jpg" alt="Atendimento ao chamado"><br><sub>Atendimento ao chamado</sub></td><td width="50%"><img src="docs/img/pt/05-desligamento.jpg" alt="Desligamento informado pelo RH"><br><sub>Desligamento informado pelo RH</sub></td></tr>
<tr><td width="50%"><img src="docs/img/pt/07-sincronizar.jpg" alt="Plano de sincronização com o AD"><br><sub>Plano de sincronização com o AD</sub></td><td width="50%"><img src="docs/img/pt/06-licencas.jpg" alt="Licenças e estoque"><br><sub>Licenças e estoque</sub></td></tr>
<tr><td width="50%"><img src="docs/img/pt/08-perfis.jpg" alt="Matriz de perfis (RBAC)"><br><sub>Matriz de perfis (RBAC)</sub></td><td width="50%"><img src="docs/img/pt/09-solicitacoes.jpg" alt="Solicitação e aprovação"><br><sub>Solicitação e aprovação</sub></td></tr>
<tr><td width="50%"><img src="docs/img/pt/10-mfa.jpg" alt="Segundo fator (TOTP)"><br><sub>Segundo fator (TOTP)</sub></td><td width="50%"><img src="docs/img/pt/11-token.jpg" alt="Login único concluído"><br><sub>Login único concluído</sub></td></tr>
<tr><td width="50%"><img src="docs/img/pt/12-relatorio.jpg" alt="Relatório executivo"><br><sub>Relatório executivo</sub></td><td width="50%"><img src="docs/img/pt/13-tema-escuro.jpg" alt="Tema escuro"><br><sub>Tema escuro</sub></td></tr>
</table>

## Como usar

O jeito mais fácil é o [link do sistema](https://intuneoverseer.github.io/portaria-iam/). Também dá para baixar o arquivo `dist/portaria-iam-v0.11.3.html` e abrir no navegador, sem instalar nada. A entrada é em modo demonstração: escolha um perfil, sem senha.

**Novo na 0.11.3:** a barra de rolagem da página agora segue o tema, igual à do menu.

![Barras de rolagem no tema do sistema](docs/img/barras-v0.11.3.png)

**Novo na 0.11.2:** o menu lateral agora se funde com a página, com uma barra de rolagem fina e suave na cor do tema.

**Novo na 0.11.0:** a tela **Como funciona** (no menu e no topo da entrada) mostra a estrutura do sistema em um diagrama clicável, com os caminhos de admissão, afastamento e desligamento.

```bash
node --test test/*.test.js   # testes (Node 20+)
node build.js                # gera dist/portaria-iam-v0.11.3.html
```

## Para um ambiente real

O projeto é uma base promissora e pode receber muitas outras funções conforme a necessidade da empresa. O guia cobre Keycloak em alta disponibilidade com PostgreSQL, federação com AD por LDAPS, SAML/OIDC, MFA, automação em PowerShell a partir da folha, SIEM, implantação por fases, rollback e runbooks. É um projeto ainda não testado em ambiente real, e pede duas contas de serviço: uma de leitura do AD e outra de escrita delegada.

**[Guia de implantação (PDF)](docs/pdf/portaria-iam-implantacao-v0.10.0.pdf)**

## Limites

As travas e permissões rodam no navegador. Em produção precisam ser aplicadas no servidor.

## Dedicatória

> **À Vanessa, minha namorada,** por acreditar em mim e ficar do meu lado em todos os momentos.
>
> A inspiração para a assistente virtual veio dela. Este projeto também é seu.
>
> — William

**Sobre a imagem:** a moça da imagem é minha namorada, que autorizou o uso da sua imagem para ser incluída como assistente virtual do sistema. A imagem foi gerada com inteligência artificial a partir de uma foto dela. A licença MIT vale para o código; a imagem dela não pode ser reutilizada em outros projetos sem autorização.

## Autor e licença

William Da Silva Santos (KaLeK). Licença MIT para o código. Fontes Fraunces, Space Grotesk e Inter sob SIL OFL 1.1 (`src/fonts/`).
