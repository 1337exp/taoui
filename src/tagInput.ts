/**
 * The pure part of TaoTagInput: how a text becomes tags. No DOM, so it is tested on its own.
 * Чистая часть TaoTagInput: как текст становится метками. Без DOM, поэтому проверяется отдельно.
 */

/** What parts a text into tags: a comma and a line break. / Что делит текст на метки: запятая и перенос строки. */
export const TAG_SEPARATORS = /[,\r\n]+/;

/** The key two tags are compared by: trimmed, case ignored. / Ключ, по которому сравниваются метки: без пробелов по краям, без учёта регистра. */
export function tagKey(tag: string): string {
    return tag.trim().toLocaleLowerCase();
}

/** The parts of a text, trimmed, the empty ones dropped. / Части текста, обрезанные, без пустых. */
export function splitTags(text: string): string[] {
    return text
        .split(TAG_SEPARATORS)
        .map((part) => part.trim())
        .filter(Boolean);
}

export interface TagAddResult {
    /** The new list (the same array when nothing was added). / Новый список (тот же массив, если ничего не добавилось). */
    tags: string[];
    /** What was added, in order. / Что добавилось, по порядку. */
    added: string[];
    /** The candidates that were already there (or repeated among themselves). / Кандидаты, которые уже были (или повторялись между собой). */
    repeated: string[];
    /** What did not fit under `max`, in order. / Что не поместилось под `max`, по порядку. */
    rest: string[];
}

/**
 * Adds the candidates to the list: trimmed, the empty ones and the repeats (case ignored) left out, no more than `max` in all.
 * A candidate that matches one of `canonical` (case ignored) takes its spelling: a suggestion keeps its own case.
 * Добавляет кандидатов в список: обрезанных, без пустых и повторов (без учёта регистра), всего не больше `max`.
 * Кандидат, совпавший с одним из `canonical` (без учёта регистра), берёт его написание: подсказка сохраняет свой регистр.
 */
export function addTags(tags: readonly string[], candidates: readonly string[], max?: number, canonical: readonly string[] = []): TagAddResult {
    const seen = new Set(tags.map(tagKey));
    const limit = max !== undefined && max >= 0 ? max : Infinity;
    const next = [...tags];
    const added: string[] = [];
    const repeated: string[] = [];
    const rest: string[] = [];
    for (const raw of candidates) {
        const text = raw.trim();
        if (!text) {
            continue;
        }
        const key = tagKey(text);
        if (seen.has(key)) {
            repeated.push(text);
            continue;
        }
        if (next.length >= limit) {
            rest.push(text);
            continue;
        }
        const tag = canonical.find((item) => tagKey(item) === key) ?? text;
        seen.add(key);
        next.push(tag);
        added.push(tag);
    }
    return { tags: added.length ? next : (tags as string[]), added, repeated, rest };
}

/**
 * The suggestions for a typed text: the ones that hold it (case ignored), without those already in the list.
 * Without a text, every suggestion that is not in the list.
 * Подсказки для набранного текста: те, что его содержат (без учёта регистра), кроме уже стоящих в списке.
 * Без текста — все подсказки, которых нет в списке.
 */
export function matchSuggestions(suggestions: readonly string[], tags: readonly string[], text: string): string[] {
    const taken = new Set(tags.map(tagKey));
    const needle = tagKey(text);
    const seen = new Set<string>();
    return suggestions.filter((item) => {
        const key = tagKey(item);
        if (!key || taken.has(key) || seen.has(key)) {
            return false;
        }
        seen.add(key);
        return !needle || key.includes(needle);
    });
}
