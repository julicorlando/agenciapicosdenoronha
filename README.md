# Picos de Noronha 2.0 — solicitações de disponibilidade

Novo site (HTML/CSS/JS) e API Node.js para Vercel, com banco Redis via REST (Upstash). A arquitetura foi escolhida porque o projeto original é HTML estático e PHP não é um runtime oficial do Vercel. Os caminhos de galeria, contato, top10 e política de cancelamento do repositório são preservados.

## Fluxo correto
1. Visitante adiciona até 15 experiências, datas desejadas e participantes.
2. O servidor valida o catálogo, registra a solicitação e retorna protocolo e link privado de acompanhamento.
3. O visitante abre o WhatsApp do próprio dispositivo (número inicial da agência: +55 81 99165-4517) e precisa confirmar o envio; não há API nem envio automático.
4. Em /admin/, a agência consulta os fornecedores, valida cada item, oferece alternativas (data, horário, preço total, validade), cancela ou marca indisponível.
5. Agência gera link privado de acompanhamento e encaminha pelo WhatsApp. A geração invalida o link anterior. O cliente escolhe uma alternativa válida.
6. Liberação do link de pagamento apenas após todos os itens resolvidos e pelo menos um confirmado. Pagamento e reembolso são registrados manualmente; não há integração com adquirente.

## Deploy
- Importar este repositório no Vercel, ambiente comercial adequado. Framework Other; config vercel.json produz public-static e função /api/picos.
- Criar banco Redis de titularidade da agência via integração Upstash. Configurar UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN (ou KV_REST_API_URL/KV_REST_API_TOKEN).
- Definir PICOS_ADMIN_PASSWORD (senha longa e individual, mínimo 12) e PICOS_SESSION_SECRET (aleatória, mínimo 32 caracteres) somente nas variáveis de ambiente do Vercel. Nunca commitar segredos.
- Usar banco separado (ou PICOS_DB_PREFIX separado) em Preview e Production. Sem configuração, o catálogo é consultável mas o registro de solicitações e o admin falham de forma explícita.
- Deploy da branch. Testar com dados fictícios: criar pedido, verificar registro no admin, validar itens, enviar alternativa, escolher pelo link privado, liberar link de pagamento após confirmação. Não enviar mensagem real durante QA.
- Conferir os valores iniciais, unidades, domínio de imagens, autorizações/licenças de imagens, preços, indicações e dados de fornecedores antes de publicar. Preços iniciais são os do catálogo versionado anterior, não necessariamente os atuais.
- Após homologação: merge em main, deploy Production, associar picosdenoronha.com.br e www.picosdenoronha.com.br a esse projeto. Aplicar apenas os registros A/CNAME/TXT indicados pela Vercel no provedor DNS responsável, preservando MX/TXT de e-mail. Verificar HTTPS e redirecionamento, depois encerrar hospedagem anterior se desejado. Não trocar nameservers sem migração completa de registros.
- Política de privacidade inicial precisa ser revisada pela agência, incluindo procedimento de retenção e exclusão, informações do controlador e eventuais integrações antes da coleta real.

## Segurança e escopo
A API usa sessão administrativa assinada em cookie HttpOnly/Secure/SameSite=Strict, validação de dados, limites de requisições e revisão otimista do armazenamento. Não armazena cartões nem faz cobrança automática. Credenciais devem ficar exclusivamente no host. Esta é uma primeira versão: não inclui autenticação individual de funcionários, gateway automático, integração de fornecedor, upload de imagens, temporadas nem cupons. Foto via HTTPS ou caminho de arquivo existente. Recomenda-se homologação e revisão de segurança antes do corte do domínio.

`npm test` roda testes da regra de negócio. `node scripts/build.js` prepara os arquivos estáticos.
