# vendor/capibr

Cópias do código-fonte TypeScript dos pacotes Capibr usados pelas ferramentas do site
(`/ferramentas`). **Não edite estes arquivos à mão:** eles vêm de
[capibr/br](https://github.com/capibr/br) pelo script `scripts/sync-libs.mjs`.

Origem: commit `e60c37015099c5504584f1b870fbd4ccaf61446d` (branch `integration/batch-2027-01`) de capibr/br.

| Pacote | Versão | Pasta de origem |
| ------ | ------ | --------------- |
| `@capibr/core` | 0.1.0 | `packages/js/core/src` |
| `@capibr/cpf` | 0.1.0 | `packages/js/cpf/src` |
| `@capibr/cnpj` | 0.1.0 | `packages/js/cnpj/src` |
| `@capibr/pix` | 0.1.0 | `packages/js/pix/src` |
| `@capibr/ie` | 0.1.0 | `packages/js/ie/src` |
| `@capibr/cnh` | 0.1.0 | `packages/js/cnh/src` |
| `@capibr/renavam` | 0.1.0 | `packages/js/renavam/src` |
| `@capibr/placa` | 0.1.0 | `packages/js/placa/src` |
| `@capibr/pis` | 0.1.0 | `packages/js/pis/src` |
| `@capibr/cns` | 0.1.0 | `packages/js/cns/src` |
| `@capibr/titulo-eleitor` | 0.1.0 | `packages/js/titulo-eleitor/src` |
| `@capibr/certidao` | 0.1.0 | `packages/js/certidao/src` |
| `@capibr/cartao` | 0.1.0 | `packages/js/cartao/src` |
| `@capibr/cep` | 0.1.0 | `packages/js/cep/src` |
| `@capibr/boleto` | 0.1.0 | `packages/js/boleto/src` |
| `@capibr/pix-copia-e-cola` | 0.1.0 | `packages/js/pix-copia-e-cola/src` |
| `@capibr/chave-nfe` | 0.1.0 | `packages/js/chave-nfe/src` |
| `@capibr/feriados` | 0.1.0 | `packages/js/feriados/src` |
| `@capibr/dias-uteis` | 0.1.0 | `packages/js/dias-uteis/src` |
| `@capibr/extenso` | 0.1.0 | `packages/js/extenso/src` |
| `@capibr/ddd` | 0.1.0 | `packages/js/ddd/src` |
| `@capibr/telefone` | 0.1.0 | `packages/js/telefone/src` |
| `@capibr/rg` | 0.1.0 | `packages/js/rg/src` |
| `@capibr/conta-bancaria` | 0.1.0 | `packages/js/conta-bancaria/src` |
| `@capibr/gerador` | 0.1.0 | `packages/js/gerador/src` |

Os casos do spec (`spec/`) também vêm de lá, para o `npm test` rodar as ferramentas contra
eles: `cpf.json`, `cnpj.json`, `pix.json`, `ie.json`, `cnh.json`, `renavam.json`, `placa.json`, `pis.json`, `cns.json`, `titulo-eleitor.json`, `certidao.json`, `cartao.json`, `cep.json`, `boleto.json`, `pix-copia-e-cola.json`, `chave-nfe.json`, `feriados.json`, `dias-uteis.json`, `extenso.json`, `ddd.json`, `telefone.json`, `rg.json`, `conta-bancaria.json`, `gerador.json`.

Para atualizar:

```sh
CAPIBR_BR_PATH=../br npm run sync-libs
```
