/**
 * Store - 数据存储层 (localStorage)
 * 管理会员、互动日志、提醒等所有数据的持久化
 */
const Store = (function() {
  const KEY = 'zhibo_member_db_v1';
  const SETTINGS_KEY = 'zhibo_member_settings_v1';

  let cache = null;

  function _load() {
    if (cache) return cache;
    try {
      const raw = localStorage.getItem(KEY);
      cache = raw ? JSON.parse(raw) : { members: [], version: 1 };
    } catch(e) {
      cache = { members: [], version: 1 };
    }
    return cache;
  }

  function _save() {
    localStorage.setItem(KEY, JSON.stringify(cache));
  }

  function _loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? JSON.parse(raw) : _defaultSettings();
    } catch(e) {
      return _defaultSettings();
    }
  }

  function _defaultSettings() {
    return {
      churnYellowDays: 7,
      churnRedDays: 14,
      birthdayRemindDays: 3,
      milestoneRemindDays: 3,
      customMilestones: [
        { type: 'week1', label: '相识1周' },
        { type: 'week2', label: '相识2周' },
        { type: 'month1', label: '相识1个月' },
        { type: 'month2', label: '相识2个月' },
        { type: 'month3', label: '相识3个月' },
        { type: 'day100', label: '相识100天' },
        { type: 'halfYear', label: '相识半年' },
        { type: 'year1', label: '相识1年' },
        { type: 'year2', label: '相识2年' },
        { type: 'yearly', label: '每年周年' }
      ],
      careLog: []
    };
  }

  function _saveSettings(s) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  }

  function _genId() {
    return 'm_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
  }

  // ========== 会员 CRUD ==========
  function getAllMembers() {
    return _load().members.slice().sort((a, b) => {
      const aDate = a.lastInteraction || a.metDate || '';
      const bDate = b.lastInteraction || b.metDate || '';
      return bDate.localeCompare(aDate);
    });
  }

  function getMember(id) {
    return _load().members.find(m => m.id === id);
  }

  function saveMember(member) {
    const data = _load();
    if (member.id) {
      const idx = data.members.findIndex(m => m.id === member.id);
      if (idx >= 0) {
        data.members[idx] = Object.assign({}, data.members[idx], member);
      } else {
        data.members.push(member);
      }
    } else {
      member.id = _genId();
      member.createdAt = new Date().toISOString();
      member.interactions = member.interactions || [];
      member.notes = member.notes || {
        mySettings: [],
        promises: [],
        landmines: [],
        insideJokes: [],
        followUpTopics: []
      };
      member.customReminders = member.customReminders || [];
      member.tags = member.tags || [];
      member.giftRecords = member.giftRecords || [];
      data.members.push(member);
    }
    _save();
    return member;
  }

  function deleteMember(id) {
    const data = _load();
    data.members = data.members.filter(m => m.id !== id);
    _save();
  }

  // ========== 互动日志 ==========
  function addInteraction(memberId, log) {
    const m = getMember(memberId);
    if (!m) return null;
    m.interactions = m.interactions || [];
    log.id = 'log_' + Date.now() + '_' + Math.floor(Math.random()*10000);
    log.date = log.date || Utils.today();
    m.interactions.unshift(log);
    m.lastInteraction = log.date;
    // 更新状态：有互动了就从流失预警恢复
    if (m.status === 'warning' || m.status === 'lost' || m.status === 'attention') {
      m.status = 'maintaining';
    }
    saveMember(m);
    return log;
  }

  function deleteInteraction(memberId, logId) {
    const m = getMember(memberId);
    if (!m || !m.interactions) return;
    m.interactions = m.interactions.filter(l => l.id !== logId);
    if (m.interactions.length > 0) {
      m.lastInteraction = m.interactions[0].date;
    } else {
      m.lastInteraction = null;
    }
    saveMember(m);
  }

  function getTodayInteractions() {
    const today = Utils.today();
    const result = [];
    _load().members.forEach(m => {
      (m.interactions || []).forEach(l => {
        if (l.date === today) result.push({ member: m, log: l });
      });
    });
    return result;
  }

  // ========== 互动备忘 ==========
  function addNote(memberId, type, content) {
    const m = getMember(memberId);
    if (!m) return;
    m.notes = m.notes || { mySettings: [], promises: [], landmines: [], insideJokes: [], followUpTopics: [] };
    m.notes[type] = m.notes[type] || [];
    m.notes[type].push({ id: 'n_' + Date.now() + '_' + Math.floor(Math.random()*10000), content, createdAt: new Date().toISOString() });
    saveMember(m);
  }

  function deleteNote(memberId, type, noteId) {
    const m = getMember(memberId);
    if (!m || !m.notes || !m.notes[type]) return;
    m.notes[type] = m.notes[type].filter(n => n.id !== noteId);
    saveMember(m);
  }

  // ========== 自定义提醒 ==========
  function addReminder(memberId, content, datetime) {
    const m = getMember(memberId);
    if (!m) return null;
    m.customReminders = m.customReminders || [];
    const r = { id: 'r_' + Date.now() + '_' + Math.floor(Math.random()*10000), content, datetime, done: false, createdAt: new Date().toISOString() };
    m.customReminders.push(r);
    saveMember(m);
    return r;
  }

  function toggleReminderDone(memberId, reminderId) {
    const m = getMember(memberId);
    if (!m || !m.customReminders) return;
    const r = m.customReminders.find(r => r.id === reminderId);
    if (r) {
      r.done = !r.done;
      saveMember(m);
    }
  }

  function deleteReminder(memberId, reminderId) {
    const m = getMember(memberId);
    if (!m || !m.customReminders) return;
    m.customReminders = m.customReminders.filter(r => r.id !== reminderId);
    saveMember(m);
  }

  // ========== 待办 (跟进事项) ==========
  function getTodoList() {
    const todos = [];
    const settings = _loadSettings();
    const today = new Date();
    const todayStr = Utils.today();

    _load().members.forEach(m => {
      // 1. 生日提醒
      if (m.birthday) {
        const bInfo = Utils.getBirthdayReminder(m.birthday, m.birthdayLunar, settings.birthdayRemindDays);
        if (bInfo) {
          todos.push({ type: 'birthday', memberId: m.id, memberName: m.nickname, title: bInfo.title, sub: bInfo.sub, urgent: bInfo.daysLeft === 0 });
        }
      }
      // 2. 相识里程碑
      if (m.metDate) {
        const mInfo = Utils.getMilestoneReminder(m.metDate, settings.customMilestones, settings.milestoneRemindDays);
        mInfo.forEach(info => {
          todos.push({ type: 'milestone', memberId: m.id, memberName: m.nickname, title: info.title, sub: info.sub, urgent: info.daysLeft === 0 });
        });
      }
      // 3. 自定义约定提醒
      (m.customReminders || []).forEach(r => {
        if (!r.done) {
          const daysLeft = Utils.daysUntil(r.datetime);
          if (daysLeft <= 1) {
            todos.push({ type: 'custom', memberId: m.id, memberName: m.nickname, title: r.content, sub: '约定时间：' + Utils.formatDateTime(r.datetime), urgent: daysLeft <= 0, reminderId: r.id });
          }
        }
      });
      // 4. 流失预警
      if (m.lastInteraction) {
        const daysSince = Utils.daysSince(m.lastInteraction);
        if (daysSince >= settings.churnYellowDays && m.status !== 'lost') {
          todos.push({ type: 'churn', memberId: m.id, memberName: m.nickname, title: m.nickname + ' ' + daysSince + '天没来了', sub: '建议主动关心', urgent: daysSince >= settings.churnRedDays });
        }
      }
      // 5. 上次互动记录中标记的"下次需要跟进"
      if (m.interactions && m.interactions.length > 0) {
        const lastLog = m.interactions[0];
        if (lastLog.nextFollowUp && !lastLog.followUpDone) {
          todos.push({ type: 'followup', memberId: m.id, memberName: m.nickname, title: '跟进：' + lastLog.nextFollowUp, sub: '上次互动提到的', urgent: false, logId: lastLog.id });
        }
      }
    });

    // 6. 承诺事项
    _load().members.forEach(m => {
      (m.notes && m.notes.promises ? m.notes.promises : []).forEach(p => {
        if (!p.done) {
          todos.push({ type: 'promise', memberId: m.id, memberName: m.nickname, title: '承诺：' + p.content, sub: '记得兑现', urgent: false, noteId: p.id });
        }
      });
    });

    return todos.sort((a, b) => {
      if (a.urgent && !b.urgent) return -1;
      if (!a.urgent && b.urgent) return 1;
      return 0;
    });
  }

  // ========== 礼物记录（独立系统） ==========
  function getGiftRecords(memberId) {
    const m = getMember(memberId);
    if (!m) return [];
    return (m.giftRecords || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  }

  function addGiftRecord(memberId, date, amount, note) {
    const m = getMember(memberId);
    if (!m) return null;
    m.giftRecords = m.giftRecords || [];
    const record = {
      id: 'gift_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      date: date || Utils.today(),
      amount: parseFloat(amount) || 0,
      note: note || '',
      createdAt: new Date().toISOString()
    };
    m.giftRecords.push(record);
    saveMember(m);
    return record;
  }

  function deleteGiftRecord(memberId, recordId) {
    const m = getMember(memberId);
    if (!m || !m.giftRecords) return;
    m.giftRecords = m.giftRecords.filter(r => r.id !== recordId);
    saveMember(m);
  }

  function getGiftStats(range) {
    const members = getAllMembers();
    const now = new Date();
    let startDate;
    if (range === 'week') {
      const day = now.getDay() || 7;
      startDate = new Date(now);
      startDate.setDate(now.getDate() - day + 1);
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    startDate.setHours(0, 0, 0, 0);
    const startStr = Utils.toDateStr(startDate);

    let total = 0;
    let count = 0;
    const memberGifts = []; // {id, name, total, count}

    members.forEach(m => {
      let memberTotal = 0;
      let memberCount = 0;
      (m.giftRecords || []).forEach(r => {
        if (r.date >= startStr) {
          total += (r.amount || 0);
          count++;
          memberTotal += (r.amount || 0);
          memberCount++;
        }
      });
      if (memberTotal > 0) {
        memberGifts.push({ id: m.id, name: m.nickname, total: memberTotal, count: memberCount });
      }
    });

    memberGifts.sort((a, b) => b.total - a.total);

    return { total, count, memberGifts };
  }

  // ========== 关怀记录 ==========
  function addCareLog(entry) {
    const settings = _loadSettings();
    entry.id = 'care_' + Date.now();
    entry.createdAt = new Date().toISOString();
    settings.careLog = settings.careLog || [];
    settings.careLog.unshift(entry);
    _saveSettings(settings);
    return entry;
  }

  function getCareLog() {
    return _loadSettings().careLog || [];
  }

  // ========== 统计 ==========
  function getStats(range) {
    const members = getAllMembers();
    const now = new Date();
    let startDate;
    if (range === 'week') {
      const day = now.getDay() || 7;
      startDate = new Date(now);
      startDate.setDate(now.getDate() - day + 1);
      startDate.setHours(0, 0, 0, 0);
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    const startStr = Utils.toDateStr(startDate);

    let interactionCount = 0;
    let activeMembers = new Set();
    let newMembers = 0;
    let churnCount = 0;
    const memberFreq = {};

    members.forEach(m => {
      // 新增会员
      if (m.createdAt && m.createdAt.slice(0, 10) >= startStr) newMembers++;
      // 流失
      if (m.status === 'warning' || m.status === 'lost') churnCount++;
      // 互动统计
      (m.interactions || []).forEach(l => {
        if (l.date >= startStr) {
          interactionCount++;
          activeMembers.add(m.id);
          memberFreq[m.id] = (memberFreq[m.id] || 0) + 1;
        }
      });
    });

    // 礼物统计从独立系统获取
    const giftData = getGiftStats(range);

    // 互动频率排名
    const freqRank = Object.entries(memberFreq)
      .map(([id, count]) => {
        const m = getMember(id);
        return { id, name: m ? m.nickname : '未知', count, level: m ? m.level : 'active' };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      interactionCount,
      giftTotal: giftData.total,
      giftCount: giftData.count,
      giftRank: giftData.memberGifts,
      activeMembers: activeMembers.size,
      newMembers,
      churnCount,
      totalMembers: members.length,
      freqRank
    };
  }

  // ========== 设置 ==========
  function getSettings() { return _loadSettings(); }
  function saveSettings(s) { _saveSettings(s); }

  // ========== 数据导出/导入 ==========
  function exportData() {
    return JSON.stringify({
      data: _load(),
      settings: _loadSettings(),
      exportDate: new Date().toISOString()
    }, null, 2);
  }

  function importData(jsonStr) {
    const obj = JSON.parse(jsonStr);
    if (obj.data) {
      cache = obj.data;
      _save();
    }
    if (obj.settings) {
      _saveSettings(obj.settings);
    }
    return true;
  }

  // ========== 搜索 ==========
  function search(query) {
    if (!query) return [];
    const q = query.toLowerCase();
    return _load().members.filter(m => {
      return (m.nickname && m.nickname.toLowerCase().includes(q)) ||
             (m.aliasName && m.aliasName.toLowerCase().includes(q)) ||
             (m.realName && m.realName.toLowerCase().includes(q)) ||
             (m.tags && m.tags.some(t => t.toLowerCase().includes(q))) ||
             (m.city && m.city.toLowerCase().includes(q)) ||
             (m.occupation && m.occupation.toLowerCase().includes(q)) ||
             (m.hobbies && m.hobbies.toLowerCase().includes(q));
    });
  }

  // ========== 种子数据 ==========
  function seedIfEmpty() {
    if (_load().members.length > 0) return;
    const seed = _getSeedData();
    seed.forEach(m => saveMember(m));
  }

  function _getSeedData() {
    const today = Utils.today();
    const daysAgo = (n) => {
      const d = new Date();
      d.setDate(d.getDate() - n);
      return Utils.toDateStr(d);
    };
    return [
      {
        nickname: '星辰大海',
        aliasName: '老星',
        realName: '',
        wechatId: 'xingchen_2024',
        platform: '抖音',
        platformId: 'xc8888',
        metDate: daysAgo(95),
        birthday: '1995-06-15',
        zodiac: '双子座',
        age: '30',
        occupation: '程序员',
        city: '深圳',
        personality: '温柔理性型，话不多但很走心',
        hobbies: '天文摄影、徒步、写代码',
        likes: '喜欢科幻电影、冰美式、猫',
        dislikes: '不喜欢太吵的地方',
        habits: '总说"挺好的"',
        familyInfo: '',
        level: 'core',
        tags: ['深夜型', '礼物型', '需要多互动型'],
        status: 'maintaining',
        notes: {
          mySettings: [
            { id: 'n1', content: '跟他说过我在学吉他', createdAt: daysAgo(60) },
            { id: 'n2', content: '说过我养了一只橘猫叫"团子"', createdAt: daysAgo(30) }
          ],
          promises: [
            { id: 'p1', content: '答应给他唱《夜空中最亮的星》', createdAt: daysAgo(10), done: false }
          ],
          landmines: [
            { id: 'l1', content: '不要聊前女友的话题', createdAt: daysAgo(50) }
          ],
          insideJokes: [
            { id: 'j1', content: '他叫我"小鱼儿"，我叫他"星探"', createdAt: daysAgo(70) }
          ],
          followUpTopics: [
            { id: 'f1', content: '他说在准备跳槽面试，下次问问结果', createdAt: daysAgo(3) }
          ]
        },
        interactions: [
          {
            id: 'log1', date: daysAgo(1), duration: '30分钟',
            summary: '聊了他最近的面试准备，给他加油打气',
            importantThings: '他说下周三有终面，有点紧张',
            mood: '兴奋',
            nextFollowUp: '下周三面试后问结果',
            followUpDone: false,
            myNotes: '他今天状态不错，比之前更开朗了'
          },
          {
            id: 'log2', date: daysAgo(5), duration: '20分钟',
            summary: '聊了天文摄影，他分享了一张银河照片',
            importantThings: '他最近买了新望远镜',
            mood: '开心',
            nextFollowUp: '',
            followUpDone: true,
            myNotes: ''
          }
        ],
        lastInteraction: daysAgo(1),
        giftRecords: [
          { id: 'gr1', date: daysAgo(1), amount: 52, note: '刷了小心心和弹幕', createdAt: daysAgo(1) },
          { id: 'gr2', date: daysAgo(5), amount: 18, note: '', createdAt: daysAgo(5) }
        ],
        customReminders: [
          { id: 'r1', content: '周五晚上一起打游戏', datetime: daysAgo(-2) + 'T20:00', done: false, createdAt: daysAgo(7) }
        ]
      },
      {
        nickname: '温柔风',
        aliasName: '小风',
        realName: '',
        wechatId: 'wenroufeng',
        platform: 'B站',
        platformId: 'wf6666',
        metDate: daysAgo(200),
        birthday: '1998-11-22',
        zodiac: '射手座',
        age: '27',
        occupation: '设计师',
        city: '杭州',
        personality: '活泼开朗，爱撒娇',
        hobbies: '画画、追番、喝奶茶',
        likes: '喜欢草莓蛋糕、宫崎骏动画、粉色',
        dislikes: '不喜欢恐怖片',
        habits: '喜欢发"嘿嘿~"',
        familyInfo: '有个姐姐',
        level: 'core',
        tags: ['爱撒娇型', '礼物型'],
        status: 'maintaining',
        notes: {
          mySettings: [{ id: 'n3', content: '跟他说过我会画画', createdAt: daysAgo(180) }],
          promises: [{ id: 'p2', content: '答应给他画一张专属头像', createdAt: daysAgo(15), done: false }],
          landmines: [{ id: 'l2', content: '不要说他胖了', createdAt: daysAgo(100) }],
          insideJokes: [{ id: 'j2', content: '我们的暗号是"月亮代表我的心"', createdAt: daysAgo(90) }],
          followUpTopics: [{ id: 'f2', content: '她说最近在学做甜品', createdAt: daysAgo(8) }]
        },
        interactions: [
          {
            id: 'log3', date: daysAgo(2), duration: '45分钟',
            summary: '聊了做甜品的趣事，她做了一个翻车的蛋糕',
            importantThings: '她说下周要再试一次',
            mood: '开心',
            nextFollowUp: '下周问问蛋糕成功了没',
            followUpDone: false,
            myNotes: '她今天特别开心，笑了很多'
          }
        ],
        lastInteraction: daysAgo(2),
        giftRecords: [
          { id: 'gr3', date: daysAgo(2), amount: 66, note: '刷了辣条+小心心', createdAt: daysAgo(2) },
          { id: 'gr4', date: daysAgo(4), amount: 30, note: '', createdAt: daysAgo(4) }
        ],
        customReminders: []
      },
      {
        nickname: '沉默是金',
        aliasName: '老金',
        realName: '',
        wechatId: '',
        platform: '抖音',
        platformId: 'sj9999',
        metDate: daysAgo(60),
        birthday: '1992-03-08',
        zodiac: '双鱼座',
        age: '33',
        occupation: '不知道',
        city: '北京',
        personality: '内向慢热',
        hobbies: '看足球',
        likes: '喜欢啤酒',
        dislikes: '不喜欢被追问隐私',
        habits: '',
        familyInfo: '',
        level: 'silent',
        tags: ['需要多互动型'],
        status: 'attention',
        notes: {
          mySettings: [],
          promises: [],
          landmines: [],
          insideJokes: [],
          followUpTopics: []
        },
        interactions: [
          {
            id: 'log4', date: daysAgo(10), duration: '10分钟',
            summary: '简单打了招呼，没聊太多',
            importantThings: '',
            mood: '一般',
            nextFollowUp: '',
            followUpDone: true,
            myNotes: '感觉他最近不太想说话'
          }
        ],
        lastInteraction: daysAgo(10),
        giftRecords: [],
        customReminders: []
      },
      {
        nickname: '阳光少年',
        aliasName: '小阳',
        realName: '',
        wechatId: 'yangguang_xx',
        platform: 'B站',
        platformId: 'yg1234',
        metDate: daysAgo(10),
        birthday: '2000-07-28',
        zodiac: '狮子座',
        age: '25',
        occupation: '大学生',
        city: '成都',
        personality: '热情话多，自来熟',
        hobbies: '打游戏、打篮球',
        likes: '喜欢打游戏（原神）、炸鸡、可乐',
        dislikes: '不喜欢学习相关的话题',
        habits: '经常发"哈哈哈"',
        familyInfo: '独生子',
        level: 'active',
        tags: ['深夜型', '话痨型'],
        status: 'maintaining',
        notes: {
          mySettings: [{ id: 'n4', content: '说过我也是原神玩家', createdAt: daysAgo(8) }],
          promises: [{ id: 'p3', content: '说好周末一起打原神深渊', createdAt: daysAgo(5), done: false }],
          landmines: [],
          insideJokes: [{ id: 'j3', content: '我们叫他"炸鸡王子"', createdAt: daysAgo(6) }],
          followUpTopics: [{ id: 'f3', content: '他说期中考试快到了，比较焦虑', createdAt: daysAgo(3) }]
        },
        interactions: [
          {
            id: 'log5', date: daysAgo(1), duration: '60分钟',
            summary: '一起聊原神新版本，讨论了新角色',
            importantThings: '他说明天要考试，有点紧张',
            mood: '兴奋',
            nextFollowUp: '明天考完试安慰他',
            followUpDone: false,
            myNotes: '今天他刷了个大礼物，应该好好感谢'
          }
        ],
        lastInteraction: daysAgo(1),
        giftRecords: [
          { id: 'gr5', date: daysAgo(1), amount: 138, note: '刷了舰长', createdAt: daysAgo(1) }
        ],
        customReminders: []
      }
    ];
  }

  return {
    getAllMembers,
    getMember,
    saveMember,
    deleteMember,
    addInteraction,
    deleteInteraction,
    getTodayInteractions,
    addNote,
    deleteNote,
    addReminder,
    toggleReminderDone,
    deleteReminder,
    getGiftRecords,
    addGiftRecord,
    deleteGiftRecord,
    getGiftStats,
    getTodoList,
    addCareLog,
    getCareLog,
    getStats,
    getSettings,
    saveSettings,
    exportData,
    importData,
    search,
    seedIfEmpty
  };
})();
