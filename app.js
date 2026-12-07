// ====================================================================
// 🌿 長輩股友小祕書 v1.5 — 靜態網頁前端主程式 (app.js)
// 部署 GAS 網頁應用程式後，將「網頁應用程式網址（結尾為 /exec）」貼在下方引號內：
// ====================================================================
const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbyEdU5WQlIS6LT6bINkPYs3m4dtcbzOvzJijO9hyRjsNzFqXqNOTfNr6QI5BWJTNNI-6w/exec';

// 分頁中繼設定（保持簡短 4 字，避免窄螢幕標題折行）
const TAB_META = {
  morning: { emoji: '☀️', title: '生活早報', color: '#1565C0' },
  live:    { emoji: '📈', title: '即時大盤', color: '#C62828' },
  grocery: { emoji: '🥬', title: '買菜特價', color: '#558B2F' },
  brief:   { emoji: '📑', title: '股市晨報', color: '#1E2A44' },
  radar:   { emoji: '🩸', title: '斷頭雷達', color: '#B71C1C' }
};

const STATE = {
  activeTab: 'morning',
  cache: {},       // 已載入過的分頁資料（按需載入，切回秒開）
  loading: false,
  fontXL: false
};

// ====================================================================
// 1. 內建擬真示範資料（當 GAS_API_URL 為空時自動啟用，供本機預覽驗收）
// ====================================================================
function getMockPayload(tab) {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const dows = ['日', '一', '二', '三', '四', '五', '六'];
  const updatedAt = `${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const dateLabel = `${now.getMonth() + 1}/${now.getDate()}（週${dows[now.getDay()]}）`;

  const MOCK = {
    morning: {
      greet: '早安～願您今天身體健康、平安喜樂、荷包滿滿 🌞',
      weather: {
        ok: true,
        city: '台北・新北',
        emoji: '⛅',
        desc: '多雲時晴',
        temp: 19,
        feels: 17,
        maxT: 22,
        minT: 15,
        pop: 20,
        hum: 72,
        windLv: 3,
        uv: 5,
        uvLabel: '中量級',
        diffMax: -2,
        diffMin: -3,
        aqi: { ok: true, aqi: 46, status: '良好', src: '環境部' },
        tmr: { emoji: '🌦️', desc: '短暫陣雨', minT: 14, maxT: 19, pop: 60 },
        warmth: [
          '🧣 早晚偏涼，採「洋蔥式」穿法，隨身帶一件防風外套。',
          '🧦 清晨出門散步記得把脖子與腳踝保暖做好。'
        ],
        goOutTips: [
          '今天比昨天轉涼 2～3 度，早起買菜記得加件薄背心或外套',
          '空氣品質良好，上午適合到公園散步曬太陽 15 分鐘',
          '明天降雨機率升高到 60%，今天可趁好天氣晾曬衣物'
        ],
        healthAlerts: [
          { text: '🩺 早晚溫差達 7 度，起床先在床邊坐 30 秒再站起來，血壓比較穩。', tone: 'normal' },
          { text: '✅ 今天空氣良好、降雨機率低，適合散步運動，記得先暖身 🚶', tone: 'good' }
        ],
        src: 'Open-Meteo、環境部'
      },
      vegSummary: {
        ok: true,
        date: '115.12.05',
        cheap: [
          { name: '高麗菜', jin: 16.8, pct: -22 },
          { name: '白蘿蔔', jin: 13.5, pct: -18 },
          { name: '大白菜', jin: 15.2, pct: -14 }
        ],
        pricey: [
          { name: '番茄', jin: 48.0, pct: 24 },
          { name: '青蔥', jin: 62.5, pct: 19 }
        ],
        note: ''
      },
      farm: {
        eggs: { date: '12/05', egg: 40.5, eggPrev: 40.5, eggWeek: 42.5, trans: 43.5, transPrev: 43.5, transWeek: 45.5, chk: 35.5, chkPrev: 35.5, chkWeek: 35.0 },
        pork: { date: '12/05', price: 95.8, jinPrice: 57.5, heads: 17420, prev: 96.4 }
      },
      marketLite: {
        judge: '費半與台積電 ADR 小幅收紅、台指期夜盤穩守平盤之上，今天開盤傾向「偏多震盪」，開高不急著追價，慢慢看就好。',
        judgeByAI: true,
        lean: { text: '偏多開高', tone: 'up-soft' },
        items: [
          { name: '道瓊工業', date: '12/05', price: 44765.71, chg: 128.4, pct: 0.29, digits: 2 },
          { name: '費城半導體', date: '12/05', price: 5128.45, chg: 58.12, pct: 1.15, digits: 2 },
          { name: '台積電 ADR', date: '12/05', price: 201.80, chg: 2.35, pct: 1.18, digits: 2 },
          { name: '台指期夜盤', date: '12/05 夜盤', price: 23315, chg: 95, pct: 0.41, digits: 0 }
        ]
      },
      watchlist: [
        { code: '2330', name: '台積電', date: '12/05', price: 1075, chg: 15, pct: 1.42, bias: 2.8, exDiv: '12/12 除息', abnormal: false },
        { code: '2317', name: '鴻海', date: '12/05', price: 198.5, chg: -2.5, pct: -1.24, bias: -3.1, exDiv: '', abnormal: false },
        { code: '0050', name: '元大台灣50', date: '12/05', price: 194.2, chg: 1.85, pct: 0.96, bias: 1.9, exDiv: '', abnormal: false },
        { code: '00878', name: '國泰永續高股息', date: '12/05', price: 22.35, chg: 0.08, pct: 0.36, bias: 0.4, exDiv: '', abnormal: false },
        { code: '00919', name: '群益台灣精選高息', date: '12/05', price: 23.62, chg: 0.14, pct: 0.60, bias: 1.1, exDiv: '12/18 除息', abnormal: false }
      ],
      headlines: [
        { cat: '財經', emoji: '💹', title: '美非農數據溫和、費半收漲逾 1%，法人看年底作帳行情穩健', source: '經濟日報', link: 'https://news.google.com' },
        { cat: '民生', emoji: '🛒', title: '冬季高麗菜、白蘿蔔盛產價甜！批發價較上週回落近兩成', source: '中央社', link: 'https://news.google.com' },
        { cat: '防詐', emoji: '🛡️', title: '假冒財經名人「免費送飆股書」拉進 LINE 群？警政署提醒攏係假', source: '165全民防騙網', link: 'https://165.npa.gov.tw' }
      ],
      care: {
        healthTip: '🛏️ 起床先在床邊坐一下再站起來，喝杯溫開水，血壓比較穩。',
        scamTip: '🛡️ 沒有「穩賺不賠」！保證獲利、帶你賺錢的「老師」一定是詐騙，可撥 165 查證。',
        dailyTask: '今天走路 15 分鐘，邊走邊看看公園綠樹放鬆眼睛 🌳',
        solarTerm: { name: '大雪', tip: '寒意漸增，早晚注意頭頸與腳部保暖，洗澡水溫適中。', today: false }
      }
    },

    live: {
      marketStatus: '盤中即時示範｜點右上角「重新整理」更新',
      taiex: { price: 23348.62, prev: 23220.15, chg: 128.47, pct: 0.55, open: 23285, high: 23392, low: 23240, time: '10:42:15', fallback: false },
      otc: { price: 258.46, prev: 259.12, chg: -0.66, pct: -0.25, time: '10:42:15' },
      tx: { name: '臺指期126（日盤）', price: 23362, chg: 142, pct: 0.61, spread: 13.38, src: '期交所即時（日盤）', isNight: false, time: '10:42:18' },
      sgx: { price: 1988.5, chg: 11.2, pct: 0.57, theory: 23365, dayClose: 23220, theoryDiff: 145, theoryPct: 0.62, ratio: 11.750, ratioAt: '12/05 13:50' },
      watchlist: [
        { code: '2330', name: '台積電', price: 1080, chg: 20, pct: 1.89, time: '10:42:10' },
        { code: '2317', name: '鴻海', price: 197.5, chg: -3.5, pct: -1.74, time: '10:42:10' },
        { code: '2454', name: '聯發科', price: 1325, chg: 15, pct: 1.15, time: '10:42:10' },
        { code: '2308', name: '台達電', price: 388.5, chg: 4.5, pct: 1.17, time: '10:42:10' },
        { code: '0050', name: '元大台灣50', price: 195.15, chg: 2.8, pct: 1.46, time: '10:42:10' },
        { code: '00878', name: '國泰永續高股息', price: 22.38, chg: 0.11, pct: 0.49, time: '10:42:10' }
      ],
      limits: {
        ok: true,
        time: '10:42:05',
        totalCount: 1842,
        judge: '漲停 19 家多於跌停 3 家，市場氣氛偏熱，看好的股票等拉回再看、別追高。',
        upCount: 19,
        upTse: 9,
        upOtc: 10,
        upNames: ['光聖(6442)', '聯鈞(3450)', '華星光(4979)', '亞光(3019)', '立碁(8111)', '高鋒(4510)', 'IKKA-KY(2250)', '新盛力(4931)'],
        downCount: 3,
        downTse: 1,
        downOtc: 2,
        downNames: ['某生技(41XX)', '某光電(35XX)', '某電子(62XX)']
      }
    },

    grocery: {
      veg: {
        ok: true,
        date: '115.12.05',
        cheap: [
          { name: '高麗菜', jin: 16.8, kg: 28.0, pct: -22 },
          { name: '白蘿蔔', jin: 13.5, kg: 22.5, pct: -18 },
          { name: '大白菜', jin: 15.2, kg: 25.3, pct: -14 },
          { name: '青江菜', jin: 19.0, kg: 31.7, pct: -11 }
        ],
        pricey: [
          { name: '番茄', jin: 48.0, kg: 80.0, pct: 24 },
          { name: '青蔥', jin: 62.5, kg: 104.2, pct: 19 },
          { name: '小黃瓜', jin: 39.6, kg: 66.0, pct: 15 },
          { name: '絲瓜', jin: 34.0, kg: 56.7, pct: 9 }
        ],
        all: [
          { name: '高麗菜', jin: 16.8, kg: 28.0, pct: -22 },
          { name: '白蘿蔔', jin: 13.5, kg: 22.5, pct: -18 },
          { name: '大白菜', jin: 15.2, kg: 25.3, pct: -14 },
          { name: '青江菜', jin: 19.0, kg: 31.7, pct: -11 },
          { name: '小白菜', jin: 20.4, kg: 34.0, pct: -6 },
          { name: '地瓜葉', jin: 24.0, kg: 40.0, pct: -2 },
          { name: '洋蔥', jin: 22.8, kg: 38.0, pct: 0 },
          { name: '香蕉', jin: 28.5, kg: 47.5, pct: 3 },
          { name: '花椰菜', jin: 31.2, kg: 52.0, pct: 5 },
          { name: '絲瓜', jin: 34.0, kg: 56.7, pct: 9 },
          { name: '小黃瓜', jin: 39.6, kg: 66.0, pct: 15 },
          { name: '青蔥', jin: 62.5, kg: 104.2, pct: 19 },
          { name: '番茄', jin: 48.0, kg: 80.0, pct: 24 }
        ]
      },
      farm: {
        eggs: { date: '12/05', egg: 40.5, eggPrev: 40.5, eggWeek: 42.5, trans: 43.5, transPrev: 43.5, transWeek: 45.5, chk: 35.5, chkPrev: 35.5, chkWeek: 35.0 },
        pork: { date: '12/05', price: 95.8, jinPrice: 57.5, heads: 17420, prev: 96.4 }
      },
      saleNews: [
        { title: '全聯週末買一送一清單出爐！家庭號鮮乳、衛生紙與當季高麗菜限時特惠', source: '聯合新聞網', link: 'https://news.google.com' },
        { title: '家樂福冬季火鍋季開跑，本土冷藏豬五花、金針菇與火鍋豆腐組合省荷包', source: '自由時報', link: 'https://news.google.com' },
        { title: '北農：冬菜大量上市，高麗菜、白蘿蔔正當令甜脆又實惠', source: '中央社', link: 'https://news.google.com' }
      ],
      meatEggNews: [
        { title: '雞蛋買氣回溫但供應充足，本週產地價維持每台斤 40.5 元平穩', source: '農業新聞', link: 'https://news.google.com' },
        { title: '毛豬拍賣量增至 1.7 萬頭，批發均價每公斤約 95.8 元小幅回落', source: '工商時報', link: 'https://news.google.com' }
      ]
    },

    brief: {
      head: {
        overall: '美股費半與台積電 ADR 雙雙收漲逾 1%，外資現貨連 3 日買超，台股短線維持偏多格局。',
        risk: '成交量集中於大型電子權值股，中小型股輪動快，切忌在早盤開高時追價。',
        byAI: true
      },
      notes: {
        items: [
          '費半與夜盤偏強，今天電子權值股開高機會大，但開高別急著追，等盤中穩住再看。',
          '外資連 3 買、期貨空單略減，大型股相對有撐；自選股可留意除息日程。',
          '融資近一週溫和增加，操作以閒錢分批為主，絕對不借錢買股。'
        ],
        byAI: true
      },
      global: {
        judge: '費半上漲 1.15%、台積電 ADR 上漲 1.18%，對台股半導體與 AI 伺服器族群偏正面。',
        byAI: true,
        tw: [
          { name: '台灣加權指數', date: '12/05｜成交 3,842 億', price: 23220.15, chg: 145.3, pct: 0.63, digits: 2 },
          { name: '台指期夜盤（近月）', date: '較現貨 +95 點', price: 23315, chg: 95, pct: 0.41, digits: 0 }
        ],
        us: [
          { name: '道瓊工業', date: '12/05', price: 44765.71, chg: 128.4, pct: 0.29, digits: 2 },
          { name: 'S&P 500', date: '12/05', price: 6090.27, chg: 15.1, pct: 0.25, digits: 2 },
          { name: '那斯達克', date: '12/05', price: 19859.77, chg: 159.0, pct: 0.81, digits: 2 },
          { name: '費城半導體', date: '12/05', price: 5128.45, chg: 58.12, pct: 1.15, digits: 2 },
          { name: '台積電 ADR', date: '12/05', price: 201.80, chg: 2.35, pct: 1.18, digits: 2 }
        ],
        asia: [
          { name: '日經 225', date: '12/05', price: 39248.60, chg: 185.2, pct: 0.47, digits: 2 },
          { name: '韓國 KOSPI', date: '12/05', price: 2441.85, chg: -14.2, pct: -0.58, digits: 2 },
          { name: '香港恆生', date: '12/05', price: 19865.30, chg: 210.5, pct: 1.07, digits: 2 },
          { name: '上證綜指', date: '12/05', price: 3404.08, chg: 35.2, pct: 1.05, digits: 2 }
        ]
      },
      heat: {
        ok: true,
        date: '12/05',
        upCount: 548,
        downCount: 382,
        limitUp: 16,
        limitDown: 2,
        upInds: [
          { name: '通信網路', pct: 2.35, val: 312, top: [{ name: '光聖', pct: 9.8 }, { name: '智邦', pct: 3.4 }] },
          { name: '半導體', pct: 1.28, val: 1420, top: [{ name: '台積電', pct: 1.4 }, { name: '聯發科', pct: 1.2 }] },
          { name: '電腦週邊', pct: 0.95, val: 685, top: [{ name: '廣達', pct: 1.1 }, { name: '緯穎', pct: 2.3 }] }
        ],
        downInds: [
          { name: '塑膠', pct: -1.42, val: 58, top: [{ name: '台塑', pct: -1.8 }, { name: '南亞', pct: -1.2 }] },
          { name: '鋼鐵', pct: -0.88, val: 44, top: [{ name: '中鋼', pct: -0.9 }, { name: '大成鋼', pct: -1.3 }] },
          { name: '航運', pct: -0.52, val: 215, top: [{ name: '長榮', pct: -0.7 }, { name: '陽明', pct: -0.5 }] }
        ],
        top10: [
          { code: '2330', name: '台積電', price: 1075, pct: 1.42, val: 386.5, share: 10.1 },
          { code: '2317', name: '鴻海', price: 198.5, pct: -1.24, val: 142.3, share: 3.7 },
          { code: '2454', name: '聯發科', price: 1310, pct: 1.16, val: 98.4, share: 2.6 },
          { code: '6442', name: '光聖', price: 592, pct: 9.83, val: 85.2, share: 2.2 },
          { code: '2382', name: '廣達', price: 294.5, pct: 1.03, val: 76.8, share: 2.0 }
        ],
        top10Sum: 1125,
        top10Share: 29.3,
        judge: '資金明顯集中在半導體與光通訊族群，傳產塑化鋼鐵相對偏弱，前十大個股占大盤成交近三成。',
        byAI: true
      },
      chips: {
        ok: true,
        date: '12/05',
        rows: [
          { name: '外資', net: 168.4, prev: 124.2, streakN: 3, streakSign: 1, streakSum: 512.8, monthSum: 438.5 },
          { name: '投信', net: 34.6, prev: 28.1, streakN: 5, streakSign: 1, streakSum: 186.2, monthSum: 152.0 },
          { name: '自營商', net: -22.5, prev: -15.8, streakN: 2, streakSign: -1, streakSum: -38.3, monthSum: -46.1 }
        ],
        total: 180.5,
        fut: { date: '2026/12/05', net: -36420, prev: -38150, diff: 1730 },
        judge: '外資現貨連 3 買、投信連 5 買，且外資台指期淨空單減少 1,730 口，籌碼結構溫和偏多。',
        byAI: true
      },
      topBuys: {
        ok: true,
        date: '12/05',
        foreign: [
          { code: '2330', name: '台積電', lots: 11250, amt: 120.9, pct: 1.42 },
          { code: '2881', name: '富邦金', lots: 18400, amt: 16.8, pct: 0.88 },
          { code: '2308', name: '台達電', lots: 3620, amt: 13.9, pct: 1.05 },
          { code: '2382', name: '廣達', lots: 4150, amt: 12.2, pct: 1.03 },
          { code: '2891', name: '中信金', lots: 26800, amt: 10.4, pct: 0.65 }
        ],
        foreignSum: 174.2,
        trust: [
          { code: '2454', name: '聯發科', lots: 920, amt: 12.1, pct: 1.16 },
          { code: '3017', name: '奇鋐', lots: 1350, amt: 8.6, pct: 2.45 },
          { code: '2383', name: '台光電', lots: 1120, amt: 6.9, pct: 1.85 },
          { code: '2882', name: '國泰金', lots: 8900, amt: 6.1, pct: 0.72 },
          { code: '6669', name: '緯穎', lots: 240, amt: 5.2, pct: 2.31 }
        ],
        trustSum: 38.9
      },
      margin: {
        ok: true,
        date: '12/05',
        startDate: '11/24',
        bal: 3268.5,
        chg: 12.4,
        mgOff: -0.8,
        idxOff: -1.9,
        series: [
          { date: '11/24', bal: 3245.0, chg: -8.2 },
          { date: '11/25', bal: 3238.4, chg: -6.6 },
          { date: '11/26', bal: 3251.2, chg: 12.8 },
          { date: '11/27', bal: 3260.8, chg: 9.6 },
          { date: '11/28', bal: 3249.5, chg: -11.3 },
          { date: '12/01', bal: 3255.1, chg: 5.6 },
          { date: '12/02', bal: 3264.0, chg: 8.9 },
          { date: '12/03', bal: 3272.3, chg: 8.3 },
          { date: '12/04', bal: 3256.1, chg: -16.2 },
          { date: '12/05', bal: 3268.5, chg: 12.4 }
        ],
        judge: '融資單日小增 12.4 億，整體餘額持平未過熱，散戶槓桿尚在可控範圍。',
        byAI: true
      },
      leaders: {
        ok: true,
        total: 19,
        deepCount: 5,
        strongest: [
          { ind: '光通／CPO', name: '光聖', code: '6442', price: 592, hi52: 605, off: -2.1 },
          { ind: '晶圓代工', name: '台積電', code: '2330', price: 1075, hi52: 1100, off: -2.3 },
          { ind: '金融', name: '富邦金', code: '2881', price: 91.5, hi52: 94.8, off: -3.5 }
        ],
        weakest: [
          { ind: 'DRAM', name: '南亞科', code: '2408', price: 33.8, hi52: 78.2, off: -56.8 },
          { ind: '矽晶圓', name: '環球晶', code: '6488', price: 386, hi52: 618, off: -37.5 },
          { ind: '晶圓代工', name: '聯電', code: '2303', price: 43.6, hi52: 58.0, off: -24.8 }
        ],
        judge: '強弱分明：台積電、光通訊與金融接近一年高點，成熟製程與記憶體仍在低檔整理。',
        byAI: true
      },
      rates: {
        ok: true,
        yields: [
          { name: '美債 2 年期', date: '12/05', val: 4.11, bp: -4 },
          { name: '美債 10 年期', date: '12/05', val: 4.16, bp: -3 },
          { name: '美債 30 年期', date: '12/05', val: 4.34, bp: -2 }
        ],
        spread10_2: 5,
        fed: { lo: 4.50, hi: 4.75 },
        cpi: { month: 11, yoy: 2.6, prevYoy: 2.4, mom: 0.2 },
        core: { month: 11, yoy: 3.3, prevYoy: 3.3, mom: 0.3 },
        jobs: { month: 11, chg: 227, prev: 36 },
        un: { month: 11, v: 4.2, prev: 4.1 },
        macroNote: '下週三公布美國最新 CPI 通膨數據，留意公布前後美股震盪。',
        judge: '美債 10 年期殖利率微幅回落至 4.16%，減輕科技股評價壓力。',
        byAI: true
      },
      fx: {
        usdTwd: { name: '美元 / 新台幣', date: '12/05', price: 32.385, chg: -0.065, pct: -0.20, digits: 3 },
        monthDiffJiao: 1.8,
        commodities: [
          { name: 'WTI 原油（美元）', date: '12/05', price: 67.42, chg: -0.85, pct: -1.25, digits: 2 },
          { name: '布蘭特原油（美元）', date: '12/05', price: 71.28, chg: -0.76, pct: -1.05, digits: 2 },
          { name: '黃金（美元/盎司）', date: '12/05', price: 2654.30, chg: 12.40, pct: 0.47, digits: 2 },
          { name: '美元指數', date: '12/05', price: 105.92, chg: -0.18, pct: -0.17, digits: 2 }
        ],
        judge: '新台幣小幅轉升、原油維持低檔，通膨與外資匯出壓力暫時緩和。',
        byAI: true
      },
      tech: {
        ai: true,
        items: [
          { title: '北美雲端大廠維持明年 AI 伺服器高資本支出', fact: '雲端巨頭重申資料中心建置進度不變，次世代 AI 機櫃拉貨動能延續至明年上半年。', bull: '有利台積電、鴻海、廣達、奇鋐等 AI 供應鏈', bear: '', src: 'Reuters', link: 'https://news.google.com' },
          { title: '美國 11 月非農就業溫和回升，降息預期升溫', fact: '就業人數新增符合市場預期、失業率微升至 4.2%，市場預期聯準會本月維持小幅降息步調。', bull: '美債殖利率回落，有利大型科技權值股與高股息股', bear: '', src: 'Bloomberg', link: 'https://news.google.com' },
          { title: '傳統車用與工控晶片庫存調整延續至首季', fact: '歐美車用半導體大廠指出客戶拉貨仍偏保守，成熟製程稼動率回升速度較慢。', bull: '', bear: '成熟製程與車用二極體族群短線營收動能較淡', src: '經濟日報', link: 'https://news.google.com' }
        ]
      }
    },

    radar: {
      params: { warn: 130, near: 135, dropPct: 1.0, ratio: 0.6 },
      total: 4,
      counts: { go: 1, wait: 1, early: 0, knife: 1, near: 1, far: 0, nocost: 0 },
      items: [
        {
          code: '3017', name: '奇鋐', ok: true, st: 'go', tagText: '🔵 進場訊號',
          hasCost: true, cost: 665.00, price: 508, chg: 12, pct: 2.42,
          mr: 127.3, warnPx: 518.70, gap: -2.1,
          mgDate: '12/05', mgBal: 18420, mgDd: -640, mgPct: -3.4, mg3: -1420,
          red: true, shadowPct: 58, longShadow: true, volX: 1.8, volBurst: true, bear: true,
          s1: true, s2: true, s3: true, s4: true, stop: 486.5, live: false,
          msg: '三個條件同時出現：維持率跌破警戒、融資明顯減少、出現止跌K線。可列入短線搶反彈觀察，先想好停損，只用閒錢、小量。'
        },
        {
          code: '2308', name: '台達電', ok: true, st: 'wait', tagText: '🟡 等止跌K線',
          hasCost: true, cost: 498.50, price: 382.0, chg: -6.5, pct: -1.67,
          mr: 127.7, warnPx: 388.83, gap: -1.8,
          mgDate: '12/05', mgBal: 10395, mgDd: -215, mgPct: -2.0, mg3: -480,
          red: false, shadowPct: 18, longShadow: false, volX: 1.3, volBurst: false, bear: true,
          s1: true, s2: true, s3: false, s4: false, stop: 380.0, live: false,
          msg: '融資已明顯減少（散戶在認賠出場），但還沒看到止跌K線，再等等。'
        },
        {
          code: '2382', name: '廣達', ok: true, st: 'knife', tagText: '🔴 別接刀',
          hasCost: true, cost: 385.00, price: 294.5, chg: -8.0, pct: -2.64,
          mr: 127.5, warnPx: 300.30, gap: -1.9,
          mgDate: '12/05', mgBal: 45210, mgDd: 320, mgPct: 0.7, mg3: 890,
          red: false, shadowPct: 12, longShadow: false, volX: 1.4, volBurst: false, bear: true,
          s1: true, s2: false, s3: false, s4: false, stop: 293.0, live: false,
          msg: '維持率已跌破警戒，但融資沒減、也沒有止跌K線，還在下殺，不要急著接刀。'
        },
        {
          code: '00631L', name: '元大台灣50正2', ok: true, st: 'near', tagText: '接近警戒',
          hasCost: true, cost: 245.00, price: 195.2, chg: 1.6, pct: 0.83,
          mr: 132.8, warnPx: 191.10, gap: 2.1,
          mgDate: '12/05', mgBal: 35870, mgDd: -738, mgPct: -2.0, mg3: -1730,
          red: true, shadowPct: 35, longShadow: false, volX: 1.1, volBurst: false, bear: false,
          s1: false, s2: true, s3: true, s4: false, stop: 192.5, live: false,
          msg: '維持率接近警戒線，列入觀察名單，先不用動作。'
        }
      ]
    }
  };

  return {
    ok: true,
    tab: tab,
    updatedAt: updatedAt,
    dateLabel: dateLabel,
    cityLabel: '台北・新北',
    isMock: true,
    data: MOCK[tab]
  };
}

// ====================================================================
// 2. 格式化與安全跳脫小工具
// ====================================================================
function esc(s) {
  return String(s === undefined || s === null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtNum(v, d) {
  if (v === null || v === undefined || !Number.isFinite(Number(v))) return '-';
  const digits = d === undefined ? 2 : d;
  return Number(v).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function fmtSigned(v, d) {
  if (v === null || v === undefined || !Number.isFinite(Number(v))) return '-';
  const n = Number(v);
  return (n >= 0 ? '+' : '') + fmtNum(n, d === undefined ? 1 : d);
}

function arrowOf(n) {
  if (!Number.isFinite(Number(n)) || Number(n) === 0) return '–';
  return Number(n) > 0 ? '▲' : '▼';
}

function fgClass(n) {
  const x = Number(n);
  if (!Number.isFinite(x) || x === 0) return 'fg-flat';
  return x > 0 ? 'fg-up' : 'fg-down';
}

function pillClass(n) {
  const x = Number(n);
  if (!Number.isFinite(x) || x === 0) return 'pill-flat';
  return x > 0 ? 'pill-up' : 'pill-down';
}

function cardHtml(title, bodyHtml, opts) {
  const o = opts || {};
  const cls = o.judge ? 'card card-judge' : 'card';
  const barStyle = o.color ? ` style="--bar-color:${esc(o.color)}"` : '';
  return `
    <article class="${cls}"${barStyle}>
      <div class="card-head">
        <span class="card-bar" aria-hidden="true"></span>
        <h2 class="card-title">${esc(title)}</h2>
      </div>
      ${o.sub ? `<p class="card-sub">${esc(o.sub)}</p>` : ''}
      <div class="card-body">${bodyHtml}</div>
    </article>`;
}

function kvHtml(k, v, cls) {
  return `
    <div class="kv-row">
      <span class="kv-key">${esc(k)}</span>
      <span class="kv-val ${cls || ''}">${esc(v)}</span>
    </div>`;
}

function quoteRowHtml(name, sub, priceStr, chgText, numForColor) {
  return `
    <div class="quote-row">
      <div class="quote-left">
        <div class="quote-name">${esc(name)}</div>
        ${sub ? `<div class="quote-sub">${esc(sub)}</div>` : ''}
      </div>
      <div class="quote-right">
        <div class="quote-price ${fgClass(numForColor)}">${esc(priceStr)}</div>
        <span class="pill ${pillClass(numForColor)}">${esc(chgText)}</span>
      </div>
    </div>`;
}

function stdQuoteRow(it) {
  if (!it || it.price === null || it.price === undefined) {
    return quoteRowHtml(it ? it.name : '-', '', '暫無', '-', 0);
  }
  const d = it.digits === undefined ? (it.price >= 1000 ? 0 : 2) : it.digits;
  const pctOk = it.pct !== null && it.pct !== undefined && Number.isFinite(Number(it.pct));
  const basis = (it.chg !== null && it.chg !== undefined) ? it.chg : it.pct;
  const chgText = pctOk ? `${arrowOf(basis)} ${Math.abs(Number(it.pct)).toFixed(2)}%` : '-';
  return quoteRowHtml(it.name, it.date || '', fmtNum(it.price, d), chgText, basis);
}

function farmSectionHtml(farm, color) {
  if (!farm || (!farm.eggs && !farm.pork)) return '';
  const eg = farm.eggs, pk = farm.pork;
  const rows = [];
  const deltaStr = (v, ref) => {
    const df = v - ref;
    return `${arrowOf(df)} ${Math.abs(df).toFixed(1)}（${fmtSigned(df / ref * 100, 1)}%）`;
  };
  const addLine = (label, v, prev, unit, week) => {
    const parts = [];
    if (typeof prev === 'number' && prev > 0) parts.push('較前日 ' + deltaStr(v, prev));
    if (typeof week === 'number' && week > 0) parts.push('較上週 ' + deltaStr(v, week));
    const ref = (typeof prev === 'number' && prev > 0 && v !== prev) ? prev : week;
    const tone = !ref ? '' : v > ref ? 'fg-up' : v < ref ? 'fg-good' : '';
    rows.push(kvHtml(label, `${fmtNum(v, 1)} ${unit}`, tone));
    if (parts.length) rows.push(`<div class="quote-sub ${tone}" style="margin-top:-6px;text-align:right">${esc(parts.join('｜'))}</div>`);
  };
  if (eg) {
    addLine('🥚 雞蛋產地價', eg.egg, eg.eggPrev, '元/台斤', eg.eggWeek);
    if (typeof eg.trans === 'number') addLine('🚚 雞蛋大運輸價', eg.trans, eg.transPrev, '元/台斤', eg.transWeek);
    if (typeof eg.chk === 'number') addLine('🐔 白肉雞（2kg↑）', eg.chk, eg.chkPrev, '元/台斤', eg.chkWeek);
  }
  if (pk) {
    if (rows.length) rows.push('<div class="divider"></div>');
    addLine('🐷 毛豬均價（活體）', pk.price, pk.prev, '元/公斤', null);
    rows.push(`<div class="quote-sub" style="margin-top:-4px;text-align:right">約 ${fmtNum(pk.jinPrice, 1)} 元/台斤${pk.heads ? `｜成交 ${fmtNum(pk.heads, 0)} 頭` : ''}</div>`);
  }
  const dates = [eg ? eg.date : '', pk ? pk.date : ''].filter(Boolean).join('／');
  return cardHtml('🥚🐷 蛋價・毛豬行情', rows.join(''), {
    sub: `農業部資料日期：${dates || '-'}｜產地／批發價，零售價較高`,
    color: color || '#558B2F'
  });
}

function newsListHtml(items) {
  if (!items || !items.length) return '<p class="card-sub">目前暫無相關新聞消息</p>';
  return items.map(n => `
    <a class="news-item" href="${esc(n.link || '#')}" target="_blank" rel="noopener noreferrer">
      ${n.cat ? `<span class="news-cat-tag">${esc((n.emoji || '📰') + ' ' + n.cat)}</span>` : ''}
      <div class="news-title">${esc(n.title)}</div>
      <div class="news-meta">${n.source ? `📰 ${esc(n.source)}　` : ''}👆 點此閱讀原文</div>
    </a>`).join('');
}

// ====================================================================
// 3. 五大分頁渲染器
// ====================================================================

// ---- (1) ☀️ 早報 ----
function renderMorning(d) {
  const parts = [];
  const w = d.weather || {};

  // 天氣英雄卡
  if (w.ok) {
    const heroCls = w.pop >= 50 ? 'is-rain' : w.maxT >= 32 ? 'is-hot' : w.minT <= 14 ? 'is-cold' : '';
    parts.push(`
      <div class="weather-hero ${heroCls}">
        <p class="hero-greet">${esc(d.greet || '早安！祝您平安順心 🌞')}</p>
        <div class="weather-temp-row">
          <span class="weather-emoji" aria-hidden="true">${esc(w.emoji)}</span>
          <span class="weather-temp">${esc(w.temp)}°C</span>
          <div>
            <div style="font-weight:800;font-size:19px">${esc(w.city)}・${esc(w.desc)}</div>
            <div class="weather-desc">體感 ${esc(w.feels)}°C｜今日 ${esc(w.minT)}° ~ ${esc(w.maxT)}°C</div>
          </div>
        </div>
      </div>`);

    const wRows = [
      kvHtml('今天最高 / 最低', `${w.maxT}° / ${w.minT}°`),
      kvHtml('降雨機率', `${w.pop}%`, w.pop >= 50 ? 'fg-up' : ''),
      kvHtml('濕度 / 風力', `${w.hum !== null ? w.hum + '%' : '-'} / ${w.windLv !== null ? w.windLv + ' 級' : '-'}`),
      kvHtml('紫外線', w.uv !== null ? `UV ${w.uv}（${w.uvLabel || ''}）` : '暫無資料', w.uv >= 6 ? 'fg-up' : ''),
      kvHtml('空氣品質', w.aqi && w.aqi.ok ? `${w.aqi.aqi}（${w.aqi.status}）` : '暫無資料', w.aqi && w.aqi.aqi > 100 ? 'fg-up' : 'fg-good')
    ];
    if (w.diffMax !== null && w.diffMin !== null) {
      wRows.push(kvHtml('跟昨天相比', `最高 ${fmtSigned(w.diffMax, 0)}°、最低 ${fmtSigned(w.diffMin, 0)}°`));
    }
    if (w.tmr) {
      wRows.push('<div class="divider"></div>');
      wRows.push(`<div class="quote-sub">明日預報：${esc(w.tmr.emoji)} ${esc(w.tmr.desc)}｜${esc(w.tmr.minT)}°~${esc(w.tmr.maxT)}°C｜降雨 ${esc(w.tmr.pop)}%</div>`);
    }
    parts.push(cardHtml('🌡️ 今日天氣與穿著', wRows.join('') +
      (w.warmth && w.warmth.length ? `<div class="divider"></div><ul class="tip-list">${w.warmth.map(t => `<li class="tip-item">${esc(t)}</li>`).join('')}</ul>` : ''),
      { sub: w.src ? `來源：${w.src}` : '', color: '#1565C0' }));

    if (w.goOutTips && w.goOutTips.length) {
      parts.push(cardHtml('🎒 出門要注意', `<ul class="tip-list">${w.goOutTips.map(t => `<li class="tip-item">・${esc(t)}</li>`).join('')}</ul>`,
        { sub: 'AI 依今日天氣數據整理，僅供參考', judge: true, color: '#B26A00' }));
    }

    if (w.healthAlerts && w.healthAlerts.length) {
      parts.push(cardHtml('❤️ 健康小提醒', `<ul class="tip-list">${w.healthAlerts.map(a =>
        `<li class="tip-item ${a.tone === 'warn' ? 'fg-up' : a.tone === 'good' ? 'fg-good' : ''}">${esc(a.text)}</li>`).join('')}</ul>`,
        { color: '#2E7D32' }));
    }
  } else {
    parts.push(cardHtml('🌦️ 今日天氣', '<p class="card-sub">天氣資料暫時讀取不到，請點右上角「重新整理」再試一次。</p>', { color: '#1565C0' }));
  }

  // 買菜重點＋蛋豬
  const vs = d.vegSummary || {};
  const vLines = [];
  if (vs.ok) {
    if (vs.cheap && vs.cheap.length) {
      vLines.push(`<div class="tip-item fg-good" style="font-weight:800">💚 比上週便宜：${esc(vs.cheap.map(i => `${i.name}（-${Math.abs(Math.round(i.pct))}%）`).join('、'))}</div>`);
    }
    if (vs.pricey && vs.pricey.length) {
      vLines.push(`<div class="tip-item fg-up" style="font-weight:700">🔺 比上週貴：${esc(vs.pricey.map(i => `${i.name}（+${Math.round(i.pct)}%）`).join('、'))}</div>`);
    }
    if (!vLines.length) vLines.push(`<div class="tip-item">${esc(vs.note || '今天菜價和上週差不多 😊')}</div>`);
  } else {
    vLines.push(`<div class="card-sub">${esc(vs.note || '今日批發菜價暫無資料')}</div>`);
  }
  vLines.push(`<button type="button" class="btn-jump is-green" data-jump="grocery">🛒 看完整菜價與賣場特價 →</button>`);
  parts.push(cardHtml('🥬 買菜重點', vLines.join(''), { sub: vs.date ? `台北批發價（${vs.date}），跟一週前比` : '批發價跟一週前比', color: '#558B2F' }));
  parts.push(farmSectionHtml(d.farm, '#558B2F'));

  // 股市風向
  const ml = d.marketLite || {};
  if (ml.judge) {
    parts.push(cardHtml('🧠 今日股市風向判讀', `<div class="tip-item" style="font-weight:800">${esc(ml.judge)}</div>`, {
      sub: ml.judgeByAI ? 'AI 依收盤與夜盤數據整理，不構成買賣建議' : '依美股半導體與夜盤自動整理',
      judge: true, color: '#1565C0'
    }));
  }
  if (ml.items && ml.items.length) {
    const mHtml = ml.items.map(stdQuoteRow).join('') +
      `<button type="button" class="btn-jump" data-jump="brief">📑 看完整股市晨報 →</button>`;
    parts.push(cardHtml('🌙 昨晚美股與夜盤', mHtml, { color: '#1565C0' }));
  }

  // 自選股
  if (d.watchlist && d.watchlist.length) {
    const wHtml = d.watchlist.map(s => {
      const tags = [s.code, s.date, s.bias !== null ? `月線乖離 ${fmtSigned(s.bias, 1)}%` : '', s.exDiv ? `🔔${s.exDiv}` : ''].filter(Boolean).join('｜');
      const pStr = s.price !== null ? fmtNum(s.price, s.price >= 1000 ? 0 : 2) : '暫無';
      const cStr = s.pct !== null ? `${fmtSigned(s.pct, 2)}%` : '-';
      return quoteRowHtml((s.abnormal ? '⚠️ ' : '') + s.name, tags, pStr, cStr, s.chg);
    }).join('');
    parts.push(cardHtml('⭐ 自選股收盤提醒', wHtml, { sub: '🔔＝近期除權息；⚠️＝單日漲跌逾 4%', color: '#1B2A49' }));
  }

  // 三大頭條＋養生防詐
  if (d.headlines && d.headlines.length) {
    parts.push(cardHtml('🗞️ 今日三大頭條', newsListHtml(d.headlines), { sub: '點標題方塊可開啟原文閱讀', color: '#4527A0' }));
  }
  if (d.care) {
    const c = d.care;
    const careBody = [
      `<div class="tip-item">${esc(c.healthTip)}</div>`,
      c.solarTerm ? `<div class="divider"></div><div class="tip-item"><strong>🗓️ 節氣「${esc(c.solarTerm.name)}」：</strong>${esc(c.solarTerm.tip)}</div>` : '',
      c.dailyTask ? `<div class="divider"></div><div class="tip-item"><strong>✅ 今日小任務：</strong>${esc(c.dailyTask)}</div>` : '',
      `<div class="divider"></div><div class="tip-item fg-danger" style="font-weight:700">${esc(c.scamTip)}</div>`
    ].filter(Boolean).join('');
    parts.push(cardHtml('🌿 養生與防詐叮嚀', careBody, { color: '#2E7D32' }));
  }

  parts.push('<div class="foot-note">ℹ️ 菜價為批發行情，零售價較高；股市與健康資訊僅供參考，不構成投資建議亦不能取代醫師診斷。</div>');
  return parts.join('');
}

// ---- (2) 📈 即時大盤 ----
function renderLive(d) {
  const parts = [];
  const idx = d.taiex;

  if (idx) {
    const title = idx.chg > 0 ? '📈 加權指數（上漲）' : idx.chg < 0 ? '📉 加權指數（下跌）' : '➖ 加權指數（平盤）';
    const hero = `
      <div class="hero-metric">
        <div class="hero-number ${fgClass(idx.chg)}">${fmtNum(idx.price, 2)}</div>
        <span class="hero-chg-pill ${pillClass(idx.chg)}">${arrowOf(idx.chg)} ${fmtNum(Math.abs(idx.chg), 2)} 點（${fmtSigned(idx.pct, 2)}%）</span>
      </div>
      <div class="divider"></div>
      ${kvHtml('昨日收盤', fmtNum(idx.prev, 2))}
      ${idx.open ? kvHtml('今日 開 / 高 / 低', `${fmtNum(idx.open, 0)} / ${fmtNum(idx.high, 0)} / ${fmtNum(idx.low, 0)}`) : ''}
      ${d.otc ? kvHtml('櫃買指數 (OTC)', `${fmtNum(d.otc.price, 2)}（${fmtSigned(d.otc.pct, 2)}%）`, fgClass(d.otc.chg)) : ''}
      ${idx.time ? kvHtml('報價時間', idx.time) : ''}
    `;
    parts.push(cardHtml(title, hero, { sub: d.marketStatus || '', color: '#C62828' }));
  } else {
    parts.push(cardHtml('📈 加權指數', '<p class="card-sub">即時指數暫時讀取不到，請點右上角「重新整理」。</p>', { color: '#C62828' }));
  }

  // 台指期與富台期換算
  const tx = d.tx, sgx = d.sgx;
  const fRows = [];
  if (tx) {
    fRows.push(`
      <div class="hero-metric">
        <div class="hero-number ${fgClass(tx.chg)}">${fmtNum(tx.price, 0)}</div>
        <span class="hero-chg-pill ${pillClass(tx.chg)}">${arrowOf(tx.chg)} ${fmtNum(Math.abs(tx.chg), 0)} 點（${fmtSigned(tx.pct, 2)}%）</span>
      </div>`);
    if (tx.spread !== null && tx.spread !== undefined) {
      fRows.push(kvHtml('期貨 − 現貨價差', `${fmtSigned(tx.spread, 0)} 點`, fgClass(tx.spread)));
    }
    fRows.push(kvHtml('資料來源', tx.src + (tx.time ? ` ${tx.time}` : '')));
  } else {
    fRows.push('<p class="card-sub">台指期即時報價暫無資料</p>');
  }
  if (sgx) {
    fRows.push('<div class="divider"></div>');
    fRows.push(quoteRowHtml('SGX 富台期（美元）', sgx.ratio ? `換算基準 ${sgx.ratio.toFixed(3)}（${sgx.ratioAt}）` : 'SGX:TWN1!', fmtNum(sgx.price, 2), `${arrowOf(sgx.chg)} ${Math.abs(Number(sgx.pct || 0)).toFixed(2)}%`, sgx.chg));
    if (sgx.theory) {
      fRows.push(kvHtml('富台期推算台指理論價', `${fmtNum(sgx.theory, 0)} 點（${fmtSigned(sgx.theoryDiff, 0)} 點）`, fgClass(sgx.theoryDiff)));
    }
  }
  parts.push(cardHtml('📊 台指期近月（日夜盤自動切換）', fRows.join(''), { sub: tx ? tx.name : '', color: '#1F6FEB' }));

  // 漲跌停家數（相容新舊版後端欄位：含鎖死家數、曾觸及打開家數、依成交值排序與完整名單展開）
  const lim = d.limits || {};
  if (lim.ok) {
    const upAll = lim.upAll || lim.upNames || [];
    const dnAll = lim.downAll || lim.downNames || [];
    const upTop = lim.upNames || [];
    const dnTop = lim.downNames || [];
    const hasUpLock = typeof lim.upLocked === 'number';
    const hasDnLock = typeof lim.downLocked === 'number';
    const lHtml = `
      <div class="tip-item" style="font-weight:800">${esc(lim.judge)}</div>
      <div class="limit-grid">
        <div class="limit-box is-up">
          <div class="limit-label fg-up">🔴 目前漲停</div>
          <div class="limit-count fg-up">${lim.upCount} 家</div>
          <div class="limit-sub">上市 ${lim.upTse} / 上櫃 ${lim.upOtc}${hasUpLock ? `<br>🔒 鎖死 ${lim.upLocked} 家` : ''}${lim.upOpenCount ? `<br>曾觸打開 ${lim.upOpenCount} 家` : ''}</div>
        </div>
        <div class="limit-box is-down">
          <div class="limit-label fg-down">🟢 目前跌停</div>
          <div class="limit-count fg-down">${lim.downCount} 家</div>
          <div class="limit-sub">上市 ${lim.downTse} / 上櫃 ${lim.downOtc}${hasDnLock ? `<br>🔒 鎖死 ${lim.downLocked} 家` : ''}${lim.downOpenCount ? `<br>曾觸打開 ${lim.downOpenCount} 家` : ''}</div>
        </div>
      </div>
      ${upTop.length ? `<div class="quote-sub"><strong class="fg-up">🔴 漲停指標股：</strong>${esc(upTop.join('、'))}${upAll.length > upTop.length ? ` …共 ${upAll.length} 檔` : ''}</div>` : ''}
      ${upAll.length > upTop.length ? `
        <details class="inline-fold">
          <summary>展開全部 ${upAll.length} 家目前漲停名單 ▼</summary>
          <div class="quote-sub" style="margin-top:6px">${esc(upAll.join('、'))}</div>
        </details>` : ''}
      ${lim.upOpenNames && lim.upOpenNames.length ? `<div class="quote-sub"><strong>💡 曾觸漲停（已打開 ${lim.upOpenCount} 家）：</strong>${esc(lim.upOpenNames.join('、'))}${lim.upOpenCount > lim.upOpenNames.length ? '…' : ''}</div>` : ''}

      ${dnTop.length ? `<div class="quote-sub"><strong class="fg-down">🟢 跌停指標股：</strong>${esc(dnTop.join('、'))}${dnAll.length > dnTop.length ? ` …共 ${dnAll.length} 檔` : ''}</div>` : ''}
      ${dnAll.length > dnTop.length ? `
        <details class="inline-fold">
          <summary>展開全部 ${dnAll.length} 家目前跌停名單 ▼</summary>
          <div class="quote-sub" style="margin-top:6px">${esc(dnAll.join('、'))}</div>
        </details>` : ''}
      ${lim.downOpenNames && lim.downOpenNames.length ? `<div class="quote-sub"><strong>💡 曾觸跌停（已打開 ${lim.downOpenCount} 家）：</strong>${esc(lim.downOpenNames.join('、'))}${lim.downOpenCount > lim.downOpenNames.length ? '…' : ''}</div>` : ''}
    `;
    parts.push(cardHtml('🚦 上市櫃漲跌停家數', lHtml, { sub: `統計 ${fmtNum(lim.totalCount, 0)} 檔 4 碼個股（🔒＝鎖死）｜時間 ${lim.time || '-'}`, color: '#C62828' }));
  }

  // 自選股即時
  if (d.watchlist && d.watchlist.length) {
    const wHtml = d.watchlist.map(s => {
      const pStr = s.price !== null ? fmtNum(s.price, s.price >= 1000 ? 0 : 2) : '暫無';
      const cStr = s.pct !== null ? `${arrowOf(s.chg)} ${Math.abs(Number(s.pct)).toFixed(2)}%` : '-';
      return quoteRowHtml(s.name, `${s.code}${s.time ? '｜' + s.time : ''}`, pStr, cStr, s.chg);
    }).join('');
    parts.push(cardHtml('⭐ 自選股即時報價', wHtml, { sub: '可在 LINE 群組輸入「自選 加 代號」新增', color: '#1B2A49' }));
  }

  parts.push('<div class="foot-note">ℹ️ 現貨來自證交所即時資訊；台指期於 15:00～隔日 05:00 自動切換為期交所夜盤報價。紅漲綠跌，僅供參考。</div>');
  return parts.join('');
}

// ---- (3) 🥬 買菜 ----
function renderGrocery(d) {
  const parts = [];
  const veg = d.veg || {};

  if (veg.ok) {
    const rowFn = it => {
      const cls = it.pct === null ? '' : it.pct <= -10 ? 'fg-good' : it.pct >= 15 ? 'fg-up' : '';
      const pctTxt = it.pct === null ? '' : `（${arrowOf(it.pct)}${Math.abs(Math.round(it.pct))}%）`;
      return kvHtml(it.name, `約 ${fmtNum(it.jin, 1)} 元/台斤${pctTxt}`, cls);
    };
    if (veg.cheap && veg.cheap.length) {
      parts.push(cardHtml('💚 本週最划算（跌幅前幾名）', veg.cheap.map(rowFn).join(''), {
        sub: `台北批發行情（${veg.date}）｜與一週前相比`, color: '#2E7D32'
      }));
    }
    if (veg.pricey && veg.pricey.length) {
      parts.push(cardHtml('🔺 近期漲較多（可先買替代菜）', veg.pricey.map(rowFn).join(''), {
        sub: '批發價漲幅較明顯品項', color: '#D93025'
      }));
    }
    if (veg.all && veg.all.length) {
      parts.push(`
        <details class="fold-details">
          <summary class="fold-summary">
            <span>📋 查看全部 ${veg.all.length} 項常買蔬果批發價</span>
            <span class="fold-arrow"></span>
          </summary>
          <div class="fold-body">${veg.all.map(rowFn).join('')}</div>
        </details>`);
    }
  } else {
    parts.push(cardHtml('🥬 今日菜價', '<p class="card-sub">今日批發市場休市或暫無資料，請稍後再試。</p>', { color: '#558B2F' }));
  }

  parts.push(farmSectionHtml(d.farm, '#558B2F'));
  parts.push(cardHtml('🛒 賣場特價與買菜消息', newsListHtml(d.saleNews), { sub: '全聯、家樂福、大潤發等近期優惠報導', color: '#6D4C41' }));
  parts.push(cardHtml('🥩 雞蛋・豬肉・海鮮行情新聞', newsListHtml(d.meatEggNews), { sub: '點標題可閱讀新聞原文', color: '#8D6E63' }));
  parts.push('<div class="foot-note">ℹ️ 農業部菜價與毛豬為「批發／產地價」，傳統市場與超市零售價通常會加上運銷費用而較高，僅供買菜比價參考；賣場優惠以門市公告為準。</div>');
  return parts.join('');
}

// ---- (4) 📑 完整晨報 ----
function renderBrief(d) {
  const parts = [];

  // 封面主線與注意事項
  if (d.head) {
    parts.push(cardHtml('📌 晨報今日主線', `
      <div class="tip-item" style="font-weight:800">${esc(d.head.overall)}</div>
      <div class="divider"></div>
      <div class="tip-item"><strong>⚠️ 主要風險：</strong>${esc(d.head.risk)}</div>
    `, { sub: d.head.byAI ? 'AI 依今日大盤數據整理，僅供參考' : '依市場數據自動整理', judge: true, color: '#1E2A44' }));
  }

  if (d.notes && d.notes.items && d.notes.items.length) {
    parts.push(cardHtml('🚨 今天看盤要注意', `
      <ul class="tip-list">${d.notes.items.map(t => `<li class="tip-item">・${esc(t)}</li>`).join('')}</ul>
      <div class="divider"></div>
      <div class="tip-item fg-danger" style="font-weight:700">🛡️ 老提醒：不借錢投資、不追高殺低；保證獲利的「老師」一律當詐騙，打 165 查證。</div>
    `, { sub: d.notes.byAI ? '依大盤與籌碼數據整理' : '規則式風險提醒', color: '#B71C1C' }));
  }

  // 全球股市
  if (d.global) {
    const g = d.global;
    const gBody = [
      g.judge ? `<div class="tip-item" style="font-weight:700;background:#FFF8E1;padding:10px 12px;border-radius:10px">🧠 ${esc(g.judge)}</div>` : '',
      '<div class="quote-sub" style="font-weight:800;margin-top:4px">🇹🇼 台灣市場</div>',
      (g.tw || []).map(stdQuoteRow).join(''),
      '<div class="quote-sub" style="font-weight:800;margin-top:6px">🇺🇸 美國主要指數</div>',
      (g.us || []).map(stdQuoteRow).join(''),
      '<div class="quote-sub" style="font-weight:800;margin-top:6px">🌏 亞洲股市</div>',
      (g.asia || []).map(stdQuoteRow).join('')
    ].filter(Boolean).join('');
    parts.push(cardHtml('🌍 全球股市總表', gBody, { color: '#1565C0' }));
  }

  // 法人籌碼＋買超前五
  if (d.chips && d.chips.ok) {
    const c = d.chips;
    const cRows = [];
    if (c.judge) cRows.push(`<div class="tip-item" style="font-weight:700;background:#FFF8E1;padding:10px 12px;border-radius:10px">🧠 ${esc(c.judge)}</div>`);
    c.rows.forEach(r => {
      const sub = [
        r.prev !== null ? `前值 ${fmtSigned(r.prev, 1)} 億` : '',
        r.streakN ? `連 ${r.streakN} ${r.streakSign > 0 ? '買' : '賣'}（${fmtSigned(r.streakSum, 0)} 億）` : '',
        `本月 ${fmtSigned(r.monthSum, 0)} 億`
      ].filter(Boolean).join('｜');
      cRows.push(quoteRowHtml(r.name, sub, `${fmtSigned(r.net, 1)} 億`, r.net >= 0 ? '買超' : '賣超', r.net));
    });
    cRows.push(kvHtml('三大法人合計', `${fmtSigned(c.total, 1)} 億`, fgClass(c.total)));
    if (c.fut) {
      cRows.push('<div class="divider"></div>');
      cRows.push(kvHtml('外資台指期未平倉', `${fmtNum(Math.abs(c.fut.net), 0)} 口（${c.fut.net < 0 ? '淨空單' : '淨多單'}）`, fgClass(c.fut.net)));
      if (c.fut.diff !== null) {
        cRows.push(`<div class="quote-sub" style="text-align:right">較前一日${c.fut.diff < 0 ? '空單增加' : '多單增加'} ${fmtNum(Math.abs(c.fut.diff), 0)} 口</div>`);
      }
    }
    parts.push(cardHtml('🏦 三大法人與外資期貨', cRows.join(''), { sub: `資料日期：${c.date}｜買超紅、賣超綠`, color: '#4A148C' }));
  }

  if (d.topBuys && d.topBuys.ok) {
    const tb = d.topBuys;
    const renderTopList = (list, sum) => {
      if (!list || !list.length) return '<div class="card-sub">暫無資料</div>';
      return list.map((r, i) => quoteRowHtml(
        `${i + 1}. ${r.name}（${r.code}）`,
        `買超 ${fmtNum(r.lots, 0)} 張`,
        `約 ${fmtNum(r.amt, 1)} 億`,
        `${fmtSigned(r.pct, 2)}%`,
        r.pct
      )).join('') + `<div class="quote-sub" style="text-align:right;font-weight:700">前五合計約 ${fmtNum(sum, 1)} 億元</div>`;
    };
    parts.push(cardHtml('🛒 外資・投信買超前五大', `
      <div class="quote-sub" style="font-weight:800">🌐 外資買超前五（上市）</div>
      ${renderTopList(tb.foreign, tb.foreignSum)}
      <div class="divider"></div>
      <div class="quote-sub" style="font-weight:800">🏛️ 投信買超前五（上市）</div>
      ${renderTopList(tb.trust, tb.trustSum)}
    `, { sub: `${tb.date} 收盤估算（不含 ETF）`, color: '#AD1457' }));
  }

  // 產業熱力圖
  if (d.heat && d.heat.ok) {
    const h = d.heat;
    const indRow = x => {
      const tops = (x.top || []).map(t => `${t.name} ${fmtSigned(t.pct, 1)}%`).join('、');
      return quoteRowHtml(x.name, `成交 ${fmtNum(x.val, 0)} 億｜代表：${tops}`, `${fmtSigned(x.pct, 2)}%`, x.pct >= 0 ? '領漲' : '領跌', x.pct);
    };
    const top10Html = (h.top10 || []).slice(0, 6).map((t, i) => quoteRowHtml(
      `${i + 1}. ${t.name}（${t.code}）`,
      `成交 ${fmtNum(t.val, 1)} 億・占大盤 ${t.share.toFixed(1)}%`,
      fmtNum(t.price, t.price >= 1000 ? 0 : 1),
      `${fmtSigned(t.pct, 2)}%`,
      t.pct
    )).join('');
    parts.push(cardHtml('🗺️ 台股產業熱力圖與成交重心', `
      ${h.judge ? `<div class="tip-item" style="font-weight:700;background:#FFF8E1;padding:10px 12px;border-radius:10px">🧠 ${esc(h.judge)}</div>` : ''}
      <div class="quote-sub" style="font-weight:800">🔺 漲幅前三產業</div>
      ${(h.upInds || []).map(indRow).join('')}
      <div class="quote-sub" style="font-weight:800;margin-top:6px">🔻 跌幅前三產業</div>
      ${(h.downInds || []).map(indRow).join('')}
      <div class="divider"></div>
      <div class="quote-sub" style="font-weight:800">💰 成交值前六大個股（前十合計占大盤 ${h.top10Share.toFixed(1)}%）</div>
      ${top10Html}
    `, { sub: `${h.date} 收盤｜上漲 ${h.upCount} 家、下跌 ${h.downCount} 家`, color: '#6A1B9A' }));
  }

  // 融資餘額近 10 日（含長條圖）
  if (d.margin && d.margin.ok) {
    const mg = d.margin;
    const vals = (mg.series || []).map(s => s.bal);
    const lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), span = (hi - lo) || 1;
    const barsHtml = vals.length ? `
      <div class="spark-bars" aria-label="近10日融資餘額走勢圖">
        ${mg.series.map(s => {
          const hPct = Math.round(18 + (s.bal - lo) / span * 80);
          return `<div class="spark-col" title="${esc(s.date)}：${s.bal}億 (${fmtSigned(s.chg, 1)})"><div class="spark-bar ${s.chg >= 0 ? 'is-up' : 'is-down'}" style="height:${hPct}%"></div></div>`;
        }).join('')}
      </div>
      <div class="quote-sub">近 10 日（${esc(mg.startDate)} → ${esc(mg.date)}）｜紅柱＝當日增加、綠柱＝當日減少</div>
    ` : '';
    parts.push(cardHtml('💳 上市融資餘額（散戶槓桿）', `
      ${mg.judge ? `<div class="tip-item" style="font-weight:700;background:#FFF8E1;padding:10px 12px;border-radius:10px">🧠 ${esc(mg.judge)}</div>` : ''}
      ${kvHtml('最新融資餘額', `${fmtNum(mg.bal, 1)} 億`)}
      ${kvHtml('單日增減', `${fmtSigned(mg.chg, 1)} 億`, fgClass(mg.chg))}
      ${barsHtml}
      <div class="divider"></div>
      ${kvHtml('融資較近 10 日高點', `${fmtSigned(mg.mgOff, 1)}%`, fgClass(mg.mgOff))}
      ${mg.idxOff !== null ? kvHtml('加權較近 3 月高點', `${fmtSigned(mg.idxOff, 1)}%`, fgClass(mg.idxOff)) : ''}
    `, { color: '#0D47A1' }));
  }

  // 產業龍頭距 52 週高點
  if (d.leaders && d.leaders.ok) {
    const ld = d.leaders;
    const lRow = r => quoteRowHtml(
      `${r.ind}・${r.name}（${r.code}）`,
      `52週高點 ${fmtNum(r.hi52, r.hi52 >= 1000 ? 0 : 1)}`,
      fmtNum(r.price, r.price >= 1000 ? 0 : 1),
      `距高 ${fmtSigned(r.off, 1)}%`,
      r.off
    );
    parts.push(cardHtml('📉 產業龍頭距 52 週高點', `
      ${ld.judge ? `<div class="tip-item" style="font-weight:700;background:#FFF8E1;padding:10px 12px;border-radius:10px">🧠 ${esc(ld.judge)}</div>` : ''}
      <div class="quote-sub" style="font-weight:800">💪 離一年高點最近</div>
      ${(ld.strongest || []).map(lRow).join('')}
      <div class="quote-sub" style="font-weight:800;margin-top:6px">😮 回落幅度較大</div>
      ${(ld.weakest || []).map(lRow).join('')}
    `, { sub: `共追蹤 ${ld.total} 檔產業代表股`, color: '#BF360C' }));
  }

  // 美債與總經
  if (d.rates && d.rates.ok) {
    const rt = d.rates;
    const rBody = [];
    if (rt.judge) rBody.push(`<div class="tip-item" style="font-weight:700;background:#FFF8E1;padding:10px 12px;border-radius:10px">🧠 ${esc(rt.judge)}</div>`);
    (rt.yields || []).forEach(y => {
      rBody.push(quoteRowHtml(y.name, y.date, `${fmtNum(y.val, 2)}%`, `${arrowOf(y.bp)} ${Math.abs(y.bp)}bp`, y.bp));
    });
    if (rt.spread10_2 !== null) rBody.push(kvHtml('10 年 − 2 年利差', `${fmtSigned(rt.spread10_2, 0)} bp`));
    if (rt.fed || rt.cpi || rt.jobs || rt.un) {
      rBody.push('<div class="divider"></div>');
      if (rt.fed) rBody.push(kvHtml('Fed 基準利率目標', `${fmtNum(rt.fed.lo, 2)}–${fmtNum(rt.fed.hi, 2)}%`));
      if (rt.cpi) rBody.push(kvHtml(`美國 CPI 年增（${rt.cpi.month}月）`, `${fmtNum(rt.cpi.yoy, 1)}%（前值 ${fmtNum(rt.cpi.prevYoy, 1)}%）`));
      if (rt.core) rBody.push(kvHtml(`核心 CPI 年增（${rt.core.month}月）`, `${fmtNum(rt.core.yoy, 1)}%`));
      if (rt.jobs) rBody.push(kvHtml(`非農就業（${rt.jobs.month}月）`, `${fmtSigned(rt.jobs.chg / 10, 1)} 萬人`));
      if (rt.un) rBody.push(kvHtml(`失業率（${rt.un.month}月）`, `${fmtNum(rt.un.v, 1)}%`));
    }
    if (rt.macroNote) rBody.push(`<div class="divider"></div><div class="tip-item">📅 ${esc(rt.macroNote)}</div>`);
    parts.push(cardHtml('📈 美債殖利率與美國總經', rBody.join(''), { sub: '來源：FRED／Yahoo Finance', color: '#00695C' }));
  }

  // 匯率與商品
  if (d.fx) {
    const fx = d.fx;
    const fBody = [
      fx.judge ? `<div class="tip-item" style="font-weight:700;background:#FFF8E1;padding:10px 12px;border-radius:10px">🧠 ${esc(fx.judge)}</div>` : '',
      stdQuoteRow(fx.usdTwd),
      fx.monthDiffJiao !== null ? kvHtml('新台幣近一月變化', `${fx.monthDiffJiao > 0 ? '貶值' : '升值'} ${Math.abs(fx.monthDiffJiao).toFixed(1)} 角`, fx.monthDiffJiao > 0 ? 'fg-down' : 'fg-up') : '',
      '<div class="divider"></div>',
      (fx.commodities || []).map(stdQuoteRow).join('')
    ].filter(Boolean).join('');
    parts.push(cardHtml('💱 新台幣・油價・黃金', fBody, { color: '#00838F' }));
  }

  // 科技早報
  if (d.tech && d.tech.items && d.tech.items.length) {
    const tHtml = d.tech.items.map((it, idx) => `
      <a class="news-item" href="${esc(it.link || '#')}" target="_blank" rel="noopener noreferrer">
        <div class="news-title">${idx + 1}. ${esc(it.title)}</div>
        ${it.fact ? `<div class="tech-fact">📌 ${esc(it.fact)}</div>` : ''}
        ${it.bull ? `<div class="tech-impact fg-good">🟢 可能利多：${esc(it.bull)}</div>` : ''}
        ${it.bear ? `<div class="tech-impact fg-up">🔴 可能利空：${esc(it.bear)}</div>` : ''}
        <div class="news-meta">${it.src ? `📰 ${esc(it.src)}　` : ''}👆 點此看新聞原文</div>
      </a>`).join('');
    parts.push(cardHtml('💻 每日科技與國際早報', tHtml, {
      sub: d.tech.ai ? '讀取晨間 AI 標題重點快取｜點卡片看原文' : '最新科技財經新聞標題',
      color: '#4527A0'
    }));
  }

  parts.push('<div class="foot-note">ℹ️ 晨報數據整合自證交所、期交所、Yahoo Finance、FRED 與 Google 新聞，僅供看盤參考，不構成買賣建議。</div>');
  return parts.join('');
}

// ---- (5) 🩸 融資斷頭雷達 ----
function renderRadar(d) {
  const parts = [];
  const p = d.params || { warn: 130, near: 135, dropPct: 1.0, ratio: 0.6 };
  const c = d.counts || {};

  // 總覽卡
  if (!d.total || !d.items || !d.items.length) {
    parts.push(cardHtml('🩸 融資斷頭雷達（尚未設定股票）', `
      <div class="tip-item" style="font-weight:800">目前清單還沒有設定追蹤個股。</div>
      <div class="tip-item">請在 LINE 群組輸入：<br><code>斷頭 加 2308 1719.97</code>（代號＋券商 App 上的融資成本）</div>
      <div class="quote-sub">設定完成後，點本頁右上角「重新整理」就會同步顯示！</div>
    `, { color: '#B71C1C' }));
  } else {
    const sumRows = [
      c.go     ? kvHtml('🔵 進場訊號（三燈全亮）', `${c.go} 檔`, 'fg-blue') : '',
      c.wait   ? kvHtml('🟡 等止跌K線', `${c.wait} 檔`, 'fg-warn') : '',
      c.early  ? kvHtml('🟡 融資未洗・偏早', `${c.early} 檔`, 'fg-warn') : '',
      c.knife  ? kvHtml('🔴 別接刀（還在下殺）', `${c.knife} 檔`, 'fg-danger') : '',
      c.near   ? kvHtml('🟠 接近警戒線', `${c.near} 檔`, 'fg-warn') : '',
      c.far    ? kvHtml('⚪ 尚未到斷頭區', `${c.far} 檔`) : '',
      c.nocost ? kvHtml('⚪ 缺融資成本', `${c.nocost} 檔`) : ''
    ].filter(Boolean).join('');
    parts.push(cardHtml('📋 斷頭雷達追蹤總覽', sumRows || '<div class="card-sub">暫無統計</div>', {
      sub: `目前追蹤 ${d.total} 檔｜警戒維持率 < ${p.warn}%`, color: '#B71C1C'
    }));

    // 個股雷達卡片
    d.items.forEach(a => {
      if (!a.ok) {
        parts.push(cardHtml(`${a.name}（${a.code}）`, '<p class="card-sub">資料暫時讀取不到，請稍後重新整理。</p>', { color: '#B71C1C' }));
        return;
      }
      const pDigits = a.price >= 1000 ? 0 : 2;
      const barMap = { go: '#1A73E8', wait: '#D97706', early: '#D97706', knife: '#B71C1C', near: '#E65100', far: '#5F6368', nocost: '#5F6368' };
      const body = `
        <div class="radar-status-banner st-${esc(a.st)}">
          <span>策略狀態</span>
          <span>${esc(a.tagText)}</span>
        </div>

        ${quoteRowHtml(
          `${a.name}（${a.code}）`,
          a.hasCost ? `設定融資成本：${fmtNum(a.cost, 2)} 元` : '尚未設定融資成本',
          fmtNum(a.price, pDigits),
          `${arrowOf(a.chg)} ${Math.abs(Number(a.pct || 0)).toFixed(2)}%`,
          a.chg
        )}

        ${a.hasCost ? `
          ${kvHtml('估算融資維持率', `${fmtNum(a.mr, 1)}%`, a.s1 ? 'fg-danger' : a.st === 'near' ? 'fg-warn' : '')}
          ${kvHtml(`警戒股價（維持率 ${p.warn}%）`, `${fmtNum(a.warnPx, 2)} 元`)}
          ${kvHtml('現價距警戒價', `${fmtSigned(a.gap, 1)}%`, a.gap < 0 ? 'fg-danger' : '')}
        ` : '<div class="quote-sub">未設定融資成本，無法估算維持率</div>'}

        <div class="divider"></div>
        ${a.mgBal !== null ? `
          ${kvHtml(`融資單日增減${a.mgDate ? `（${a.mgDate}）` : ''}`, `${fmtSigned(a.mgDd, 0)} 張（${fmtSigned(a.mgPct, 1)}%）`, fgClass(a.mgDd))}
          ${a.mg3 !== null ? kvHtml('融資近 3 日累計', `${fmtSigned(a.mg3, 0)} 張`, fgClass(a.mg3)) : ''}
          ${kvHtml('最新融資餘額', `${fmtNum(a.mgBal, 0)} 張`)}
        ` : '<div class="quote-sub">融資餘額資料暫無</div>'}

        <div class="divider"></div>
        ${kvHtml('今日 K 線型態', `${a.red ? '紅K' : '黑K'}｜下影線 ${a.shadowPct}%${a.longShadow ? '（長下影）' : ''}`, a.s3 ? 'fg-up' : '')}
        ${kvHtml('成交量變化', a.volX !== null ? `${fmtNum(a.volX, 1)} 倍五日均量${a.volBurst ? '（爆量）' : ''}` : '-')}
        ${kvHtml('均線排列', a.bear ? '空頭排列' : '非空頭排列', a.bear ? 'fg-down' : '')}

        <div class="check-lights" aria-label="進場三條件檢查燈號">
          <div class="light-row ${a.s1 ? 'is-lit' : ''}">
            <span>${a.hasCost ? (a.s1 ? '✅' : '⬜') : '❔'}</span>
            <span>① 維持率跌破 ${p.warn}%${a.hasCost ? `（目前 ${fmtNum(a.mr, 1)}%）` : ''}</span>
          </div>
          <div class="light-row ${a.s2 ? 'is-lit' : ''}">
            <span>${a.s2 ? '✅' : '⬜'}</span>
            <span>② 融資單日大減 ≥ ${p.dropPct}%（散戶認賠出場）</span>
          </div>
          <div class="light-row ${a.s3 ? 'is-lit' : ''}">
            <span>${a.s3 ? '✅' : '⬜'}</span>
            <span>③ 出現止跌K線（長下影線，或收紅高於昨收）</span>
          </div>
        </div>

        <div class="tip-item" style="font-weight:800">${esc(a.msg)}</div>
        ${a.st === 'go' && a.stop ? `<div class="stop-alert">🛑 常見停損紀律：跌破今日最低價 ${fmtNum(a.stop, 2)} 元就果斷出場，絕不攤平！</div>` : ''}
        ${a.live ? '<div class="quote-sub">⏱️ 盤中提示：K 線與成交量尚未收盤定案，融資為前一交易日盤後數據。</div>' : ''}
      `;
      parts.push(cardHtml(`${a.name}（${a.code}）`, body, { color: barMap[a.st] || '#B71C1C' }));
    });
  }

  // 策略規則說明折疊卡
  parts.push(`
    <details class="fold-details">
      <summary class="fold-summary">
        <span>📖 斷頭搶反彈規則與保命紀律</span>
        <span class="fold-arrow"></span>
      </summary>
      <div class="fold-body">
        <div class="tip-item"><strong>🧮 維持率公式：</strong>現價 ÷（融資成本 × 0.6）。低於 130% 會面臨券商追繳斷頭，賣壓宣洩後常有短線反彈。</div>
        <div class="tip-item"><strong>🚦 燈號怎麼看：</strong><br>・🔵 <strong>進場訊號</strong>：破線＋融資大減＋止跌K線三項到齊<br>・🟡 <strong>等止跌／偏早</strong>：條件只到一半，耐心再等等<br>・🔴 <strong>別接刀</strong>：還在急殺且散戶未退場，千萬別搶</div>
        <div class="tip-item fg-danger" style="font-weight:800">🛡️ 保命三原則：只用閒錢（不借錢不融資）、進場前先設好停損點、看錯絕不攤平！</div>
      </div>
    </details>`);

  parts.push('<div class="foot-note">ℹ️ 個股維持率為依融資成本推算的「市場平均估算值」，並非每位投資人整戶實際維持率；僅供觀察參考，不構成買賣建議。</div>');
  return parts.join('');
}

const RENDERERS = {
  morning: renderMorning,
  live:    renderLive,
  grocery: renderGrocery,
  brief:   renderBrief,
  radar:   renderRadar
};

// ====================================================================
// 4. 資料載入、分頁切換與互動控制
// ====================================================================
function showToast(msg) {
  const el = document.getElementById('toastMsg');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._tid);
  showToast._tid = setTimeout(() => { el.hidden = true; }, 2200);
}

function updateHeaderUI(tab, payload) {
  const meta = TAB_META[tab] || TAB_META.morning;
  document.getElementById('pageEmoji').textContent = meta.emoji;
  document.getElementById('pageTitle').textContent = meta.title;
  if (payload) {
    document.getElementById('headerMeta').textContent = `${payload.cityLabel || '臺北市'}｜${payload.dateLabel || ''}`;
    document.getElementById('pageUpdated').textContent = `最後更新：${payload.updatedAt || '-'}`;
    document.getElementById('demoBanner').hidden = !payload.isMock;
  }
}

async function fetchTabPayload(tab, forceRefresh) {
  const apiUrl = String(GAS_API_URL || '').trim();
  if (!apiUrl) {
    // 內建 Mock 模式：模擬輕量載入回饋，方便檢視載入狀態與重新整理體驗
    await new Promise(r => setTimeout(r, forceRefresh ? 320 : 180));
    return getMockPayload(tab);
  }
  const sep = apiUrl.indexOf('?') >= 0 ? '&' : '?';
  const url = `${apiUrl}${sep}tab=${encodeURIComponent(tab)}${forceRefresh ? '&refresh=1' : ''}&_t=${Date.now()}`;
  // 注意：不附加任何自訂 HTTP Header，維持 CORS Simple Request 以相容 GAS Web App 302 轉址
  const resp = await fetch(url, { method: 'GET', redirect: 'follow' });
  if (!resp.ok) throw new Error('伺服器回應狀態 ' + resp.status);
  const json = await resp.json();
  if (!json || !json.ok) throw new Error((json && json.error) || '資料格式異常');
  return json;
}

async function loadTab(tab, forceRefresh) {
  const panel = document.getElementById('panel-' + tab);
  if (!panel) return;

  // 若已有快取且非強制重新整理 → 直接顯示，不重發請求
  if (!forceRefresh && STATE.cache[tab]) {
    updateHeaderUI(tab, STATE.cache[tab]);
    return;
  }

  STATE.loading = true;
  const refreshBtn = document.getElementById('refreshBtn');
  const refreshIcon = document.getElementById('refreshIcon');
  refreshBtn.disabled = true;
  refreshIcon.classList.add('is-spinning');

  if (!STATE.cache[tab]) {
    document.getElementById('pageUpdated').textContent = '正在讀取最新資料…';
    panel.innerHTML = `
      <div class="state-box">
        <div class="state-spinner" aria-hidden="true">⏳</div>
        <p class="state-title">正在為您整理「${esc(TAB_META[tab].title)}」</p>
        <p class="state-desc">資料讀取中，請稍候幾秒鐘…</p>
      </div>`;
  }

  try {
    const payload = await fetchTabPayload(tab, !!forceRefresh);
    STATE.cache[tab] = payload;
    const renderFn = RENDERERS[tab];
    panel.innerHTML = renderFn ? renderFn(payload.data || {}) : '';
    if (STATE.activeTab === tab) updateHeaderUI(tab, payload);
    if (forceRefresh) showToast('✅ 已更新最新資料');
  } catch (err) {
    console.error('loadTab error:', err);
    if (!STATE.cache[tab]) {
      panel.innerHTML = `
        <div class="state-box">
          <div style="font-size:36px;margin-bottom:8px">😵</div>
          <p class="state-title">資料暫時連不上</p>
          <p class="state-desc">${esc(err && err.message ? err.message : '網路不穩或伺服器忙碌中，請再試一次')}</p>
          <button type="button" class="btn-retry" data-retry="${esc(tab)}">🔄 再試一次</button>
        </div>`;
    } else {
      showToast('⚠️ 更新失敗，先顯示剛才的資料');
    }
  } finally {
    STATE.loading = false;
    refreshBtn.disabled = false;
    refreshIcon.classList.remove('is-spinning');
  }
}

function switchTab(tab) {
  if (!TAB_META[tab]) return;
  STATE.activeTab = tab;

  document.querySelectorAll('.tab-panel').forEach(sec => {
    const active = sec.dataset.tab === tab;
    sec.hidden = !active;
    sec.classList.toggle('is-active', active);
  });

  document.querySelectorAll('.nav-btn').forEach(btn => {
    const active = btn.dataset.target === tab;
    btn.classList.toggle('is-active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
  updateHeaderUI(tab, STATE.cache[tab] || null);
  loadTab(tab, false);
}

function applyFontMode(isXL) {
  STATE.fontXL = !!isXL;
  document.documentElement.classList.toggle('font-xl', STATE.fontXL);
  const btn = document.getElementById('fontToggleBtn');
  const label = document.getElementById('fontModeLabel');
  if (btn) btn.setAttribute('aria-pressed', STATE.fontXL ? 'true' : 'false');
  if (label) label.textContent = STATE.fontXL ? '特大' : '標準';
  try { localStorage.setItem('elder_sec_font_xl', STATE.fontXL ? '1' : '0'); } catch (e) {}
}

function initApp() {
  // 恢復長輩上次選擇的字體大小
  try {
    if (localStorage.getItem('elder_sec_font_xl') === '1') applyFontMode(true);
  } catch (e) {}

  // 字體放大切換按鈕
  document.getElementById('fontToggleBtn').addEventListener('click', () => {
    applyFontMode(!STATE.fontXL);
    showToast(STATE.fontXL ? '🔍 已切換為「特大字體」' : '🔍 已切換為「標準字體」');
  });

  // 重新整理按鈕
  document.getElementById('refreshBtn').addEventListener('click', () => {
    if (!STATE.loading) loadTab(STATE.activeTab, true);
  });

  // 底部 5 大導覽列
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.target));
  });

  // 卡片內跨頁跳轉按鈕 & 失敗重試按鈕（事件委派）
  document.getElementById('mainContent').addEventListener('click', ev => {
    const jumpBtn = ev.target.closest('[data-jump]');
    if (jumpBtn) {
      switchTab(jumpBtn.getAttribute('data-jump'));
      return;
    }
    const retryBtn = ev.target.closest('[data-retry]');
    if (retryBtn) {
      loadTab(retryBtn.getAttribute('data-retry'), true);
    }
  });

  // 預設僅按需載入「☀️ 早報」分頁
  loadTab('morning', false);
}

document.addEventListener('DOMContentLoaded', initApp);
