<script setup lang="ts">
import { withBase } from 'vitepress';

const ufs = [
    'AC',
    'AL',
    'AM',
    'AP',
    'BA',
    'CE',
    'DF',
    'ES',
    'GO',
    'MA',
    'MG',
    'MS',
    'MT',
    'PA',
    'PB',
    'PE',
    'PI',
    'PR',
    'RJ',
    'RN',
    'RO',
    'RR',
    'RS',
    'SC',
    'SE',
    'SP',
    'TO',
];
const reasons = ['wrong_length', 'known_invalid', 'bad_check_digit', 'invalid_format'];
const api = ['validate', 'isValid', 'format', 'strip', 'generate'];
// O CNPJ alfanumérico do spec, dividido para as letras poderem ser destacadas.
const cnpj = ['12.', 'ABC', '.345/01', 'DE', '-35'];
</script>

<template>
    <section class="capi-section" aria-labelledby="capi-bento-title">
        <div class="capi-wrap">
            <header class="capi-section-head">
                <h2 id="capi-bento-title" class="capi-section-title">Feito para as regras daqui</h2>
                <p class="capi-section-lede">
                    Cada documento tem a sua regra, as suas exceções e as suas mudanças. As
                    bibliotecas cuidam disso para você não ter que copiar função de fórum.
                </p>
            </header>

            <div class="capi-bento">
                <article class="capi-tile is-cnpj">
                    <h3>CNPJ alfanumérico, desde já</h3>
                    <p>
                        A Receita passa a emitir CNPJ com letras em julho de 2026. O pacote
                        <code>cnpj</code> aceita os dois formatos com a mesma regra de dígito
                        verificador, em qualquer caixa.
                    </p>
                    <p class="capi-tile-cnpj" aria-label="Exemplo: 12.ABC.345/01DE-35">
                        <template v-for="(part, i) in cnpj" :key="i">
                            <mark v-if="i % 2 === 1">{{ part }}</mark>
                            <span v-else>{{ part }}</span>
                        </template>
                    </p>
                    <a class="capi-tile-link" :href="withBase('/bibliotecas/cnpj')">
                        Conhecer o pacote cnpj
                    </a>
                </article>

                <article class="capi-tile is-deps">
                    <h3>Zero dependências de terceiros</h3>
                    <p>Cada pacote depende só da base comum, e a base não depende de nada.</p>
                    <ol class="capi-tree" aria-label="Árvore de dependências do pacote cpf">
                        <li><code>@capibr/cpf</code></li>
                        <li><code>@capibr/core</code></li>
                        <li class="is-end">e mais nada</li>
                    </ol>
                </article>

                <article class="capi-tile is-api">
                    <h3>Os mesmos cinco verbos</h3>
                    <ul class="capi-api">
                        <li v-for="fn in api" :key="fn">
                            <code>{{ fn }}()</code>
                        </li>
                    </ul>
                    <p>Aprendeu um documento, já sabe usar os outros.</p>
                </article>

                <article class="capi-tile is-reasons">
                    <h3>Erro com motivo</h3>
                    <ul class="capi-reasons">
                        <li v-for="reason in reasons" :key="reason">
                            <code>{{ reason }}</code>
                        </li>
                    </ul>
                    <p>
                        Códigos estáveis, iguais em todas as linguagens, para virar mensagem clara.
                    </p>
                </article>

                <article class="capi-tile is-ufs">
                    <h3>IE dos 27 estados</h3>
                    <p>
                        Cada UF tem o seu tamanho, os seus dígitos fixos e a sua conta. Toda chamada
                        recebe o número e o estado.
                    </p>
                    <ul class="capi-ufs" aria-label="As 27 unidades da federação">
                        <li v-for="uf in ufs" :key="uf">{{ uf }}</li>
                    </ul>
                </article>

                <article class="capi-tile is-browser">
                    <h3>Teste no navegador</h3>
                    <p>
                        Validadores e geradores de 19 documentos, de CPF e CNPJ a boleto, agência e
                        conta e chave de NF-e, consultas de bancos, NCM, CFOP e municípios, além de
                        feriados, dias úteis, DDD, valores por extenso e um gerador de dados de
                        teste, rodam o próprio código das bibliotecas, direto na página. Nada do que
                        você digita sai dela.
                    </p>
                    <a class="capi-tile-link" :href="withBase('/ferramentas/')">
                        Abrir as ferramentas
                    </a>
                </article>
            </div>
        </div>
    </section>
</template>
