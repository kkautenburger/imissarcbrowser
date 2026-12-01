import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {getPatternError, patternToRegExpSource} from '../src/settings/urlPatternSuggestions.mjs'

const backgroundSource = fs.readFileSync(
    path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/background/background.js'),
    'utf8',
)

// Pull the background copy of the function out between its BEGIN/END markers.
const backgroundCopy = (() => {
    const match = backgroundSource.match(/\/\/ BEGIN patternToRegExpSource([\s\S]*?)\/\/ END patternToRegExpSource/)
    assert.ok(match, 'markers missing in background.js')
    return new Function(`${match[1]}; return patternToRegExpSource;`)()
})()

const matches = (pattern, url) => new RegExp(patternToRegExpSource(pattern)).test(url)

test('a pattern without ! stays a regular expression', () => {
    assert.equal(patternToRegExpSource('^https://a\\.com/'), '^https://a\\.com/')
    assert.equal(patternToRegExpSource('@x'), '@x')
})

test('host glob matches subdomains, any path, port, query and fragment', () => {
    for (const url of [
        'https://www.amazon.co.uk',
        'https://www.amazon.co.uk/',
        'http://a.b.amazon.co.uk/x/y?z=1#h',
        'https://smile.amazon.co.uk:8443/p',
    ]) {
        assert.ok(matches('!*.amazon.co.uk', url), url)
    }
})

for (const [pattern, url] of [
    ['!*.amazon.co.uk', 'https://amazon.co.uk/'],
    ['!*.amazon.co.uk', 'https://amazon.co.uk.evil.com/'],
    ['!*.amazon.co.uk', 'https://evil.com/x.amazon.co.uk'],
    ['!*.amazon.co.uk', 'https://evil.com?.amazon.co.uk/'],
    ['!*.amazon.co.uk', 'https://evil.com#.amazon.co.uk'],
    ['!*.amazon.co.uk', 'https://wwwXamazon.co.uk/'],
    ['!github.com', 'https://gist.github.com/'],
    ['!github.com', 'ftp://github.com/'],
]) {
    test(`host glob ${pattern} does not match ${url}`, () => {
        assert.equal(matches(pattern, url), false)
    })
}

test('exact host glob matches that host only', () => {
    assert.ok(matches('!github.com', 'https://github.com/ASU/x?y=1'))
    assert.ok(matches('!github.com', 'http://github.com'))
})

test('? matches one host character', () => {
    assert.ok(matches('!a?.example.com', 'https://ab.example.com/'))
    assert.equal(matches('!a?.example.com', 'https://abc.example.com/'), false)
})

test('a glob containing :// matches the whole URL', () => {
    assert.ok(matches('!https://github.com/ASU/*', 'https://github.com/ASU/repo/pull/1?x=1'))
    assert.equal(matches('!https://github.com/ASU/*', 'https://github.com/other/repo'), false)
    assert.equal(matches('!https://github.com/ASU/*', 'https://evil.com/?u=https://github.com/ASU/x'), false)
})

test('regex metacharacters in a glob are literal', () => {
    assert.equal(matches('!a.b.com', 'https://aXb.com/'), false)
    assert.ok(matches('!a.b.com', 'https://a.b.com/'))
    assert.equal(matches('!(a|b).com', 'https://a.com/'), false)
})

test('getPatternError accepts globs and still rejects bad regexes', () => {
    assert.equal(getPatternError('!*.amazon.co.uk'), '')
    assert.equal(getPatternError('!https://x.com/*'), '')
    assert.notEqual(getPatternError('('), '')
    assert.notEqual(getPatternError(''), '')
})

for (const [pattern, url] of [
    ['!*://github.com/*', 'https://evil.com/?r=https://github.com/x'],
    ['!https://*.github.com/*', 'https://evil.com/.github.com/'],
    ['!https://*.github.com/*', 'https://evil.com?.github.com/'],
    ['!https://*.github.com/*', 'https://evil.com#.github.com/'],
    ['!github.*', 'https://github.com@evil.com/'],
    ['!a?b.com', 'https://a@b.com/'],
    ['!evil*', 'https://evil@bank.example/'],
]) {
    test(`glob ${pattern} does not match attacker URL ${url}`, () => {
        assert.equal(matches(pattern, url), false)
    })
}

for (const [pattern, url] of [
    ['!*://github.com/*', 'http://github.com/x'],
    ['!*://github.com/*', 'https://user@github.com/x'],
    ['!https://*.github.com/*', 'https://gist.github.com/a?b=c#d'],
    ['!GitHub.com', 'https://github.com/'],
    ['!HTTPS://github.com/*', 'https://github.com/x'],
    ['!github.com', 'https://github.com./'],
    ['!https://github.com', 'https://github.com/'],
    ['!bank.example', 'https://evil@bank.example/'],
]) {
    test(`glob ${pattern} matches ${url}`, () => {
        assert.ok(matches(pattern, url))
    })
}

test('the path part of a URL glob stays case-sensitive', () => {
    assert.ok(matches('!https://github.com/ASU/*', 'https://github.com/ASU/x'))
    assert.equal(matches('!https://github.com/ASU/*', 'https://github.com/asu/x'), false)
})

test('an empty glob is rejected', () => {
    for (const pattern of ['!', '!  ']) {
        assert.throws(() => patternToRegExpSource(pattern), SyntaxError)
        assert.throws(() => backgroundCopy(pattern), SyntaxError)
        assert.notEqual(getPatternError(pattern), '')
    }
})

test('repeated wildcards collapse to one', () => {
    assert.equal(patternToRegExpSource('!a**b.com'), patternToRegExpSource('!a*b.com'))
})

test('background copy produces the same regex source as the settings copy', () => {
    for (const pattern of [
        '^https://a\\.com/', '!*.amazon.co.uk', '!github.com', '!a?.b.com',
        '!https://github.com/ASU/*', '!a.b+c(d)[e]{f}$^|\\g.com',
        '!*://github.com/*', '!https://*.github.com/*', '!GitHub.com', '!HTTPS://x.com/Path/*',
        '!a**b.com', '! *.x.com ', '!https://github.com', '!x.com/a?b=*',
    ]) {
        assert.equal(backgroundCopy(pattern), patternToRegExpSource(pattern), pattern)
    }
})
