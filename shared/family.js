// 家系図の構成（人物の位置・続柄）。実名などの個人情報は入れない。
export const COL = 72, ROW = 140, MX = 40, TOP = 44, R = 26, LAB = 98, BW = COL - 2;

const N = (k, rel, long, mark, c, r, self = false) => ({ k, rel, long, mark, c, r, self });

export const TREE = {
  g: {
    label: '新郎家', color: '#111111',
    nodes: [
      N('gGPa', '祖父', '新郎の父方の祖父', '祖父', 1.5, 0), N('gGPb', '祖母', '新郎の父方の祖母', '祖母', 2.5, 0),
      N('gGMa', '祖父', '新郎の母方の祖父', '祖父', 4.875, 0), N('gGMb', '祖母', '新郎の母方の祖母', '祖母', 5.875, 0),
      N('gM', '母', '新郎のお母さん', '母', 0.5, 1), N('gF', '父', '新郎のお父さん', '父', 1.5, 1), N('gU', '父の姉', '新郎の父の姉', '叔', 2.5, 1),
      N('gA1', '叔母', '新郎の母の下の姉', '叔', 4.25, 1), N('gA2', '叔母', '新郎の母の上の姉', '叔', 9.25, 1),
      N('gB', '新郎', '新郎', '新郎', 1, 2, true),
      N('gC1', 'いとこ', '新郎の母方のいとこ（母の下の姉の子、姉の弟）', '従', 3, 2), N('gC1h', '奥さん', 'いとこの奥さん', '妻', 4, 2), N('gC2', 'いとこ', '新郎の母方のいとこ（母の下の姉の子、弟の姉）', '従', 5.5, 2), N('gC2h', '旦那さん', 'いとこの旦那さん', '夫', 6.5, 2),
      N('gC3', 'いとこ(長男)', '新郎の母方のいとこ（母の上の姉の長男、長女の兄）', '従', 10.5, 2), N('gC3h', '奥さん', 'いとこ（長男）の奥さん', '妻', 11.5, 2), N('gC4', 'いとこ(長女)', '新郎の母方のいとこ（母の上の姉の長女、長男の妹）', '従', 8, 2), N('gC4h', '旦那さん', 'いとこ（長女）の旦那さん', '夫', 9, 2),
      N('gK1', '子', 'いとこ（母の下の姉の子）の子', '子', 5.5, 3), N('gK2', '子', 'いとこ（母の下の姉の子）の子', '子', 6.5, 3),
      N('gK3', '子', 'いとこ（母の下の姉の子）の子', '子', 3.5, 3), N('gK4', '子', 'いとこ（母の上の姉の長女）の子', '子', 8.5, 3),
      N('gK5', '子', 'いとこ（母の上の姉の長男）の子', '子', 10.5, 3), N('gK6', '子', 'いとこ（母の上の姉の長男）の子', '子', 11.5, 3)
    ],
    units: [
      { p: ['gGPa', 'gGPb'], k: ['gF', 'gU'], couple: true, bar: 98 }, { p: ['gGMa', 'gGMb'], k: ['gM', 'gA1', 'gA2'], couple: true, bar: 82 },
      { p: ['gM', 'gF'], k: ['gB'], couple: true }, { p: ['gA1'], k: ['gC1', 'gC2'] }, { p: ['gA2'], k: ['gC4', 'gC3'] },
      { p: ['gC2', 'gC2h'], k: ['gK1', 'gK2'], couple: true }, { p: ['gC1', 'gC1h'], k: ['gK3'], couple: true },
      { p: ['gC3', 'gC3h'], k: ['gK5', 'gK6'], couple: true }, { p: ['gC4', 'gC4h'], k: ['gK4'], couple: true }
    ]
  },
  b: {
    label: '新婦家', color: '#111111',
    nodes: [
      N('bGMa', '祖父', '新婦の母方の祖父', '祖父', 0.5, 0), N('bGMb', '祖母', '新婦の母方の祖母', '祖母', 1.5, 0),
      N('bGPa', '祖父', '新婦の父方の祖父', '祖父', 3.25, 0), N('bGPb', '祖母', '新婦の父方の祖母', '祖母', 4.25, 0),
      N('bU2', '母の弟', '新婦の母方の叔父（母の弟）', '叔', 0.5, 1), N('bM', '母', '新婦のお母さん', '母', 1.5, 1), N('bF', '父', '新婦のお父さん', '父', 2.5, 1), N('bU', '叔父', '新婦の父方の叔父', '叔', 5.25, 1),
      N('bS', '姉', '新婦の姉', '姉', 2.5, 2), N('bB', '新婦', '新婦', '新婦', 1.5, 2, true),
      N('bC1', 'いとこ', '新婦の父方のいとこ', '従', 4, 2), N('bC1h', '奥さん', 'いとこの奥さん', '妻', 5, 2),
      N('bC2', 'いとこ', '新婦の父方のいとこ', '従', 6.5, 2), N('bC2h', '旦那さん', 'いとこの旦那さん', '夫', 7.5, 2),
      N('bK1', '子', 'いとこの子', '子', 4, 3), N('bK2', '子', 'いとこの子', '子', 5, 3),
      N('bK3', '子', 'いとこの子', '子', 7, 3)
    ],
    units: [
      { p: ['bGMa', 'bGMb'], k: ['bU2', 'bM'], couple: true }, { p: ['bGPa', 'bGPb'], k: ['bF', 'bU'], couple: true },
      { p: ['bM', 'bF'], k: ['bB', 'bS'], couple: true }, { p: ['bU'], k: ['bC1', 'bC2'] }, { p: ['bC1', 'bC1h'], k: ['bK1', 'bK2'], couple: true },
      { p: ['bC2', 'bC2h'], k: ['bK3'], couple: true }
    ]
  }
};

