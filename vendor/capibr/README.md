# vendor/capibr

Cópias do código-fonte TypeScript dos pacotes Capibr usados pelas ferramentas do site
(`/ferramentas`). **Não edite estes arquivos à mão:** eles vêm de
[capibr/br](https://github.com/capibr/br) pelo script `scripts/sync-libs.mjs`.

Origem, em capibr/br:

- branch `integration/batch-2027-01`, commit `c01d00d5efbb4aa9f06f4587ad6bbe7f01a00eaa`
- branch `feat/banks`, commit `214234ab8d00f95f1462f77b011bf110520b85eb`
- branch `feat/ibge`, commit `81fa497a1294c9127e36307769ee17bd8ee36871`
- branch `feat/ncm`, commit `d5b8e2ce3ac44081773f4bb3afb92d442f5ce204`
- branch `feat/cfop`, commit `297317cf65190ef91ed9eb2cfcdaf4d9ad70c457`

| Pacote | Versão | Pasta de origem | Branch |
| ------ | ------ | --------------- | ------ |
| `@capibr/core` | 0.1.0 | `packages/js/core/src` | `integration/batch-2027-01` |
| `@capibr/cpf` | 0.1.0 | `packages/js/cpf/src` | `integration/batch-2027-01` |
| `@capibr/cnpj` | 0.1.0 | `packages/js/cnpj/src` | `integration/batch-2027-01` |
| `@capibr/pix` | 0.1.0 | `packages/js/pix/src` | `integration/batch-2027-01` |
| `@capibr/ie` | 0.1.0 | `packages/js/ie/src` | `integration/batch-2027-01` |
| `@capibr/cnh` | 0.1.0 | `packages/js/cnh/src` | `integration/batch-2027-01` |
| `@capibr/renavam` | 0.1.0 | `packages/js/renavam/src` | `integration/batch-2027-01` |
| `@capibr/license-plate` | 0.1.0 | `packages/js/license-plate/src` | `integration/batch-2027-01` |
| `@capibr/pis` | 0.1.0 | `packages/js/pis/src` | `integration/batch-2027-01` |
| `@capibr/cns` | 0.1.0 | `packages/js/cns/src` | `integration/batch-2027-01` |
| `@capibr/titulo-eleitor` | 0.1.0 | `packages/js/titulo-eleitor/src` | `integration/batch-2027-01` |
| `@capibr/certidao` | 0.1.0 | `packages/js/certidao/src` | `integration/batch-2027-01` |
| `@capibr/payment-card` | 0.1.0 | `packages/js/payment-card/src` | `integration/batch-2027-01` |
| `@capibr/cep` | 0.1.0 | `packages/js/cep/src` | `integration/batch-2027-01` |
| `@capibr/boleto` | 0.1.0 | `packages/js/boleto/src` | `integration/batch-2027-01` |
| `@capibr/pix-copia-e-cola` | 0.1.0 | `packages/js/pix-copia-e-cola/src` | `integration/batch-2027-01` |
| `@capibr/chave-nfe` | 0.1.0 | `packages/js/chave-nfe/src` | `integration/batch-2027-01` |
| `@capibr/holidays` | 0.1.0 | `packages/js/holidays/src` | `integration/batch-2027-01` |
| `@capibr/business-days` | 0.1.0 | `packages/js/business-days/src` | `integration/batch-2027-01` |
| `@capibr/number-to-words` | 0.1.0 | `packages/js/number-to-words/src` | `integration/batch-2027-01` |
| `@capibr/ddd` | 0.1.0 | `packages/js/ddd/src` | `integration/batch-2027-01` |
| `@capibr/phone` | 0.1.0 | `packages/js/phone/src` | `integration/batch-2027-01` |
| `@capibr/rg` | 0.1.0 | `packages/js/rg/src` | `integration/batch-2027-01` |
| `@capibr/bank-account` | 0.1.0 | `packages/js/bank-account/src` | `integration/batch-2027-01` |
| `@capibr/fake-data` | 0.1.0 | `packages/js/fake-data/src` | `integration/batch-2027-01` |
| `@capibr/banks` | 0.1.0 | `packages/js/banks/src` | `feat/banks` |
| `@capibr/ibge` | 0.1.0 | `packages/js/ibge/src` | `feat/ibge` |
| `@capibr/ncm` | 0.1.0 | `packages/js/ncm/src` | `feat/ncm` |
| `@capibr/cfop` | 0.1.0 | `packages/js/cfop/src` | `feat/cfop` |

Os casos do spec (`spec/`) também vêm de lá, para o `npm test` rodar as ferramentas contra
eles: `cpf.json`, `cnpj.json`, `pix.json`, `ie.json`, `cnh.json`, `renavam.json`, `license-plate.json`, `pis.json`, `cns.json`, `titulo-eleitor.json`, `certidao.json`, `payment-card.json`, `cep.json`, `boleto.json`, `pix-copia-e-cola.json`, `chave-nfe.json`, `holidays.json`, `business-days.json`, `number-to-words.json`, `ddd.json`, `phone.json`, `rg.json`, `bank-account.json`, `fake-data.json`, `banks.json`, `ibge.json`, `ncm.json`, `cfop.json`.

Para atualizar:

```sh
CAPIBR_BR_PATH=../br npm run sync-libs
```
