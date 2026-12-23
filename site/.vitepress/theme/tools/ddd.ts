// Logic behind the DDD lookup on /ferramentas. It runs @capibr/ddd from the
// vendored source, so the tool shows what the package returns.
import { all, byUf, info, isValid, type DddInfo } from '@capibr/ddd';
import { UF_NAMES } from './ufs';

export { all, byUf, info, isValid };

export interface DddLookup {
    /** The code as typed is a code in force. */
    valid: boolean;
    info: DddInfo | null;
}

/** What the package says about the code the visitor typed. */
export function lookupDdd(value: string): DddLookup {
    const found = info(value);
    return { valid: found !== null, info: found };
}

export interface DddGroup {
    uf: string;
    name: string;
    /** The codes that belong to the state (DddInfo.uf), in ascending order. */
    codes: string[];
}

/** The 67 codes in force, grouped by the state each one belongs to, states in alphabetical order. */
export function dddGroups(): DddGroup[] {
    const groups = new Map<string, string[]>();
    for (const entry of all()) {
        groups.set(entry.uf, [...(groups.get(entry.uf) ?? []), entry.ddd]);
    }
    return [...groups.keys()].sort().map((uf) => ({
        uf,
        name: UF_NAMES[uf] ?? uf,
        codes: groups.get(uf) ?? [],
    }));
}
