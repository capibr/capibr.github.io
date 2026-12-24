/**
 * Palavras dos números de 1 a 19 (grafia brasileira: dezesseis, dezessete, dezenove); o zero é
 * escrito só por spellCardinal().
 */
export const UNITS = [
    '',
    'um',
    'dois',
    'três',
    'quatro',
    'cinco',
    'seis',
    'sete',
    'oito',
    'nove',
    'dez',
    'onze',
    'doze',
    'treze',
    'catorze',
    'quinze',
    'dezesseis',
    'dezessete',
    'dezoito',
    'dezenove',
] as const;

export const TENS = [
    '',
    '',
    'vinte',
    'trinta',
    'quarenta',
    'cinquenta',
    'sessenta',
    'setenta',
    'oitenta',
    'noventa',
] as const;

export const HUNDREDS = [
    '',
    'cento',
    'duzentos',
    'trezentos',
    'quatrocentos',
    'quinhentos',
    'seiscentos',
    'setecentos',
    'oitocentos',
    'novecentos',
] as const;

/** Singular e plural de cada classe acima dos milhares: 10^6, 10^9, 10^12 e 10^15. */
export const CLASSES = [
    ['milhão', 'milhões'],
    ['bilhão', 'bilhões'],
    ['trilhão', 'trilhões'],
    ['quatrilhão', 'quatrilhões'],
] as const;

export const ORDINAL_UNITS = [
    '',
    'primeiro',
    'segundo',
    'terceiro',
    'quarto',
    'quinto',
    'sexto',
    'sétimo',
    'oitavo',
    'nono',
] as const;

export const ORDINAL_TENS = [
    '',
    'décimo',
    'vigésimo',
    'trigésimo',
    'quadragésimo',
    'quinquagésimo',
    'sexagésimo',
    'septuagésimo',
    'octogésimo',
    'nonagésimo',
] as const;

export const ORDINAL_HUNDREDS = [
    '',
    'centésimo',
    'ducentésimo',
    'tricentésimo',
    'quadringentésimo',
    'quingentésimo',
    'sexcentésimo',
    'septingentésimo',
    'octingentésimo',
    'noningentésimo',
] as const;
