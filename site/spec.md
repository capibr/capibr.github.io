---
description: O spec do Capibr é o repositório com os casos de teste que toda linguagem precisa passar, para que TypeScript, PHP, Python e Java deem sempre a mesma resposta.
---

# Spec: os casos compartilhados

Uma biblioteca do Capibr existe em várias linguagens, e todas precisam dar **a mesma resposta
para a mesma entrada**. Quem garante isso é o [spec](https://github.com/capibr/spec): um
repositório só com casos de teste, em JSON, que os testes de todas as linguagens leem.

Se o PHP diz que um CPF é válido e o TypeScript diz que não, um dos dois está errado, e o CI
mostra qual antes de qualquer versão sair.

## Como é um caso

Cada documento tem um arquivo, com o nome do pacote. Cada caso tem a entrada exatamente como uma
pessoa digitaria, se ela é válida e, para as inválidas, o [código de
motivo](/bibliotecas/core#codigos-de-motivo) esperado.

```json
{
    "document": "cpf",
    "description": "CPF, the individual taxpayer number (11 digits).",
    "cases": [
        { "input": "529.982.247-25", "valid": true },
        { "input": "52998224725", "valid": true },
        { "input": "111.111.111-11", "valid": false, "reason": "known_invalid" },
        { "input": "529.982.247-24", "valid": false, "reason": "bad_check_digit" },
        { "input": "5299822472", "valid": false, "reason": "wrong_length" }
    ]
}
```

- `input` é sempre texto, com a pontuação que vier.
- `valid` é a resposta esperada.
- `reason` é opcional nos inválidos; quando aparece, o pacote precisa devolver esse código. Um
  caso válido nunca tem `reason`.
- A IE tem também o campo `state`, com a UF, e o RG os campos `uf` e `cin`.
- Os pacotes que leem um documento e devolvem os campos dele (boleto, Pix copia e cola, chave de
  NF-e, telefone) trazem em cada caso também o que `parse()` ou `info()` precisa devolver.
- Os pacotes que não são documentos ([feriados](/bibliotecas/holidays),
  [dias úteis](/bibliotecas/business-days) e [extenso](/bibliotecas/number-to-words)) usam outra
  forma: cada caso tem `function`, `args` (os argumentos nomeados da chamada) e `expected`, ou
  `error: true` quando a chamada precisa lançar exceção. O [DDD](/bibliotecas/ddd) tem os casos de
  `info()` e os de `byUf()`.
- A [conta bancária](/bibliotecas/bank-account) tem `bank`, `branch` e `account` em cada caso, com
  o `field` do motivo e o que `validate()` e `format()` precisam devolver.
- O [gerador](/bibliotecas/fake-data) fixa as listas de onde sorteia, os primeiros números da
  sequência de cada semente, os registros que cada chamada com semente precisa devolver, byte a
  byte, as sequências de `withSeed()` e as opções que precisam ser recusadas.

O formato dos arquivos segue um [JSON
Schema](https://github.com/capibr/spec/blob/main/schema/document.schema.json), e a lista de códigos
de motivo, com a ordem em que são verificados, fica em
[`schema/reasons.json`](https://github.com/capibr/spec/blob/main/schema/reasons.json).

## As regras

1. **Uma regra nova começa no spec.** Quando o governo muda uma regra (como o CNPJ
   alfanumérico), os casos novos entram primeiro. O CI de cada linguagem fica vermelho até ela
   ser atualizada.
2. **Nenhum caso é apagado para um pacote passar.** Um caso só sai quando a regra que ele testa
   deixa de existir, e o pull request diz qual norma mudou.
3. **Todo documento tem pelo menos um caso válido e um inválido**, e nenhuma entrada se repete.
4. **Os códigos de motivo vêm de `schema/reasons.json`.** Um código novo entra lá antes.

## Como as linguagens usam

| Linguagem  | Onde o teste de paridade lê os casos                                         |
| ---------- | ---------------------------------------------------------------------------- |
| TypeScript | `packages/js/<nome>/tests/parity.test.ts`                                    |
| PHP        | `packages/php/<nome>/tests/Unit/ParityTest.php`                              |
| Python     | `packages/python/<nome>/tests/test_parity.py`                                |
| Java       | `packages/java/<nome>/src/test/java/io/github/capibr/<nome>/ParityTest.java` |

Os 29 pacotes de documentos, tabelas e utilidades têm um teste de paridade em cada uma das quatro
linguagens, e todos leem os mesmos arquivos. Hoje o repositório [br](https://github.com/capibr/br)
leva uma cópia dos casos dos pacotes dele em `spec/`: os 28 pacotes com casos (o `core` não tem) e
o `faker.json`, que confere que o plugin do Faker em JavaScript e em PHP gera documentos válidos
para cada semente. O spec central reúne os 13 documentos herdados da identum e passa a ser a fonte
única conforme cada pacote migra.

## Contribuir com um caso

Achou uma entrada em que uma biblioteca erra? Esse é o melhor tipo de contribuição: abra um pull
request no [spec](https://github.com/capibr/spec) com o caso e, se for uma regra oficial, o link
da norma. Antes de enviar, rode a verificação (sem dependências, Node 22 ou mais recente):

```sh
node scripts/check.mjs
```
