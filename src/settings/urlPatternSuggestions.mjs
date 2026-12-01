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
 *   !https://x.com/a/*        URL glob: "://" before the first / ? # marks a full URL
 * Any other pattern is a regular expression, as before.
 *
 * A URL is cut into scheme, host and the rest before wildcards are applied, so a
 * wildcard in the host cannot run into the path, query, fragment or userinfo
 * (https://github.com@evil.com/ has the host evil.com). Firefox lower-cases the
 * scheme and host in request URLs, so those parts of the glob are lower-cased too.
 *
 * KEEP IN SYNC with patternToRegExpSource in src/background/background.js;
 * tests/globPattern.test.mjs fails if the two drift.
 */
export const patternToRegExpSource = pattern => {
    if (!pattern.startsWith('!')) return pattern

    const glob = pattern.slice(1).trim().replace(/\*+/g, '*')
    if (!glob) throw new SyntaxError('A glob needs something after "!".')

    const wildcards = (text, star, one) => [...text]
        .map(char => char === '*' ? star : char === '?' ? one : escapeRegex(char))
        .join('')

    const cut = glob.search(/:\/\/|[/#]/)
    const isUrlGlob = cut !== -1 && glob.startsWith('://', cut)
    const scheme = isUrlGlob
        ? wildcards(glob.slice(0, cut).toLowerCase(), '[a-z][a-z0-9+.-]*', '[a-z0-9+.-]')
        : 'https?'
    const rest = isUrlGlob ? glob.slice(cut + 3) : glob
    const hostEnd = rest.search(/[/#]/)
    const host = (hostEnd === -1 ? rest : rest.slice(0, hostEnd)).toLowerCase()
    const tail = hostEnd === -1 ? '' : rest.slice(hostEnd)

    const hostSource = wildcards(host, '[^/?#@:]*', '[^/?#@:]')
    const tailSource = tail ? wildcards(tail, '.*', '.') : '(?:[/?#].*)?'

    return `^${scheme}://(?:[^/?#@]*@)?${hostSource}\\.?(?::\\d+)?${tailSource}$`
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
