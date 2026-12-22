import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isTrustedUrl, openExternalUrl } from '../src/utils/openExternalUrl';
test('external links enforce secure protocol and domain boundaries', () => {
  assert.equal(isTrustedUrl('https://www.myhome.go.kr/notice'), true);
  assert.equal(isTrustedUrl('https://myhome.go.kr.attacker.example/'), false);
  assert.equal(isTrustedUrl('http://myhome.go.kr/'), false);
  assert.equal(isTrustedUrl('https://myhome.go.kr@attacker.example/'), false);
});
test('unknown domains need confirmation, dangerous schemes are rejected', () => {
  let opened = 0; let buttons: {onPress?: () => void}[] | undefined;
  const opener = async () => { opened++; };
  const alert = (_title: string, _message?: string, b?: {onPress?: () => void}[]) => { buttons = b; };
  openExternalUrl('javascript:alert(1)', opener, alert); assert.equal(opened, 0);
  openExternalUrl('https://example.com/', opener, alert); assert.equal(opened, 0);
  buttons?.[1].onPress?.(); assert.equal(opened, 1);
});
