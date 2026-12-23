---
description: Catálogo das bibliotecas Capibr, com o que já está disponível e o que vem por aí.
---

# Catálogo de bibliotecas

Uma biblioteca por assunto, com o mesmo nome em todas as linguagens: `@capibr/<nome>` no npm e
`capibr/<nome>` no Packagist. Todas seguem as mesmas regras: zero dependências além da base, a
mesma API em TypeScript e PHP, 100% de cobertura e os casos do [spec](/spec).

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
| [pis](/bibliotecas/pis)                                 | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | PIS, PASEP, NIS e NIT.                                                                                                                              |
| [cns](/bibliotecas/cns)                                 | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Cartão Nacional de Saúde, definitivo ou provisório.                                                                                                 |
| [certidao](/bibliotecas/certidao)                       | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Matrícula das certidões de nascimento, casamento e óbito, com o tipo de certidão.                                                                   |
| [identum](https://capibr.github.io/safeaccess-identum/) | <Badge type="tip" text="Disponível" />                                                | 13 documentos num pacote só: CPF, CNPJ (com o alfanumérico), CNH, CEP, CNS, PIS, IE dos 27 estados, RENAVAM, placa, título, cartão, PIX e certidão. |

A `@safeaccess/identum` está publicada no npm e no Packagist (`safeaccess/identum`) e foi dividida
nos pacotes desta página, um por documento, sem perder nenhum caso de teste: todos os 13
documentos dela já têm o seu pacote Capibr, com o código pronto. No caminho, a IE passou a seguir
o SINTEGRA em BA, RS e PE de 14 dígitos, onde a identum divergia.

## Pagamentos

| Biblioteca                    | Status                                                                                | O que faz                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [pix](/bibliotecas/pix)       | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Chaves PIX (CPF, CNPJ, e-mail, telefone e aleatória), com o tipo da chave. O copia e cola (BR Code) vem depois. |
| [cartao](/bibliotecas/cartao) | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | Número de cartão de pagamento (Luhn), com a bandeira: Visa, Mastercard, Amex, Elo e Hipercard.                  |
| boleto                        | <Badge type="info" text="Em breve" />                                                 | Linha digitável e código de barras de boletos bancários e de arrecadação, com vencimento.                       |
| bancos                        | <Badge type="info" text="Em breve" />                                                 | Lista de bancos com código COMPE e ISPB, e validação de agência e conta.                                        |

## Fiscal

| Biblioteca | Status                                | O que faz                                                   |
| ---------- | ------------------------------------- | ----------------------------------------------------------- |
| chave-nfe  | <Badge type="info" text="Em breve" /> | Chave de acesso de 44 dígitos de NF-e, NFC-e, CT-e e MDF-e. |
| ncm        | <Badge type="info" text="Em breve" /> | Códigos e descrições da Nomenclatura Comum do Mercosul.     |
| cfop       | <Badge type="info" text="Em breve" /> | Código Fiscal de Operações e Prestações.                    |

## Endereço e datas

| Biblioteca              | Status                                                                                | O que faz                                                          |
| ----------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [cep](/bibliotecas/cep) | <Badge type="tip" text="Disponível" /> <Badge type="warning" text="Pré-lançamento" /> | CEP: formato, máscara e geração, sem consultar nenhum serviço.     |
| feriados                | <Badge type="info" text="Em breve" />                                                 | Feriados nacionais (incluindo os móveis) e contagem de dias úteis. |

## Utilidades

| Biblioteca | Status                                | O que faz                                                                                                      |
| ---------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| extenso    | <Badge type="info" text="Em breve" /> | Números e valores em reais por extenso, como num cheque ou contrato.                                           |
| gerador    | <Badge type="info" text="Em breve" /> | Pessoas, empresas, veículos e contas falsas e coerentes entre si, para testes, no estilo dos geradores online. |

## Quer outra?

Falta alguma coisa que só existe no Brasil? Abra uma issue em
[capibr/.github](https://github.com/capibr/.github/issues) com o link da regra oficial. Os casos
de teste entram primeiro no [spec](/spec), e a biblioteca nasce a partir deles.
