<script setup lang="ts">
import { computed, ref } from 'vue';
import CopyButton from './CopyButton.vue';
import GeneratedList from './GeneratedList.vue';
import {
    BANKS,
    bankInfo,
    accountLine,
    generateAccounts,
    inspectAccount,
} from '../tools/bank-account';
import { clampCount, literal } from '../tools/shared';

// Valida, formata e gera a agência e a conta dos bancos que o @capibr/bank-account confere.
// "Outro banco" aceita qualquer código COMPE, para mostrar que o pacote responde unsupported_bank
// para ele. As props definem os primeiros valores mostrados (o exemplo do Banco do Brasil, por
// padrão).
const props = defineProps<{ bank?: string; branch?: string; account?: string }>();

const OTHER = 'outro';
const start = bankInfo(props.bank ?? BANKS[0]!.code);
const choice = ref(start ? start.code : OTHER);
const otherCode = ref(start ? '104' : (props.bank ?? '104'));
const branch = ref(props.branch ?? start?.example.branch ?? '');
const account = ref(props.account ?? start?.example.account ?? '');

const bank = computed(() => (choice.value === OTHER ? otherCode.value : choice.value));
const info = computed(() => bankInfo(choice.value));
const outcome = computed(() => inspectAccount(bank.value, branch.value, account.value));
const call = computed(
    () => `validate(${[bank.value, branch.value, account.value].map(literal).join(', ')})`,
);

const genBank = ref(BANKS[0]!.code);
const formatted = ref(true);
const count = ref(1);
const items = ref<string[]>([]);

function pickBank(): void {
    const next = bankInfo(choice.value);
    if (next) {
        branch.value = next.example.branch;
        account.value = next.example.account;
    }
}

function useExample(code: string): void {
    const next = bankInfo(code)!;
    choice.value = code;
    branch.value = next.example.branch;
    account.value = next.example.account;
}

function useGenerated(): void {
    if (!info.value) return;
    const [item] = generateAccounts(info.value.code, 1, true);
    branch.value = item!.branch;
    account.value = item!.account;
}

function run(): void {
    // O campo mostra a quantidade que foi gerada de fato (de 1 a 100).
    count.value = clampCount(count.value);
    items.value = generateAccounts(genBank.value, count.value, formatted.value).map(accountLine);
}
</script>

<template>
    <div class="capi-tool is-compact">
        <div class="capi-form-grid">
            <label class="capi-field">
                <span>Banco</span>
                <select v-model="choice" @change="pickBank">
                    <option v-for="option in BANKS" :key="option.code" :value="option.code">
                        {{ option.code }} ({{ option.name }})
                    </option>
                    <option :value="OTHER">Outro banco</option>
                </select>
            </label>
            <label v-if="choice === OTHER" class="capi-field">
                <span>Código do banco (COMPE)</span>
                <input
                    v-model="otherCode"
                    type="text"
                    inputmode="numeric"
                    spellcheck="false"
                    autocomplete="off"
                    placeholder="104"
                />
            </label>
            <label class="capi-field">
                <span>Agência</span>
                <input
                    v-model="branch"
                    type="text"
                    spellcheck="false"
                    autocomplete="off"
                    autocapitalize="characters"
                    placeholder="1234-3"
                    aria-describedby="bank-account-tool-result"
                />
            </label>
            <label class="capi-field">
                <span>Conta, com o dígito</span>
                <input
                    v-model="account"
                    type="text"
                    spellcheck="false"
                    autocomplete="off"
                    autocapitalize="characters"
                    placeholder="12345678-9"
                    aria-describedby="bank-account-tool-result"
                />
            </label>
        </div>
        <p v-if="info" class="capi-hint">
            {{ info.name }}: agência com {{ info.branch }}; conta com {{ info.account }}.
        </p>
        <p v-else class="capi-hint">
            O pacote confere só os quatro bancos da lista; qualquer outro código responde
            <code>unsupported_bank</code>.
        </p>

        <div class="capi-row">
            <span class="capi-hint">Exemplos:</span>
            <button
                v-for="option in BANKS"
                :key="option.code"
                type="button"
                class="capi-chip"
                @click="useExample(option.code)"
            >
                {{ option.code }}
            </button>
            <button v-if="info" type="button" class="capi-button" @click="useGenerated">
                Gerar uma válida
            </button>
        </div>

        <div
            id="bank-account-tool-result"
            class="capi-result"
            :class="outcome.valid ? 'is-valid' : 'is-invalid'"
            aria-live="polite"
        >
            <p class="capi-verdict">
                {{ outcome.valid ? 'Agência e conta válidas' : 'Agência e conta inválidas' }}
                <span v-if="outcome.reasonText" class="capi-reason-text">
                    {{ outcome.reasonText }}</span
                >
            </p>
            <dl>
                <dt>reason</dt>
                <dd>
                    <code>{{ outcome.result.reason ?? 'null' }}</code>
                </dd>
                <dt>field</dt>
                <dd>
                    <code>{{ outcome.result.field ?? 'null' }}</code>
                </dd>
                <dt>bank</dt>
                <dd>
                    <code>{{ JSON.stringify(outcome.result.bank) }}</code>
                </dd>
                <dt>format()</dt>
                <dd>
                    <code>{{ JSON.stringify(outcome.formatted) }}</code>
                    <CopyButton
                        v-if="outcome.valid"
                        :text="`${outcome.formatted.branch} ${outcome.formatted.account}`"
                        compact
                        label="Copiar agência e conta"
                    />
                </dd>
                <dt>chamada</dt>
                <dd>
                    <code>{{ call }}</code>
                </dd>
            </dl>
        </div>

        <div class="capi-tool-gen">
            <p class="capi-tool-gen-title">Gerar para teste</p>
            <div class="capi-row">
                <label class="capi-inline">
                    <span>Banco</span>
                    <select v-model="genBank">
                        <option v-for="option in BANKS" :key="option.code" :value="option.code">
                            {{ option.code }} ({{ option.name }})
                        </option>
                    </select>
                </label>
                <label class="capi-check">
                    <input v-model="formatted" type="checkbox" />
                    <span>Com zeros e hífen</span>
                </label>
                <label class="capi-inline">
                    <span>Quantidade</span>
                    <input v-model.number="count" type="number" min="1" max="100" />
                </label>
                <button type="button" class="capi-button is-brand" @click="run">
                    Gerar agência e conta
                </button>
            </div>
            <p class="capi-tool-gen-note">
                Os números passam na conta do dígito, mas são aleatórios: servem para testar
                formulários, não apontam para uma conta que exista.
            </p>
            <GeneratedList
                :items="items"
                hint='Clique em "Gerar agência e conta" para criar valores válidos.'
            />
        </div>
    </div>
</template>
