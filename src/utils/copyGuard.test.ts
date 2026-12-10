import assert from 'node:assert/strict';
import test from 'node:test';
import { isCopyAllowedNode, isEditableControl, resolveElementLike } from './copyGuard';

test('isEditableControl permits INPUT, TEXTAREA, and contenteditable but blocks page chrome', () => {
  assert.equal(isEditableControl({ tagName: 'INPUT' }), true);
  assert.equal(isEditableControl({ tagName: 'textarea' }), true);
  assert.equal(isEditableControl({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(
    isEditableControl({
      tagName: 'DIV',
      closest: () => null,
    }),
    false
  );
  assert.equal(isEditableControl(null), false);
});

test('isCopyAllowedNode permits .allow-select user output containers and blocks generic site text', () => {
  const insideOutput = {
    tagName: 'SPAN',
    closest: (sel: string) => (sel.includes('.allow-select') ? {} : null),
  };
  const landingHeading = {
    tagName: 'H1',
    closest: () => null,
  };
  const textNodeInsideOutput = {
    nodeType: 3,
    parentElement: insideOutput,
  };

  assert.equal(isCopyAllowedNode(insideOutput), true);
  assert.equal(isCopyAllowedNode(textNodeInsideOutput), true);
  assert.equal(isCopyAllowedNode(landingHeading), false);
  assert.equal(resolveElementLike(textNodeInsideOutput), insideOutput);
});
