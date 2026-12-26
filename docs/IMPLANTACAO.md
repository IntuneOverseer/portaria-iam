# Portaria IAM: como seria a implantação em ambiente real (v0.10.0)

> Documento de projeto. O simulador não foi implantado nem testado em ambiente real. Validar tudo em laboratório antes de qualquer produção.

## Princípio: contas separadas e privilégio mínimo
Nenhuma conta usa Domain Admins, Account Operators ou Global Administrator.

| Conta | Para quê | Permissão necessária |
|---|---|---|
| svc-kc-leitura | Keycloak ler usuários e grupos (federação LDAPS, somente leitura) | Leitura na OU de colaboradores e na OU de grupos; conferir que employeeID, company, department e member são legíveis |
| svc-iam-ciclo (preferir gMSA) | Automação PowerShell de admissão, mudança e desligamento | Delegação só nas OUs de colaboradores e de desligados (tabela abaixo) e nos grupos gerenciados |
| Conta nominal do atendimento | Desbloqueio e redefinição de senha | Delegação individual por grupo de atendimento, nunca conta compartilhada |

## Lembrete: pedir duas contas de serviço antes de aplicar no ambiente real
1. **Leitura do AD** (`svc-kc-leitura`): o Keycloak lê usuários e grupos. Não altera nada.
2. **Escrita delegada** (`svc-iam-ciclo`): incluir e remover membros dos grupos gerenciados (o que aparece em "Membro de"), inclusive os grupos que entregam licença e os grupos de e-mail (DL_), além de desabilitar e mover o desligado.

Sobre licenças: a conta do AD não atribui licença no Microsoft 365. Com licenciamento por grupo, ela só inclui ou remove a pessoa do grupo, e o Microsoft Entra ID aplica a licença depois da sincronização. Para atribuir direto, é preciso um registro de aplicativo no Entra ID (ver "Outras integrações").

Sobre grupos de e-mail: a escrita pelo AD local só vale para grupos criados no AD e sincronizados com a nuvem. Grupo criado direto no Exchange Online ou no Microsoft 365, e grupo dinâmico, precisam de outro caminho (Exchange Online ou Microsoft Graph, com permissão própria).

Sobre aprovação: no simulador, o chamado e a aprovação são registrados no próprio sistema. No ambiente real, a conta de escrita só deve executar depois da aprovação registrada, e o número do chamado deve ser conferido na ferramenta de chamados (integração ainda não feita).

## Delegação da conta de ciclo de vida
| Ação | Permissão no AD |
|---|---|
| Desabilitar e reabilitar | Escrever userAccountControl |
| Incluir e remover de grupo | Escrever member nos grupos gerenciados (memberOf é calculado, não se escreve) |
| Mover para a OU Desligados | Excluir objeto de usuário na OU de origem, criar na de destino, escrever o nome (name e cn) |
| Criar usuário (se a admissão for automática) | Criar objeto de usuário na OU e escrever os atributos |
| Desbloquear | Escrever lockoutTime |
| Redefinir senha | Direito estendido Reset Password e escrever pwdLastSet |

Grupos privilegiados ficam fora do escopo da automação.

## Outras integrações
- **Keycloak (revogar sessões no desligamento):** cliente com conta de serviço e o papel manage-users do realm, nada além do realm usado.
- **Microsoft 365:** registro de aplicativo com certificado. Preferir licença por grupo; se atribuir direto, usar LicenseAssignment.ReadWrite.All e leitura de usuários. Exige consentimento de administrador.
- **Rede:** LDAPS (TCP 636) com certificado confiável; firewall só dos servidores do Keycloak e da automação.

## Segredos
Senha da conta de ligação em cofre, com rotação. Nada em código ou log. gMSA onde houver suporte (o Keycloak usa usuário e senha na ligação LDAP).

## Ordem de implantação
1. Laboratório com cópia fictícia da estrutura de OUs.
2. Somente leitura em produção: comparar o plano de sincronização com a realidade, sem aplicar.
3. Piloto de uma área, com aprovação manual de cada execução.
4. Ampliação por áreas, mantendo a trava contra desabilitação em massa.

## Rollback
Antes de cada execução, exportar grupos, OU e estado da conta de cada objeto afetado. Para reverter: reabilitar, mover de volta e restaurar os grupos pelo arquivo exportado. Testar a reversão no laboratório.

## Imagem da assistente
A moça da imagem é a namorada do autor, que autorizou o uso da sua imagem como assistente virtual do sistema. A imagem foi gerada com inteligência artificial a partir de uma foto dela e não pode ser reutilizada sem autorização.
