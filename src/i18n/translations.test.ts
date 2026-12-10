import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getTranslation,
  isSupportedLanguage,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
} from './translations';

test('all 6 supported languages exist and include English, Hindi, and Dutch', () => {
  const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
  assert.ok(codes.includes('en'));
  assert.ok(codes.includes('hi'));
  assert.ok(codes.includes('nl'));
  assert.equal(codes.length, 6);
});

test('every language dictionary has 100% key parity with English and non-empty strings', () => {
  const enKeys = Object.keys(TRANSLATIONS.en).sort();
  for (const lang of SUPPORTED_LANGUAGES) {
    const dict = TRANSLATIONS[lang.code];
    assert.ok(dict, `Missing translation dictionary for ${lang.code}`);
    const keys = Object.keys(dict).sort();
    assert.deepEqual(keys, enKeys, `Key mismatch for language ${lang.code}`);
    for (const key of keys) {
      const val = dict[key as keyof typeof dict];
      assert.equal(typeof val, 'string', `Expected string for ${lang.code}.${key}`);
      assert.ok(val.trim().length > 0, `Empty translation string for ${lang.code}.${key}`);
    }
  }
});

test('Hindi and Dutch translations are distinct from English on key headlines', () => {
  assert.notEqual(getTranslation('hi').heroLine1Word1, getTranslation('en').heroLine1Word1);
  assert.notEqual(getTranslation('nl').heroLine1Word1, getTranslation('en').heroLine1Word1);
  assert.equal(isSupportedLanguage('hi'), true);
  assert.equal(isSupportedLanguage('nl'), true);
  assert.equal(isSupportedLanguage('unknown'), false);
});
