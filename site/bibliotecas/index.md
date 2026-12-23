---
description: Catálogo das bibliotecas Capibr, com o que já está disponível e o que vem por aí.
---

# Catálogo de bibliotecas

Uma biblioteca por assunto, com o mesmo nome em todas as linguagens: `@capibr/<nome>` no npm,
`capibr/<nome>` no Packagist e `capibr-<nome>` no PyPI. Todas seguem as mesmas regras: zero
dependências além da base, a mesma API em TypeScript e PHP, 100% de cobertura e os casos do
[spec](/spec). O Python começou pelo `core`, pelo `cpf` e pelo `cnpj`; veja
[as linguagens](#linguagens).

**Legenda:** <Badge type="tip" text="Disponível" /> pode usar hoje.
<Badge type="warning" text="Pré-lançamento" /> código pronto e testado, primeira versão ainda não
publicada. <Badge type="info" text="Em breve" /> planejada, o nome do pacote é o previsto.

## Base

| Biblioteca                | Status                                                                                | O que faz                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [core](/bibliotecas/core) | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Base comum: códigos de motivo, formato do resultado, classe base dos validadores e aleatórios. |

## Documentos

| Biblioteca                                              | Status                                                                                | O que faz                                                                                                                                           |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [cpf](/bibliotecas/cpf)                                 | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Valida, formata e gera CPF, e informa a região fiscal.                                                                                              |
| [cnpj](/bibliotecas/cnpj)                               | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | CNPJ numérico e alfanumérico (julho de 2026), com matriz ou filial.                                                                                 |
| [ie](/bibliotecas/ie)                                   | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Inscrição Estadual dos 27 estados, com a regra de cada UF.                                                                                          |
| [cnh](/bibliotecas/cnh)                                 | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Número de registro da Carteira Nacional de Habilitação.                                                                                             |
| [renavam](/bibliotecas/renavam)                         | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Registro Nacional de Veículos Automotores.                                                                                                          |
| [placa](/bibliotecas/placa)                             | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Placa de veículo no padrão Mercosul e no antigo, com o padrão detectado.                                                                            |
| [titulo-eleitor](/bibliotecas/titulo-eleitor)           | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Título de eleitor, com o código do estado de emissão (01 a 28).                                                                                     |
| [rg](/bibliotecas/rg)                                   | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | RG pelo formato (nenhum estado publica o dígito verificador) e a Carteira de Identidade Nacional pelo CPF.                                          |
| [pis](/bibliotecas/pis)                                 | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | PIS, PASEP, NIS e NIT.                                                                                                                              |
| [cns](/bibliotecas/cns)                                 | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Cartão Nacional de Saúde, definitivo ou provisório.                                                                                                 |
| [certidao](/bibliotecas/certidao)                       | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Matrícula das certidões de nascimento, casamento e óbito, com o tipo de certidão.                                                                   |
| [identum](https://capibr.github.io/safeaccess-identum/) | <Badge type="tip" text="Disponível" />                                                | 13 documentos num pacote só: CPF, CNPJ (com o alfanumérico), CNH, CEP, CNS, PIS, IE dos 27 estados, RENAVAM, placa, título, cartão, PIX e certidão. |

A `@safeaccess/identum` está publicada no npm e no Packagist (`safeaccess/identum`) e foi dividida
nos pacotes desta página, um por documento, sem perder nenhum caso de teste: todos os 13
documentos dela já têm o seu pacote Capibr, com o código pronto. No caminho, a IE passou a seguir
o SINTEGRA em BA, RS e PE de 14 dígitos, onde a identum divergia.

## Pagamentos

| Biblioteca                                        | Status                                                                                | O que faz                                                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [pix](/bibliotecas/pix)                           | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Chaves PIX (CPF, CNPJ, e-mail, telefone e aleatória), com o tipo da chave.                                               |
| [pix-copia-e-cola](/bibliotecas/pix-copia-e-cola) | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Pix copia e cola (BR Code): lê os campos, confere a estrutura, a chave e o CRC, e monta o código estático.               |
| [cartao](/bibliotecas/cartao)                     | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Número de cartão de pagamento (Luhn), com a bandeira: Visa, Mastercard, Amex, Elo e Hipercard.                           |
| [boleto](/bibliotecas/boleto)                     | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Linha digitável e código de barras de boletos bancários e de arrecadação, com banco, vencimento e valor.                 |
| [conta-bancaria](/bibliotecas/conta-bancaria)     | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Agência e conta com dígito verificador do Banco do Brasil, Santander, Bradesco e Itaú, pelas regras dos próprios bancos. |
| bancos                                            | <Badge type="info" text="Em breve" />                                                 | Lista de bancos com código COMPE e ISPB.                                                                                 |

## Fiscal

| Biblioteca                          | Status                                                                                | O que faz                                                                                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [chave-nfe](/bibliotecas/chave-nfe) | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Chave de acesso de 44 posições de NF-e, NFC-e, CT-e, MDF-e e outros oito documentos, com o CNPJ alfanumérico. |
| ncm                                 | <Badge type="info" text="Em breve" />                                                 | Códigos e descrições da Nomenclatura Comum do Mercosul.                                                       |
| cfop                                | <Badge type="info" text="Em breve" />                                                 | Código Fiscal de Operações e Prestações.                                                                      |

## Endereço, contato e datas

| Biblioteca                            | Status                                                                                | O que faz                                                                                            |
| ------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [cep](/bibliotecas/cep)               | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | CEP: formato, máscara e geração, sem consultar nenhum serviço.                                       |
| [telefone](/bibliotecas/telefone)     | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Telefone fixo, celular, satélite, 0800 e afins e códigos de emergência, pelas regras da Anatel.      |
| [ddd](/bibliotecas/ddd)               | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Os 67 DDDs em vigor, com o estado e municípios de cada um, pela tabela da Anatel.                    |
| [feriados](/bibliotecas/feriados)     | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Feriados nacionais (incluindo os móveis) e estaduais e pontos facultativos federais, de 1950 a 9999. |
| [dias-uteis](/bibliotecas/dias-uteis) | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Confere, soma e conta dias úteis, com os feriados nacionais e os do estado.                          |

## Utilidades

| Biblioteca                      | Status                                                                                | O que faz                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [extenso](/bibliotecas/extenso) | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Números, valores em reais e ordinais por extenso, como num cheque ou contrato.                                                         |
| [gerador](/bibliotecas/gerador) | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Pessoas, empresas, veículos e cartões falsos e coerentes entre si, para testes, com o mesmo resultado por semente em TypeScript e PHP. |

## Linguagens

Todo pacote da lista existe em TypeScript e em PHP. O Python vem pacote a pacote, com os mesmos
nomes e os mesmos casos do spec, e o Java depois.

| Linguagem               | Pacotes                                                                        | Registro                   | Status                                                                                |
| ----------------------- | ------------------------------------------------------------------------------ | -------------------------- | ------------------------------------------------------------------------------------- |
| JavaScript / TypeScript | Todos os desta página                                                          | npm, `@capibr/<nome>`      | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> |
| PHP                     | Todos os desta página                                                          | Packagist, `capibr/<nome>` | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> |
| Python                  | [core](/bibliotecas/core), [cpf](/bibliotecas/cpf) e [cnpj](/bibliotecas/cnpj) | PyPI, `capibr-<nome>`      | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> |
| Python                  | Os outros                                                                      | PyPI, `capibr-<nome>`      | <Badge type="info" text="Em breve" />                                                 |
| Java                    | Todos                                                                          | a definir                  | <Badge type="info" text="Em breve" />                                                 |

## Quer outra?

Falta alguma coisa que só existe no Brasil? Abra uma issue em
[capibr/.github](https://github.com/capibr/.github/issues) com o link da regra oficial. Os casos
de teste entram primeiro no [spec](/spec), e a biblioteca nasce a partir deles.
