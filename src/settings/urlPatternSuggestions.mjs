export const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export const suggestUrlPattern = value => {
    const url = new URL(value)
    const stableUrl = url.origin !== 'null'
        ? `${url.origin}${url.pathname || '/'}`
        : `${url.protocol}//${url.host}${url.pathname || '/'}`

    return `^${escapeRegex(stableUrl)}(?:[?#].*)?$`
}

/*
 * A pattern starting with "!" is a glob, as in Containerise.
 *   !*.amazon.co.uk           host glob: any host ending in .amazon.co.uk, any path
 *   !https://x.com/a/*        URL glob: contains "://", so it matches the whole URL
 * Any other pattern is a regular expression, as before.
 * KEEP IN SYNC with patternToRegExpSource in src/background/background.js;
 * tests/globPattern.test.mjs fails if the two drift.
 */
export const patternToRegExpSource = pattern => {
    if (!pattern.startsWith('!')) return pattern

    const glob = pattern.slice(1)
    const isUrlGlob = glob.includes('://')
    const wildcard = isUrlGlob ? {'*': '.*', '?': '.'} : {'*': '[^/?#]*', '?': '[^/?#]'}
    const body = [...glob]
        .map(char => wildcard[char] ?? escapeRegex(char))
        .join('')

    return isUrlGlob
        ? `^${body}$`
        : `^https?://${body}(?::\\d+)?(?:[/?#].*)?$`
}

export const getPatternError = pattern => {
    if (!pattern) return 'A URL pattern is required.'

    try {
        new RegExp(patternToRegExpSource(pattern))
        return ''
    } catch (error) {
        return error.message
    }
}
