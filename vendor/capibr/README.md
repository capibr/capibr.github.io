# vendor/capibr

Cópias do código-fonte TypeScript dos pacotes Capibr usados pelas ferramentas do site
(`/ferramentas`). **Não edite estes arquivos à mão:** eles vêm de
[capibr/br](https://github.com/capibr/br) pelo script `scripts/sync-libs.mjs`.

Origem, em capibr/br:

- branch `main`, commit `2386864bf08b2a7fbaad0f1a9c4ce5e9e810b0c1`

| Pacote | Versão | Pasta de origem | Branch |
| ------ | ------ | --------------- | ------ |
| `@capibr/core` | 0.1.0 | `packages/js/core/src` | `main` |
| `@capibr/cpf` | 0.1.0 | `packages/js/cpf/src` | `main` |
| `@capibr/cnpj` | 0.1.0 | `packages/js/cnpj/src` | `main` |
| `@capibr/pix` | 0.1.0 | `packages/js/pix/src` | `main` |
| `@capibr/ie` | 0.1.0 | `packages/js/ie/src` | `main` |
| `@capibr/cnh` | 0.1.0 | `packages/js/cnh/src` | `main` |
| `@capibr/renavam` | 0.1.0 | `packages/js/renavam/src` | `main` |
| `@capibr/license-plate` | 0.1.0 | `packages/js/license-plate/src` | `main` |
| `@capibr/pis` | 0.1.0 | `packages/js/pis/src` | `main` |
| `@capibr/cns` | 0.1.0 | `packages/js/cns/src` | `main` |
| `@capibr/titulo-eleitor` | 0.1.0 | `packages/js/titulo-eleitor/src` | `main` |
| `@capibr/certidao` | 0.1.0 | `packages/js/certidao/src` | `main` |
| `@capibr/payment-card` | 0.1.0 | `packages/js/payment-card/src` | `main` |
| `@capibr/cep` | 0.1.0 | `packages/js/cep/src` | `main` |
| `@capibr/boleto` | 0.1.0 | `packages/js/boleto/src` | `main` |
| `@capibr/pix-copia-e-cola` | 0.1.0 | `packages/js/pix-copia-e-cola/src` | `main` |
| `@capibr/chave-nfe` | 0.1.0 | `packages/js/chave-nfe/src` | `main` |
| `@capibr/holidays` | 0.1.0 | `packages/js/holidays/src` | `main` |
| `@capibr/business-days` | 0.1.0 | `packages/js/business-days/src` | `main` |
| `@capibr/number-to-words` | 0.1.0 | `packages/js/number-to-words/src` | `main` |
| `@capibr/ddd` | 0.1.0 | `packages/js/ddd/src` | `main` |
| `@capibr/phone` | 0.1.0 | `packages/js/phone/src` | `main` |
| `@capibr/rg` | 0.1.0 | `packages/js/rg/src` | `main` |
| `@capibr/bank-account` | 0.1.0 | `packages/js/bank-account/src` | `main` |
| `@capibr/fake-data` | 0.1.0 | `packages/js/fake-data/src` | `main` |
| `@capibr/banks` | 0.1.0 | `packages/js/banks/src` | `main` |
| `@capibr/ibge` | 0.1.0 | `packages/js/ibge/src` | `main` |
| `@capibr/ncm` | 0.1.0 | `packages/js/ncm/src` | `main` |
| `@capibr/cfop` | 0.1.0 | `packages/js/cfop/src` | `main` |

Os casos do spec (`spec/`) também vêm de lá, para o `npm test` rodar as ferramentas contra
eles: `cpf.json`, `cnpj.json`, `pix.json`, `ie.json`, `cnh.json`, `renavam.json`, `license-plate.json`, `pis.json`, `cns.json`, `titulo-eleitor.json`, `certidao.json`, `payment-card.json`, `cep.json`, `boleto.json`, `pix-copia-e-cola.json`, `chave-nfe.json`, `holidays.json`, `business-days.json`, `number-to-words.json`, `ddd.json`, `phone.json`, `rg.json`, `bank-account.json`, `fake-data.json`, `banks.json`, `ibge.json`, `ncm.json`, `cfop.json`.

Para atualizar:

```sh
CAPIBR_BR_PATH=../br npm run sync-libs
```
