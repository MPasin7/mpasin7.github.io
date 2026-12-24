# D+ Comunicações

[Site da agência](https://dmais-comunicacoes.mpasin7.chatgpt.site/) · Versão 51

Site estático em HTML, CSS e JavaScript. A pasta `dist` contém os arquivos prontos para publicação, incluindo imagens, fontes e vídeos. Não há etapa de compilação.

## Executar localmente

Com Python 3 instalado, abra o terminal na raiz do repositório. No Windows, execute

```bash
py -m http.server 8000 --bind 127.0.0.1 --directory dist
```

No macOS ou Linux, substitua `py` por `python3`. Acesse [localhost:8000](http://localhost:8000). Use Ctrl+C para parar o servidor.

## Manutenção

- `dist/index.html` contém a estrutura da página, títulos e metadados.
- `dist/conteudo.js` reúne contatos, serviços, equipe, perguntas frequentes e referências aos vídeos.
- `dist/marcas.js` e `dist/marcas.css` controlam a faixa de marcas.
- `dist/estilo.css` define as cores, a tipografia e o layout responsivo.
- `dist/assets` reúne as mídias e as licenças das fontes.

Para publicar em outro domínio, revise os endereços canonical, og:url e og:image em `dist/index.html`.
