/**
 * @name 二宝洛雪音源
 * @description 公开接口取链：Audius 独立音乐人全曲优先，iTunes 30秒试听兜底（试听非全曲）。中文版权流行曲多半只有试听或匹配不上，不乱给错歌。
 * @version 1.0.0
 * @author 二宝
 */

const { EVENT_NAMES, request, on, send } = globalThis.lx

const APP_NAME = 'erbao-lx-source'

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    if (typeof request === 'function') {
      try {
        const ret = request(url, { method: 'GET', headers: { 'User-Agent': 'Mozilla/5.0' } }, (err, resp) => {
          if (err) return reject(err)
          try {
            const body = resp && resp.body !== undefined ? resp.body : resp
            resolve(typeof body === 'string' ? JSON.parse(body) : body)
          } catch (e) { reject(e) }
        })
        if (ret && typeof ret.then === 'function') {
          ret.then(resp => {
            const body = resp && resp.body !== undefined ? resp.body : resp
            resolve(typeof body === 'string' ? JSON.parse(body) : body)
          }).catch(reject)
        }
      } catch (e) { reject(e) }
    } else if (typeof fetch === 'function') {
      fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
        .then(r => r.json()).then(resolve).catch(reject)
    } else {
      reject(new Error('无可用请求通道'))
    }
  })
}

const TRAD2SIMP = { 鄧: '邓', 倫: '伦', 杰: '杰', 劉: '刘', 張: '张', 陳: '陈', 林: '林', 黃: '黄', 楊: '杨', 吳: '吴', 鄭: '郑', 謝: '谢', 蔡: '蔡', 許: '许', 蘇: '苏', 葉: '叶', 呂: '吕', 曾: '曾', 蕭: '萧', 馮: '冯', 盧: '卢', 蔣: '蒋', 沈: '沈', 韓: '韩', 樑: '梁', 梁: '梁', 羅: '罗', 宋: '宋', 孫: '孙', 胡: '胡', 朱: '朱', 高: '高', 何: '何', 郭: '郭', 馬: '马', 徐: '徐', 趙: '赵', 錢: '钱', 孫: '孙', 李: '李', 周: '周', 王: '王', 樂: '乐', 歡: '欢', 愛: '爱', 夢: '梦', 飛: '飞', 風: '风', 雲: '云', 龍: '龙', 鳳: '凤', 慶: '庆', 寶: '宝', 麗: '丽', 華: '华', 國: '国', 遠: '远', 邊: '边', 歲: '岁', 時: '时', 間: '间', 過: '过', 還: '还', 這: '这', 個: '个', 們: '们', 麼: '么', 為: '为', 來: '来', 對: '对', 開: '开', 關: '关', 門: '门', 問: '问', 聽: '听', 說: '说', 話: '话', 語: '语', 誰: '谁', 謝: '谢' }

function norm(s) {
  return String(s || '')
    .split('').map(c => TRAD2SIMP[c] || c).join('')
    .toLowerCase()
    .replace(/[（(【\[][^）)】\]]*[）)】\]]/g, ' ')
    .replace(/\b(feat|ft|featuring)\b.*$/i, ' ')
    .replace(/[\s\-_·・,，.。'’"“”!！?？:：;；/\\|&+~～]/g, '')
}

function similarity(a, b) {
  a = norm(a); b = norm(b)
  if (!a || !b) return 0
  if (a === b) return 1
  if (Math.min(a.length, b.length) >= 2 && (a.includes(b) || b.includes(a))) return 0.9
  // 编辑距离比，避免字符集相似把翻唱/Remix 误判为原唱
  const m = a.length, n = b.length
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)])
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
  }
  return 1 - dp[m][n] / Math.max(m, n)
}

async function tryAudius(name, singer) {
  const q = encodeURIComponent(`${name} ${singer}`.trim())
  const data = await httpGetJson(`https://api.audius.co/v1/tracks/search?query=${q}&app_name=${APP_NAME}`)
  const list = (data && data.data) || []
  let best = null
  for (const t of list) {
    const titleScore = similarity(name, t.title)
    const artistScore = similarity(singer, t.user && t.user.name)
    const score = titleScore * 0.7 + artistScore * 0.3
    if (titleScore >= 0.8 && artistScore >= 0.5 && (!best || score > best.score)) {
      best = { track: t, score }
    }
  }
  if (!best) return null
  return `https://api.audius.co/v1/tracks/${best.track.id}/stream?app_name=${APP_NAME}`
}

async function tryItunes(name, singer) {
  const q = encodeURIComponent(`${name} ${singer}`.trim())
  const data = await httpGetJson(`https://itunes.apple.com/search?term=${q}&media=music&entity=song&limit=10&country=TW`)
  const list = (data && data.results) || []
  let best = null
  for (const t of list) {
    if (!t.previewUrl) continue
    const titleScore = similarity(name, t.trackName)
    const artistScore = similarity(singer, t.artistName)
    const score = titleScore * 0.7 + artistScore * 0.3
    if (titleScore >= 0.8 && artistScore >= 0.4 && (!best || score > best.score)) {
      best = { track: t, score }
    }
  }
  if (!best) return null
  return best.track.previewUrl
}

on(EVENT_NAMES.request, async ({ source, action, info }) => {
  if (action !== 'musicUrl') throw new Error(`不支持的操作: ${action}`)
  const musicInfo = (info && info.musicInfo) || {}
  const name = musicInfo.name || ''
  const singer = musicInfo.singer || ''
  if (!name) throw new Error('缺少歌名，无法匹配')

  let url = null
  try { url = await tryAudius(name, singer) } catch (e) { /* Audius 不通则走试听兜底 */ }
  if (url) return url

  try { url = await tryItunes(name, singer) } catch (e) { /* 忽略，走统一报错 */ }
  if (url) return url

  throw new Error(`公开接口未匹配到《${name}》- ${singer}（Audius 无全曲、iTunes 无试听），不乱给错歌`)
})

const sources = {}
for (const key of ['wy', 'tx', 'kw', 'kg', 'mg']) {
  sources[key] = {
    name: key,
    type: 'music',
    actions: ['musicUrl'],
    qualitys: ['128k'],
  }
}

send(EVENT_NAMES.inited, {
  status: true,
  openDevTools: false,
  sources,
})