export const NODE_BY = {};
for (const side of ['g', 'b']) for (const n of TREE[side].nodes) NODE_BY[n.k] = { ...n, side };

export const STORY = [
  { id: 's1', when: '20〇〇.〇〇', title: '出会い', note: '［出会ったきっかけ・第一印象］' },
  { id: 's2', when: '20〇〇.〇〇', title: 'おつきあい開始', note: '［はじめてのデート・思い出］' },
  { id: 's3', when: '20〇〇.〇〇', title: 'プロポーズ', note: '［場所・ことば］' },
  { id: 's4', when: 'Today', title: '今日', note: '［これからのこと・ご家族へのひとこと］' }
];

// 旅の思い出：6つの欄（story の保存場所に、t1〜t6 として入れる。title＝行き先、when＝時期、note＝ひとこと）
export const TRIPS = [1, 2, 3, 4, 5, 6].map((i) => ({ id: `t${i}`, when: '20〇〇.〇〇', title: '［行き先］', note: '［思い出・エピソード］' }));

// 保存できる場所と項目（サーバーの検証にも使う）
export const SCOPES = ['site', 'people', 'story'];
export const IDS = {
  people: Object.keys(NODE_BY),
  story: [...STORY, ...TRIPS].map((s) => s.id),
  site: ['main']
};
export const FIELDS = {
  site: ['groom', 'bride', 'date', 'place', 'message', 'heroPhoto', 'heroZoom', 'heroX', 'heroY',
    // 自己紹介の年表：新郎 hl、新婦 jl（行の一覧を JSON 文字列で持つ。追加・並べ替え・ひとこと対応）
    'hl', 'jl',
    // 旧形式（6行固定）：新郎 h0w/h0t〜h5w/h5t、新婦 j0w/j0t〜j5w/j5t。hl・jl が無いときだけ読む
    ...['h', 'j'].flatMap((p) => [0, 1, 2, 3, 4, 5].flatMap((i) => [`${p}${i}w`, `${p}${i}t`]))],
  people: ['name', 'live', 'job', 'likes', 'msg', 'photo', 'pz', 'px', 'py', 'birth', 'late'],
  story: ['title', 'note', 'when', 'photo']
};
// 年表の行：{ w: 時期, t: できごと, c: ひとこと }。最大30行
export const HIST_FIELDS = ['hl', 'jl'];
export const HIST_MAX = 30;
export const HIST_LIM = { w: 30, t: 500, c: 100 };
// 文字列を行の配列にする。形式が正しくなければ null（サーバーの検証にも使う）
export const parseHist = (s) => {
  if (typeof s !== 'string' || s.length > 20000) return null;
  let a;
  try { a = JSON.parse(s); } catch (e) { return null; }
  if (!Array.isArray(a) || a.length > HIST_MAX) return null;
  for (const r of a) {
    if (!r || typeof r !== 'object' || Array.isArray(r)) return null;
    for (const k of Object.keys(r)) {
      if (!Object.hasOwn(HIST_LIM, k) || typeof r[k] !== 'string' || r[k].length > HIST_LIM[k]) return null;
    }
  }
  return a.map((r) => ({ w: r.w || '', t: r.t || '', c: r.c || '' }));
};
export const PHOTO_FIELDS = ['photo', 'heroPhoto'];
// 数値の項目（文字列で保存。小数は1桁まで）と、許す範囲。空は「初期値に戻す」の意味
export const NUM_FIELDS = { heroZoom: [30, 300], heroX: [0, 100], heroY: [0, 100], pz: [100, 300], px: [0, 100], py: [0, 100] };
