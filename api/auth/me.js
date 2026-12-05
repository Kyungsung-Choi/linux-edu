import { getUser, PROVIDERS, setCookies, sessionCookie } from '../_lib.js';
import { myNick, isAdmin } from '../_nicks.js';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store'); const u = getUser(req);
  if (u) setCookies(res, [sessionCookie({ uid: u.uid, name: u.name, provider: u.provider })]); // 쓸 때마다 기간을 다시 늘려 로그아웃 전에는 풀리지 않게
  let nick = null; if (u) { try { nick = await myNick(u.uid); } catch { /* 닉네임을 못 읽어도 로그인 상태는 보여준다 */ } }
  res.status(200).json({ user: u ? { provider: u.provider, nick, admin: isAdmin(u.uid) } : null, providers: Object.entries(PROVIDERS).filter(([, p]) => p.id() && p.secret()).map(([k, p]) => ({ key: k, label: p.label })) });
}
