// Datas yyyy-mm-dd das ferramentas, sem nenhuma biblioteca: assim as ferramentas que só mostram
// uma data não baixam os pacotes de feriados e dias úteis.

/** '2026-04-21' como '21/04/2026'. */
export function brDate(iso: string): string {
    const [year, month, day] = iso.split('-');
    return `${day}/${month}/${year}`;
}

/** Hoje no calendário de quem visita, como yyyy-mm-dd. */
export function todayIso(now: Date = new Date()): string {
    const pad = (n: number): string => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
