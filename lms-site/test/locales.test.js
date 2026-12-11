import assert from 'node:assert/strict'
import test from 'node:test'
import { getSavedLanguage, languageOptions, LANGUAGE_STORAGE_KEY, translate, translations } from '../src/locales.js'

test('locale resources contain the same keys for every supported language', () => {
  const expectedKeys = Object.keys(translations.en).sort()
  assert.deepEqual(languageOptions.map(({ code }) => code), ['en', 'hi', 'kn'])

  for (const language of languageOptions) {
    assert.deepEqual(Object.keys(translations[language.code]).sort(), expectedKeys)
  }
})

test('saved locale is restored and unsupported or unavailable values fall back to English', () => {
  assert.equal(getSavedLanguage({ getItem: () => 'kn' }), 'kn')
  assert.equal(getSavedLanguage({ getItem: () => 'fr' }), 'en')
  assert.equal(getSavedLanguage({ getItem: () => null }), 'en')
  assert.equal(getSavedLanguage({ getItem: () => { throw new Error('storage unavailable') } }), 'en')
  assert.equal(LANGUAGE_STORAGE_KEY, 'aster-learning-language')
})

test('translations interpolate data while leaving English fallback explicit', () => {
  assert.equal(translate('en', 'profileCount', { shown: 2, total: 8 }), '2 of 8 profiles')
  assert.equal(translate('hi', 'registerInterestFor', { course: 'Design' }).includes('Design'), true)
  assert.equal(translate('kn', 'missingKey'), 'missingKey')
})
