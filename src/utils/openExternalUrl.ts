const trustedHosts = ['myhome.go.kr', 'applyhome.co.kr', 'data.go.kr', 'lh.or.kr', 'i-sh.co.kr'];
export function isTrustedUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && trustedHosts.some(host => url.hostname === host || url.hostname.endsWith(`.${host}`));
  } catch { return false; }
}
export function openExternalUrl(value: string, open: (url: string) => Promise<unknown>, alert: (title: string, message?: string, buttons?: {text: string; onPress?: () => void; style?: 'cancel' | 'default'}[]) => void): void {
  let url: URL;
  try { url = new URL(value); } catch { alert('유효하지 않은 링크입니다.'); return; }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) { alert('지원하지 않는 링크입니다.'); return; }
  const launch = () => { void open(value).catch(() => alert('링크를 열 수 없습니다.')); };
  if (isTrustedUrl(value)) launch();
  else alert('외부 사이트 열기', `${url.hostname} 사이트로 이동합니다. 주소를 확인해 주세요.`, [{text:'취소',style:'cancel'}, {text:'열기',onPress:launch}]);
}
