<p align="center">[Português](README.md) · **English**</p>

<p align="center"><img src="docs/img/capa.jpg" alt="Portaria IAM" width="100%"></p>

<h1 align="center">Portaria IAM</h1>

<p align="center"><b>Identity, access and licences at one front desk: Keycloak + Active Directory.</b></p>

<p align="center">
<img alt="version" src="https://img.shields.io/badge/version-0.11.3-c4572f">
<img alt="license" src="https://img.shields.io/badge/license-MIT-2e7d32">
<img alt="tests" src="https://img.shields.io/badge/tests-27%20passing-2e7d32">
<img alt="dependencies" src="https://img.shields.io/badge/dependencies-none-555">
</p>

<p align="center">
<a href="https://intuneoverseer.github.io/portaria-iam/"><b>▶ Open the system in your browser</b></a> ·
<a href="docs/pdf/portaria-iam-how-it-works-v0.10.0.pdf">How it works (PDF)</a> ·
<a href="docs/pdf/portaria-iam-implementation-v0.10.0.pdf">How to implement (PDF)</a> ·
<a href="#dedication">Dedication</a>
</p>

> Simulator with 100% fictitious data. **It is not Keycloak** and does not connect to AD, Keycloak or Microsoft 365.

## The idea

Terminated in AD? Access is cut off. HR changes the person in the directory, the system builds a plan, the analyst reviews and applies it, and everything is audited.

| Discover | Grant | Protect | Cut off |
|---|---|---|---|
| New AD users enter the plan | Groups, role and licence by area | MFA, lockout and mass brake | Account disabled, session ended |

## Highlights

- Lifecycle: joiner, mover, leave, return, leaver and rehire.
- People on leave never lose the licence. Terminated people lose groups and licence after 60 days, with approval.
- Licence stock control, with manual add and remove.
- Help desk with symptom-based diagnosis, ticket number and closing note.
- Keycloak-style single sign-on: OIDC, illustrative SAML, TOTP MFA and RS256 token.
- Five user profiles, three themes, Portuguese and English, executive reports.

## Screens

<table>
<tr><td width="50%"><img src="docs/img/en/01-entrada.jpg" alt="Sign-in with the virtual assistant"><br><sub>Sign-in with the virtual assistant</sub></td><td width="50%"><img src="docs/img/en/03-visao-geral.jpg" alt="Overview"><br><sub>Overview</sub></td></tr>
<tr><td width="50%"><img src="docs/img/en/04-atendimento.jpg" alt="Help desk"><br><sub>Help desk</sub></td><td width="50%"><img src="docs/img/en/05-desligamento.jpg" alt="Termination reported by HR"><br><sub>Termination reported by HR</sub></td></tr>
<tr><td width="50%"><img src="docs/img/en/07-sincronizar.jpg" alt="AD sync plan"><br><sub>AD sync plan</sub></td><td width="50%"><img src="docs/img/en/06-licencas.jpg" alt="Licences and stock"><br><sub>Licences and stock</sub></td></tr>
<tr><td width="50%"><img src="docs/img/en/08-perfis.jpg" alt="Profile matrix (RBAC)"><br><sub>Profile matrix (RBAC)</sub></td><td width="50%"><img src="docs/img/en/09-solicitacoes.jpg" alt="Request and approval"><br><sub>Request and approval</sub></td></tr>
<tr><td width="50%"><img src="docs/img/en/10-mfa.jpg" alt="Second factor (TOTP)"><br><sub>Second factor (TOTP)</sub></td><td width="50%"><img src="docs/img/en/11-token.jpg" alt="Single sign-on done"><br><sub>Single sign-on done</sub></td></tr>
<tr><td width="50%"><img src="docs/img/en/12-relatorio.jpg" alt="Executive report"><br><sub>Executive report</sub></td><td width="50%"><img src="docs/img/en/13-tema-escuro.jpg" alt="Dark theme"><br><sub>Dark theme</sub></td></tr>
</table>

## How to use

The easiest way is the [live link](https://intuneoverseer.github.io/portaria-iam/). You can also download `dist/portaria-iam-v0.11.3.html` and open it in a browser, with nothing to install. Sign-in is demo mode: pick a profile, no password. Click **EN** at the top for English.

**New in 0.11.3:** the page scrollbar now follows the theme, matching the menu.

![Scrollbars in the system theme](docs/img/barras-v0.11.3.png)

**New in 0.11.2:** the side menu now blends into the page, with a thin, soft scrollbar in the theme colour.

**New in 0.11.0:** the **How it works** screen (in the menu and at the top of the sign-in page) shows the system structure as a clickable diagram, with the joiner, leave and termination paths.

```bash
node --test test/*.test.js   # tests (Node 20+)
node build.js                # builds dist/portaria-iam-v0.11.3.html
```

## Towards a real environment

The project is a promising foundation and can take on many more features depending on what a company needs. The guide covers highly available Keycloak with PostgreSQL, AD federation over LDAPS, SAML/OIDC, MFA, payroll-driven PowerShell automation, SIEM, phased rollout, rollback and runbooks. It is a design not yet tested in a real environment, and it needs two service accounts: one to read AD and one with delegated write.

**[Implementation guide (PDF)](docs/pdf/portaria-iam-implementation-v0.10.0.pdf)**

## Limits

Guards and permissions run in the browser. In production they must be enforced on the server.

## Dedication

> **To Vanessa, my girlfriend,** for believing in me and staying by my side at every moment.
>
> The virtual assistant was inspired by her. This project is yours too.
>
> — William

**About the image:** the woman in the image is my girlfriend, who authorised the use of her image as the virtual assistant of the system. The image was generated with artificial intelligence from a photo of her. The MIT licence covers the code; her image may not be reused in other projects without permission.

## Author and licence

William Da Silva Santos (KaLeK). MIT licence for the code. Fraunces, Space Grotesk and Inter fonts under SIL OFL 1.1 (`src/fonts/`).
