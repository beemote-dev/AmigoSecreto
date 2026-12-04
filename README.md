# Amigo Chocolate

Cada participante recebe um código de cinco letras e usa a página para descobrir
quem tirou. O navegador recebe só o nome associado ao código consultado.

## Teste local

Com Node.js 24 ou superior, gere um sorteio e inicie o servidor.

```sh
node server/generate-draw.mjs Ana Bruno Camila Diego Elisa Felipe Gabi Helena Igor João
node server/build.mjs
node server/local.mjs
```

Abra http://127.0.0.1:8765. O arquivo privado `.sorteio.local.json` é exclusivo
da organização. Entregue a cada pessoa somente o código da sua linha. O gerador
recusa sobrescrever um sorteio existente. Para gerar outro, guarde o arquivo
anterior em local privado primeiro.

## Hospedagem gratuita na Cloudflare

Em **Workers & Pages → Create application → GitHub**, conecte este repositório
e selecione a branch `main`. Use o nome do Worker `amigo-chocolate`, a raiz do
repositório, deixe o campo de build vazio e use `npx --yes wrangler@4.171.0 deploy`
como comando de deploy. O Wrangler gera os arquivos do Worker e provisiona a
vinculação D1 `DB` na primeira publicação.

1. Em **Bindings**, abra o banco D1 vinculado como `DB`. No **Console** desse
   banco, execute o conteúdo de [0000_attempt_limits.sql](drizzle/0000_attempt_limits.sql).
2. No Worker, acesse **Settings → Variables and Secrets → Add**. Selecione
   **Secret**, use `DRAW_JSON` como nome e cole o conteúdo do arquivo privado
   `.sorteio.local.json`. Selecione **Deploy** para aplicar.
3. Abra o endereço `workers.dev` do Worker e teste com um código da lista local
   antes de compartilhar o endereço.

Mantenha o plano **Workers Free**. A consulta aceita até dez tentativas em
quinze minutos por endereço IP fornecido pela Cloudflare. Envie a cada
participante apenas seu código. Cadastre os sorteios como segredo de execução
da Cloudflare e guarde a lista privada fora do histórico do Git.
