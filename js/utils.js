/**
 * Utils - 工具函数
 * 星座计算、日期处理、里程碑计算、流失预警、农历转换
 */
const Utils = (function() {

  // ========== 日期工具 ==========
  function today() {
    return toDateStr(new Date());
  }

  function toDateStr(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function parseDate(str) {
    if (!str) return null;
    const d = new Date(str + 'T00:00:00');
    return isNaN(d.getTime()) ? null : d;
  }

  function formatDate(str, fmt) {
    const d = parseDate(str);
    if (!d) return str || '';
    fmt = fmt || 'YYYY-MM-DD';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return fmt.replace('YYYY', y).replace('MM', m).replace('DD', day);
  }

  function formatDateTime(dtStr) {
    if (!dtStr) return '';
    const d = new Date(dtStr);
    if (isNaN(d.getTime())) return dtStr;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return y + '-' + m + '-' + day + ' ' + h + ':' + min;
  }

  function friendlyDate(str) {
    if (!str) return '';
    const d = parseDate(str);
    if (!d) return str;
    const now = new Date();
    const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.floor((today0 - d) / 86400000);
    if (diff === 0) return '今天';
    if (diff === 1) return '昨天';
    if (diff === 2) return '前天';
    if (diff < 7) return diff + '天前';
    if (diff < 30) return Math.floor(diff / 7) + '周前';
    if (diff < 365) return Math.floor(diff / 30) + '个月前';
    return formatDate(str);
  }

  // 从某天到现在过了多少天
  function daysSince(dateStr) {
    const d = parseDate(dateStr);
    if (!d) return 0;
    const now = new Date();
    const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.floor((today0 - d) / 86400000);
  }

  // 距离某个日期/时间还有多少天
  function daysUntil(dtStr) {
    if (!dtStr) return 999;
    const d = new Date(dtStr);
    if (isNaN(d.getTime())) return 999;
    const now = new Date();
    const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.floor((target0 - today0) / 86400000);
  }

  // 计算两个日期之间的天数
  function daysBetween(fromStr, toStr) {
    const d1 = parseDate(fromStr);
    const d2 = parseDate(toStr) || new Date();
    if (!d1) return 0;
    return Math.floor((d2 - d1) / 86400000);
  }

  // ========== 星座计算 ==========
  function getZodiac(dateStr) {
    const d = parseDate(dateStr);
    if (!d) return '';
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const dates = [
      [1, 20, '摩羯座'], [2, 19, '水瓶座'], [3, 21, '双鱼座'],
      [4, 20, '白羊座'], [5, 21, '金牛座'], [6, 22, '双子座'],
      [7, 23, '巨蟹座'], [8, 23, '狮子座'], [9, 23, '处女座'],
      [10, 24, '天秤座'], [11, 23, '天蝎座'], [12, 22, '射手座'],
      [12, 31, '摩羯座']
    ];
    for (const [mm, dd, z] of dates) {
      if (m === mm && day <= dd) return z;
    }
    for (let i = 0; i < dates.length; i++) {
      if (m === dates[i][0] && day > dates[i][1]) {
        return dates[(i + 1) % dates.length][2];
      }
    }
    return '';
  }

  function getZodiacEmoji(z) {
    const map = {
      '白羊座': '♈', '金牛座': '♉', '双子座': '♊', '巨蟹座': '♋',
      '狮子座': '♌', '处女座': '♍', '天秤座': '♎', '天蝎座': '♏',
      '射手座': '♐', '摩羯座': '♑', '水瓶座': '♒', '双鱼座': '♓'
    };
    return map[z] || '';
  }

  // ========== 年龄段 ==========
  function getAgeGroup(birthday) {
    const d = parseDate(birthday);
    if (!d) return '';
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    if (age < 0) return '';
    if (age < 18) return '未成年';
    if (age < 25) return '18-24';
    if (age < 30) return '25-29';
    if (age < 35) return '30-34';
    if (age < 40) return '35-39';
    if (age < 50) return '40-49';
    return '50+';
  }

  function getAge(birthday) {
    const d = parseDate(birthday);
    if (!d) return '';
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return age >= 0 ? age : '';
  }

  // ========== 生日提醒 ==========
  function getBirthdayReminder(birthday, lunarBirthday, advanceDays) {
    advanceDays = advanceDays || 3;
    const now = new Date();
    const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // 计算今年和明年的生日日期
    const targets = [];

    if (birthday) {
      const d = parseDate(birthday);
      if (d) {
        // 今年的生日
        let thisYear = new Date(now.getFullYear(), d.getMonth(), d.getDate());
        if (thisYear < today0) {
          thisYear = new Date(now.getFullYear() + 1, d.getMonth(), d.getDate());
        }
        targets.push({ date: thisYear, isLunar: false });
      }
    }

    // 农历生日处理：转换为今年的公历日期
    if (lunarBirthday) {
      const solar = lunarToSolarThisYear(lunarBirthday);
      if (solar) {
        let thisYear = new Date(now.getFullYear(), solar.month - 1, solar.day);
        if (thisYear < today0) {
          thisYear = new Date(now.getFullYear() + 1, solar.month - 1, solar.day);
        }
        targets.push({ date: thisYear, isLunar: true });
      }
    }

    for (const t of targets) {
      const diff = Math.floor((t.date - today0) / 86400000);
      if (diff <= advanceDays && diff >= 0) {
        const name = t.isLunar ? '农历生日' : '生日';
        if (diff === 0) {
          return { title: '今天过' + name, sub: '记得准备祝福！', daysLeft: 0 };
        } else {
          return { title: diff + '天后过' + name, sub: '记得提前准备祝福', daysLeft: diff };
        }
      }
    }
    return null;
  }

  // ========== 相识里程碑 ==========
  function getMilestoneReminder(metDate, customMilestones, advanceDays) {
    advanceDays = advanceDays || 3;
    const results = [];
    const start = parseDate(metDate);
    if (!start) return results;
    const now = new Date();
    const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    customMilestones.forEach(ms => {
      let target = null;
      const label = ms.label || ms.type;

      switch (ms.type) {
        case 'week1':
          target = new Date(start); target.setDate(start.getDate() + 7); break;
        case 'week2':
          target = new Date(start); target.setDate(start.getDate() + 14); break;
        case 'month1':
          target = addMonths(start, 1); break;
        case 'month2':
          target = addMonths(start, 2); break;
        case 'month3':
          target = addMonths(start, 3); break;
        case 'day100':
          target = new Date(start); target.setDate(start.getDate() + 100); break;
        case 'halfYear':
          target = addMonths(start, 6); break;
        case 'year1':
          target = addMonths(start, 12); break;
        case 'year2':
          target = addMonths(start, 24); break;
        case 'yearly': {
          // 找最近的周年
          let years = 1;
          let t = addMonths(start, 12);
          while (t < today0) {
            years++;
            t = addMonths(start, years * 12);
          }
          target = t;
          break;
        }
      }

      if (target) {
        const diff = Math.floor((target - today0) / 86400000);
        if (diff <= advanceDays && diff >= 0) {
          if (diff === 0) {
            results.push({ title: '今天是' + label + '！', sub: '记得发祝福', daysLeft: 0, milestoneType: ms.type });
          } else {
            results.push({ title: diff + '天后' + label, sub: '记得准备', daysLeft: diff, milestoneType: ms.type });
          }
        }
      }
    });

    return results;
  }

  function addMonths(date, months) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
  }

  // ========== 流失预警状态 ==========
  function getChurnStatus(lastInteraction, settings) {
    if (!lastInteraction) return null;
    const days = daysSince(lastInteraction);
    if (days >= (settings.churnRedDays || 14)) return { level: 'red', days };
    if (days >= (settings.churnYellowDays || 7)) return { level: 'yellow', days };
    return null;
  }

  // ========== 会员状态标签 ==========
  function getLevelTag(level) {
    const map = {
      'core': { cls: 'tag-core', text: '核心会员' },
      'active': { cls: 'tag-active', text: '活跃会员' },
      'silent': { cls: 'tag-silent', text: '沉默会员' }
    };
    return map[level] || { cls: 'tag-normal', text: level };
  }

  function getStatusTag(status) {
    const map = {
      'maintaining': { cls: 'tag-normal', text: '正常维护' },
      'attention': { cls: 'tag-attention', text: '需要关注' },
      'warning': { cls: 'tag-warning', text: '流失预警' },
      'lost': { cls: 'tag-lost', text: '已流失' }
    };
    return map[status] || { cls: 'tag-normal', text: status };
  }

  // ========== 自动更新会员流失状态 ==========
  function autoUpdateStatus(member) {
    const settings = Store.getSettings();
    if (member.lastInteraction) {
      const churn = getChurnStatus(member.lastInteraction, settings);
      if (churn && churn.level === 'red' && member.status !== 'lost') {
        if (member.status !== 'warning' && member.status !== 'lost') {
          member.status = 'warning';
        }
      } else if (churn && churn.level === 'yellow' && member.status === 'maintaining') {
        member.status = 'attention';
      }
    }
    return member;
  }

  // ========== 农历转换 (简化版) ==========
  // 农历数据表 1900-2100
  const lunarInfo = [
    0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,
    0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,
    0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,
    0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d9,0x0c950,
    0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,
    0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x064b0,0x168b6,0x0da20,0x26630,0x15540,
    0x0ab54,0x04b60,0x0a4d0,0x0c260,0x0d260,0x0ea30,0x0d6e0,0x0c2e0,0x12c60,0x0a360,
    0x0a5d0,0x094d0,0x0a4d0,0x0d250,0x0d540,0x0b550,0x056a0,0x1a4a6,0x0a250,0x0b520,
    0x05b60,0x0a4b0,0x09350,0x0a950,0x1b550,0x056a0,0x0a5d0,0x052d0,0x0d2a0,0x0a5d0,
    0x0b5d0,0x06b20,0x06d50,0x1a5b0,0x02b60,0x097d0,0x092d0,0x0b550,0x0a4d0,0x0b550,
    0x15356,0x04da0,0x0a5b0,0x064b0,0x16b50,0x0aa50,0x0a2a0,0x0d250,0x0d2a0,0x0d520,
    0x0b540,0x0b6a0,0x1ab54,0x0a250,0x06d20,0x0aaa0,0x07550,0x05b20,0x0b560,0x0a4a0,
    0x0a4b0,0x0aa50,0x1b5b0,0x04d20,0x0b540,0x05b60,0x15540,0x0a2a0,0x0a4b0,0x0b550,
    0x14977,0x04970,0x0a4b0,0x0a4d0,0x0a950,0x0d4a0,0x1aa50,0x1ad50,0x04b60,0x0a5d0,
    0x092d0,0x0a2a0,0x0b550,0x06b20,0x06d50,0x1ab54,0x0a250,0x02d20,0x0d520,0x0b540,
    0x0b6a0,0x12c60,0x09570,0x056a0,0x0a4d0,0x0aa50,0x1a4a6,0x0a250,0x0d250,0x1aa50,
    0x1b550,0x056a0,0x0a5d0,0x052d0,0x0d2a0,0x0a5d0,0x0b5d0,0x0a6a0,0x056d0,0x04ae0,
    0x0a5b0,0x0b550,0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,
    0x052f2,0x04970,0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,
    0x1c8d9,0x0c950,0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,
    0x0a950,0x0b557,0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x064b0,0x16b50,0x0da20
  ];

  function _lunarYearDays(y) {
    let sum = 348;
    for (let i = 0x8000; i > 0x8; i >>= 1) {
      sum += (lunarInfo[y - 1900] & i) ? 1 : 0;
    }
    return sum + _leapDays(y);
  }

  function _leapMonth(y) { return lunarInfo[y - 1900] & 0xf; }
  function _leapDays(y) {
    if (_leapMonth(y)) return (lunarInfo[y - 1900] & 0x10000) ? 30 : 29;
    return 0;
  }

  function _monthDays(y, m) {
    return (lunarInfo[y - 1900] & (0x10000 >> m)) ? 30 : 29;
  }

  function solarToLunar(year, month, day) {
    const baseDate = new Date(1900, 0, 31); // 1900-01-31 = 农历1900正月初一
    let offset = Math.floor((new Date(year, month - 1, day) - baseDate) / 86400000);
    let y, temp = 0, i;
    for (i = 1900; i < 2100 && offset > 0; i++) {
      temp = _lunarYearDays(i);
      offset -= temp;
    }
    if (offset < 0) { offset += temp; i--; }
    y = i;

    const leap = _leapMonth(y);
    let isLeap = false;
    for (i = 1; i < 13 && offset > 0; i++) {
      if (leap > 0 && i === leap + 1 && !isLeap) {
        i--; isLeap = true; temp = _leapDays(y);
      } else {
        temp = _monthDays(y, i);
      }
      if (isLeap && i === leap + 1) isLeap = false;
      offset -= temp;
    }
    if (offset === 0 && leap > 0 && i === leap + 1) {
      if (isLeap) { isLeap = false; } else { isLeap = true; i--; }
    }
    if (offset < 0) { offset += temp; i--; }
    return { year: y, month: i, day: offset + 1, isLeap: isLeap };
  }

  // 将农历生日转为今年的公历日期
  function lunarToSolarThisYear(lunarStr) {
    // lunarStr 格式: "MM-DD" 如 "08-15"
    const parts = lunarStr.split('-');
    if (parts.length < 2) return null;
    const lm = parseInt(parts[0]);
    const ld = parseInt(parts[1]);
    const now = new Date();
    // 尝试今年
    let result = _lunarToSolar(now.getFullYear(), lm, ld, false);
    if (result) return result;
    // 尝试明年
    result = _lunarToSolar(now.getFullYear() + 1, lm, ld, false);
    return result;
  }

  function _lunarToSolar(ly, lm, ld, isLeap) {
    let offset = 0;
    const baseDate = new Date(1900, 0, 31);
    let i, temp;
    for (i = 1900; i < ly; i++) {
      offset += _lunarYearDays(i);
    }
    const leap = _leapMonth(ly);
    let leapFlag = false;
    for (i = 1; i < lm; i++) {
      if (leap > 0 && i === leap + 1 && !leapFlag) {
        i--; leapFlag = true; temp = _leapDays(ly);
      } else {
        temp = _monthDays(ly, i);
      }
      if (leapFlag && i === leap + 1) leapFlag = false;
      offset += temp;
    }
    offset += ld - 1;

    const result = new Date(baseDate);
    result.setDate(result.getDate() + offset);
    return { month: result.getMonth() + 1, day: result.getDate() };
  }

  // ========== HTML 转义 ==========
  function esc(str) {
    if (str == null) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ========== 生成头像首字 ==========
  function getAvatarText(name) {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  }

  // 头像背景色 (根据名字hash)
  function getAvatarColor(name) {
    if (!name) return 'var(--primary-light)';
    const colors = [
      '#F5B7B1', '#F9E79F', '#AED6F1', '#A2D9A2', '#D7BDE2',
      '#F5CBA7', '#A3E4D7', '#FAD7A0', '#D2B4DE', '#AED6F1'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  return {
    today, toDateStr, parseDate, formatDate, formatDateTime, friendlyDate,
    daysSince, daysUntil, daysBetween,
    getZodiac, getZodiacEmoji, getAge, getAgeGroup,
    getBirthdayReminder, getMilestoneReminder, getChurnStatus,
    getLevelTag, getStatusTag, autoUpdateStatus,
    solarToLunar, lunarToSolarThisYear,
    esc, getAvatarText, getAvatarColor
  };
})();
