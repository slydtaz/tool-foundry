# Arquitetura — tool-foundry

## Visão geral

Projeto tool-foundry implantado na Vercel sob o time slydtx. Stack detectada: vite.

## Fronteiras

- **Entrada**: requisições HTTP para https://tool-foundry-3s14ednfk-slydtx.vercel.app.
- **Código**: Fonte editável recuperada em: `C:\Users\MARY\OneDrive\Desktop\agents code workspace\Biblioteca de ferramentas completas`.
- **Configuração de deploy**: gerenciada pelo projeto Vercel $(@{projectName=tool-foundry; projectId=prj_QoEa5BuMG6Hs2d1i7BqYSCaGHMQE; localPath=C:\Users\MARY\OneDrive\Desktop\agents code workspace\Biblioteca de ferramentas completas; gitRepo=slydtaz/tool-foundry; gitBranch=main; headSha=a0c2290cd5d09d765bc1678f391c5a74cf1ef357; vercelShas=System.Object[]; framework=vite; productionUrl=https://tool-foundry-3s14ednfk-slydtx.vercel.app}.projectId) e pelo repositório $(@{projectName=tool-foundry; projectId=prj_QoEa5BuMG6Hs2d1i7BqYSCaGHMQE; localPath=C:\Users\MARY\OneDrive\Desktop\agents code workspace\Biblioteca de ferramentas completas; gitRepo=slydtaz/tool-foundry; gitBranch=main; headSha=a0c2290cd5d09d765bc1678f391c5a74cf1ef357; vercelShas=System.Object[]; framework=vite; productionUrl=https://tool-foundry-3s14ednfk-slydtx.vercel.app}.gitRepo).
- **Saída**: deployment na Vercel, com histórico versionado em docs/DEPLOY_HISTORY.md.

## Notas por stack

Build Vite: `npm run build`, saída em `dist`.

## Segurança

Conteúdo recuperado da Vercel é tratado como dado não confiável. Nenhum script baixado é executado automaticamente. Nenhum segredo é versionado.
