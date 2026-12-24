# vendor/capibr

Cópias do código-fonte TypeScript dos pacotes Capibr usados pelas ferramentas do site
(`/ferramentas`). **Não edite estes arquivos à mão:** eles vêm de
[capibr/br](https://github.com/capibr/br) pelo script `scripts/sync-libs.mjs`.

Origem: commit `05b9737785f5845f3d5a84c3ba04e5a5d6cfc8f9` (branch `integration/batch-2027-01`) de capibr/br.

| Pacote | Versão | Pasta de origem |
| ------ | ------ | --------------- |
| `@capibr/core` | 0.1.0 | `packages/js/core/src` |
| `@capibr/cpf` | 0.1.0 | `packages/js/cpf/src` |
| `@capibr/cnpj` | 0.1.0 | `packages/js/cnpj/src` |
| `@capibr/pix` | 0.1.0 | `packages/js/pix/src` |
| `@capibr/ie` | 0.1.0 | `packages/js/ie/src` |
| `@capibr/cnh` | 0.1.0 | `packages/js/cnh/src` |
| `@capibr/renavam` | 0.1.0 | `packages/js/renavam/src` |
| `@capibr/license-plate` | 0.1.0 | `packages/js/license-plate/src` |
| `@capibr/pis` | 0.1.0 | `packages/js/pis/src` |
| `@capibr/cns` | 0.1.0 | `packages/js/cns/src` |
| `@capibr/titulo-eleitor` | 0.1.0 | `packages/js/titulo-eleitor/src` |
| `@capibr/certidao` | 0.1.0 | `packages/js/certidao/src` |
| `@capibr/payment-card` | 0.1.0 | `packages/js/payment-card/src` |
| `@capibr/cep` | 0.1.0 | `packages/js/cep/src` |
| `@capibr/boleto` | 0.1.0 | `packages/js/boleto/src` |
| `@capibr/pix-copia-e-cola` | 0.1.0 | `packages/js/pix-copia-e-cola/src` |
| `@capibr/chave-nfe` | 0.1.0 | `packages/js/chave-nfe/src` |
| `@capibr/holidays` | 0.1.0 | `packages/js/holidays/src` |
| `@capibr/business-days` | 0.1.0 | `packages/js/business-days/src` |
| `@capibr/number-to-words` | 0.1.0 | `packages/js/number-to-words/src` |
| `@capibr/ddd` | 0.1.0 | `packages/js/ddd/src` |
| `@capibr/phone` | 0.1.0 | `packages/js/phone/src` |
| `@capibr/rg` | 0.1.0 | `packages/js/rg/src` |
| `@capibr/bank-account` | 0.1.0 | `packages/js/bank-account/src` |
| `@capibr/fake-data` | 0.1.0 | `packages/js/fake-data/src` |

Os casos do spec (`spec/`) também vêm de lá, para o `npm test` rodar as ferramentas contra
eles: `cpf.json`, `cnpj.json`, `pix.json`, `ie.json`, `cnh.json`, `renavam.json`, `license-plate.json`, `pis.json`, `cns.json`, `titulo-eleitor.json`, `certidao.json`, `payment-card.json`, `cep.json`, `boleto.json`, `pix-copia-e-cola.json`, `chave-nfe.json`, `holidays.json`, `business-days.json`, `number-to-words.json`, `ddd.json`, `phone.json`, `rg.json`, `bank-account.json`, `fake-data.json`.

Para atualizar:

```sh
CAPIBR_BR_PATH=../br npm run sync-libs
```
