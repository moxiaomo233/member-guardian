/**
 * Views - 视图渲染层
 * 负责 dashboard / members / detail / form / reminders / settings 等所有页面渲染
 */
const Views = (function() {

  // ========== 仪表盘 ==========
  function renderDashboard(container) {
    const todos = Store.getTodoList();
    const stats = Store.getStats('week');
    const settings = Store.getSettings();
    const todayStr = Utils.today();
    const todayInteractions = Store.getTodayInteractions();
    const now = new Date();
    const hour = now.getHours();
    let greeting = '晚上好';
    if (hour < 6) greeting = '夜深了';
    else if (hour < 11) greeting = '早上好';
    else if (hour < 13) greeting = '中午好';
    else if (hour < 18) greeting = '下午好';

    const weekday = ['日','一','二','三','四','五','六'][now.getDay()];

    // 分类提醒
    const birthdays = todos.filter(t => t.type === 'birthday');
    const milestones = todos.filter(t => t.type === 'milestone');
    const customs = todos.filter(t => t.type === 'custom');
    const churns = todos.filter(t => t.type === 'churn');
    const followups = todos.filter(t => t.type === 'followup');
    const promises = todos.filter(t => t.type === 'promise');

    let html = '';

    // Hero区
    html += `
      <div class="dash-hero">
        <div class="greeting">${greeting}，主播</div>
        <div class="date-text">${now.getMonth()+1}月${now.getDate()}日 · 周${weekday}</div>
        <div class="summary">
          <span>🎂 ${birthdays.length} 人生日</span>
          <span>⏰ ${todos.length} 项待办</span>
          <span>👥 共 ${stats.totalMembers} 位会员</span>
        </div>
      </div>
    `;

    // 今日提醒区
    if (todos.length === 0) {
      html += `
        <div class="card text-center">
          <div style="font-size:32px;margin-bottom:8px;">🌸</div>
          <p class="text-muted">今天一切就绪，没有待处理事项</p>
          <p class="text-muted text-sm mt-8">可以去关心一下老朋友啦～</p>
        </div>
      `;
    } else {
      html += `<div class="section-title"><span>今日提醒 (${todos.length})</span></div>`;

      // 生日
      birthdays.forEach(t => {
        html += `<div class="remind-banner birthday" onclick="App.openMember('${t.memberId}')">
          <div class="rb-icon">🎂</div>
          <div class="rb-text">
            <div class="rb-title">${t.title} - ${Utils.esc(t.memberName)}</div>
            <div class="rb-sub">${t.sub}</div>
          </div>
        </div>`;
      });

      // 里程碑
      milestones.forEach(t => {
        html += `<div class="remind-banner milestone" onclick="App.openMember('${t.memberId}')">
          <div class="rb-icon">🎉</div>
          <div class="rb-text">
            <div class="rb-title">${t.title} - ${Utils.esc(t.memberName)}</div>
            <div class="rb-sub">${t.sub}</div>
          </div>
        </div>`;
      });

      // 自定义约定
      customs.forEach(t => {
        html += `<div class="remind-banner todo" onclick="App.openMember('${t.memberId}')">
          <div class="rb-icon">📌</div>
          <div class="rb-text">
            <div class="rb-title">${Utils.esc(t.title)}</div>
            <div class="rb-sub">${Utils.esc(t.memberName)} · ${t.sub}</div>
          </div>
        </div>`;
      });

      // 流失预警
      churns.forEach(t => {
        html += `<div class="remind-banner churn" onclick="App.openMember('${t.memberId}')">
          <div class="rb-icon">${t.urgent ? '🔴' : '🟡'}</div>
          <div class="rb-text">
            <div class="rb-title">${Utils.esc(t.title)}</div>
            <div class="rb-sub">${t.sub}</div>
          </div>
        </div>`;
      });

      // 跟进话题
      if (followups.length > 0) {
        html += `<div class="section-title"><span>话题跟进 (${followups.length})</span></div>`;
        followups.forEach(t => {
          html += `<div class="remind-banner todo" onclick="App.openMember('${t.memberId}')">
            <div class="rb-icon">💬</div>
            <div class="rb-text">
              <div class="rb-title">${Utils.esc(t.title)}</div>
              <div class="rb-sub">${Utils.esc(t.memberName)}</div>
            </div>
          </div>`;
        });
      }

      // 承诺事项
      if (promises.length > 0) {
        html += `<div class="section-title"><span>待兑现承诺 (${promises.length})</span></div>`;
        promises.forEach(t => {
          html += `<div class="remind-banner todo" onclick="App.openMember('${t.memberId}')">
            <div class="rb-icon">🤝</div>
            <div class="rb-text">
              <div class="rb-title">${Utils.esc(t.title)}</div>
              <div class="rb-sub">${Utils.esc(t.memberName)}</div>
            </div>
          </div>`;
        });
      }
    }

    // 快速入口
    html += `<div class="section-title"><span>快速操作</span></div>`;
    html += `<div class="quick-grid">
      <div class="quick-item" onclick="App.navigate('add')">
        <div class="qi-icon" style="background:#FCE4EC;">📝</div>
        <div class="qi-label">记互动</div>
      </div>
      <div class="quick-item" onclick="App.navigate('members')">
        <div class="qi-icon" style="background:#E8F5E9;">👥</div>
        <div class="qi-label">看会员</div>
      </div>
      <div class="quick-item" onclick="App.navigate('reminders')">
        <div class="qi-icon" style="background:#FFF3E0;">📋</div>
        <div class="qi-label">待办</div>
      </div>
      <div class="quick-item" onclick="App.navigate('settings')">
        <div class="qi-icon" style="background:#E3F2FD;">📊</div>
        <div class="qi-label">统计</div>
      </div>
    </div>`;

    // 今日已记录的互动
    if (todayInteractions.length > 0) {
      html += `<div class="section-title"><span>今日已记录 (${todayInteractions.length})</span></div>`;
      todayInteractions.forEach(item => {
        const m = item.member;
        const l = item.log;
        html += `<div class="list-item" onclick="App.openMember('${m.id}')">
          <div class="avatar" style="background:${Utils.getAvatarColor(m.nickname)};">${Utils.getAvatarText(m.nickname)}</div>
          <div class="list-item-info">
            <div class="list-item-name">${Utils.esc(m.nickname)}</div>
            <div class="list-item-desc">${Utils.esc(l.summary || '无内容摘要')}</div>
          </div>
          <div class="list-item-right">
            <span class="text-xs text-muted">${l.mood || ''} ${moodEmoji(l.mood)}</span>
          </div>
        </div>`;
      });
    }

    // 本周统计
    html += `<div class="section-title"><span>本周统计</span></div>`;
    html += `<div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-value">${stats.activeMembers}</div>
        <div class="stat-label">互动会员</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💬</div>
        <div class="stat-value">${stats.interactionCount}</div>
        <div class="stat-label">互动次数</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🎁</div>
        <div class="stat-value">¥${stats.giftTotal}</div>
        <div class="stat-label">礼物收入 (${stats.giftCount || 0}笔)</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🆕</div>
        <div class="stat-value">${stats.newMembers}</div>
        <div class="stat-label">新增会员</div>
      </div>
    </div>`;

    // 互动频率排名
    if (stats.freqRank.length > 0) {
      html += `<div class="section-title"><span>本周互动排行</span></div>`;
      html += `<div class="card"><div class="rank-list">`;
      stats.freqRank.slice(0, 5).forEach((item, idx) => {
        const numCls = idx === 0 ? 'top1' : idx === 1 ? 'top2' : idx === 2 ? 'top3' : 'other';
        html += `<div class="rank-item" onclick="App.openMember('${item.id}')">
          <div class="rank-num ${numCls}">${idx + 1}</div>
          <div class="list-item-info">
            <div class="list-item-name">${Utils.esc(item.name)}</div>
            <div class="list-item-desc">互动 ${item.count} 次</div>
          </div>
          <div class="text-sm text-muted">${levelEmoji(item.level)}</div>
        </div>`;
      });
      html += `</div></div>`;
    }

    // 本周礼物排行
    if (stats.giftRank && stats.giftRank.length > 0) {
      html += `<div class="section-title"><span>本周礼物排行</span></div>`;
      html += `<div class="card"><div class="rank-list">`;
      stats.giftRank.slice(0, 5).forEach((item, idx) => {
        const numCls = idx === 0 ? 'top1' : idx === 1 ? 'top2' : idx === 2 ? 'top3' : 'other';
        html += `<div class="rank-item" onclick="App.openMember('${item.id}')">
          <div class="rank-num ${numCls}">${idx + 1}</div>
          <div class="list-item-info">
            <div class="list-item-name">${Utils.esc(item.name)}</div>
            <div class="list-item-desc">${item.count}笔礼物</div>
          </div>
          <div class="text-sm" style="color:var(--primary);font-weight:600;">¥${item.total}</div>
        </div>`;
      });
      html += `</div></div>`;
    }

    container.innerHTML = html;
  }

  function moodEmoji(mood) {
    const map = { '开心':'😊','一般':'😐','低落':'😢','烦躁':'😤','兴奋':'🤩' };
    return map[mood] || '';
  }

  function levelEmoji(level) {
    const map = { core:'⭐', active:'🌟', silent:'🌙' };
    return map[level] || '';
  }

  // ========== 会员列表 ==========
  function renderMembers(container, filterLevel) {
    let members = Store.getAllMembers();
    // 自动更新流失状态
    members = members.map(m => Utils.autoUpdateStatus(m));
    members.forEach(m => Store.saveMember(m));

    let html = '';

    // 筛选标签
    html += `<div class="segment mb-12">`;
    html += `<button class="${!filterLevel ? 'active' : ''}" onclick="App.navigate('members')">全部</button>`;
    html += `<button class="${filterLevel === 'core' ? 'active' : ''}" onclick="App.setMemberFilter('core')">核心</button>`;
    html += `<button class="${filterLevel === 'active' ? 'active' : ''}" onclick="App.setMemberFilter('active')">活跃</button>`;
    html += `<button class="${filterLevel === 'silent' ? 'active' : ''}" onclick="App.setMemberFilter('silent')">沉默</button>`;
    html += `</div>`;

    if (filterLevel) {
      members = members.filter(m => m.level === filterLevel);
    }

    if (members.length === 0) {
      html += `<div class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
        <p>还没有会员，点击 + 添加第一位吧</p>
      </div>`;
    } else {
      members.forEach(m => {
        const levelTag = Utils.getLevelTag(m.level);
        const statusTag = Utils.getStatusTag(m.status);
        const churn = m.lastInteraction ? Utils.daysSince(m.lastInteraction) : null;
        let churnBadge = '';
        if (churn !== null && churn >= 7) {
          churnBadge = `<span class="text-xs" style="color:${churn >= 14 ? 'var(--danger)' : 'var(--warning)'};">${churn}天未互动</span>`;
        }
        html += `<div class="list-item" onclick="App.openMember('${m.id}')">
          <div class="avatar" style="background:${Utils.getAvatarColor(m.nickname)};">${Utils.getAvatarText(m.nickname)}</div>
          <div class="list-item-info">
            <div class="list-item-name">${Utils.esc(m.nickname)} ${m.aliasName ? '<span class="text-xs text-muted">(' + Utils.esc(m.aliasName) + ')</span>' : ''}</div>
            <div class="list-item-desc">${m.city ? Utils.esc(m.city) + ' · ' : ''}${Utils.esc(levelTag.text)}${m.tags && m.tags.length ? ' · #' + Utils.esc(m.tags[0]) : ''}</div>
          </div>
          <div class="list-item-right">
            ${churnBadge}
            <span class="tag ${statusTag.cls}">${statusTag.text}</span>
          </div>
        </div>`;
      });
    }

    container.innerHTML = html;
  }

  // ========== 会员详情 ==========
  function renderMemberDetail(container, memberId) {
    let m = Store.getMember(memberId);
    if (!m) {
      container.innerHTML = '<div class="empty-state"><p>会员不存在</p></div>';
      return;
    }
    m = Utils.autoUpdateStatus(m);
    Store.saveMember(m);

    const levelTag = Utils.getLevelTag(m.level);
    const statusTag = Utils.getStatusTag(m.status);
    const metDays = m.metDate ? Utils.daysSince(m.metDate) : 0;
    const lastDays = m.lastInteraction ? Utils.daysSince(m.lastInteraction) : null;
    const zodiac = m.zodiac || (m.birthday ? Utils.getZodiac(m.birthday) : '');

    let html = '';

    // 顶部信息
    html += `<div class="profile-header">
      <div class="avatar avatar-xl" style="background:${Utils.getAvatarColor(m.nickname)};">${Utils.getAvatarText(m.nickname)}</div>
      <div class="ph-name">${Utils.esc(m.nickname)}</div>
      <div class="ph-tags">
        <span class="tag ${levelTag.cls}">${levelTag.text}</span>
        <span class="tag ${statusTag.cls}">${statusTag.text}</span>
        ${(m.tags || []).map(t => `<span class="tag tag-custom">${Utils.esc(t)}</span>`).join('')}
      </div>
      <div class="ph-sub">${zodiac ? Utils.getZodiacEmoji(zodiac) + ' ' + zodiac : ''} · ${metDays > 0 ? '相识' + metDays + '天' : ''}</div>
    </div>`;

    // 操作按钮
    html += `<div class="flex gap-8 mb-12">
      <button class="btn btn-primary btn-sm" style="flex:1;" onclick="App.openInteractionLog('${m.id}')">📝 记互动</button>
      <button class="btn btn-soft btn-sm" style="flex:1;" onclick="App.openGiftForm('${m.id}')">🎁 登记礼物</button>
    </div>
    <div class="flex gap-8 mb-12">
      <button class="btn btn-soft btn-sm" style="flex:1;" onclick="App.openEditMember('${m.id}')">✏️ 编辑档案</button>
      <button class="btn btn-outline btn-sm" style="flex:1;" onclick="App.openReminderForm('${m.id}')">⏰ 添加约定</button>
    </div>`;

    // 基础信息
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>基础信息</div>`;
    const fields = [
      ['备注名', m.aliasName], ['真实姓名', m.realName], ['微信号', m.wechatId],
      ['平台/ID', m.platform ? m.platform + (m.platformId ? ' · ' + m.platformId : '') : ''],
      ['相识日期', m.metDate ? Utils.formatDate(m.metDate) + ' (' + metDays + '天前)' : ''],
      ['生日', m.birthday ? Utils.formatDate(m.birthday) : '', m.birthdayLunar ? '农历' + m.birthdayLunar : ''],
      ['年龄', m.age ? m.age + '岁' : Utils.getAge(m.birthday) ? Utils.getAge(m.birthday) + '岁' : ''],
      ['职业', m.occupation], ['城市', m.city],
      ['性格特点', m.personality], ['爱好兴趣', m.hobbies],
      ['喜欢什么', m.likes], ['不喜欢什么', m.dislikes],
      ['口头禅/习惯', m.habits], ['家庭情况', m.familyInfo]
    ];
    fields.forEach(f => {
      if (f[1] || f[2]) {
        html += `<div class="info-row">
          <div class="ir-label">${f[0]}</div>
          <div class="ir-value">${Utils.esc(f[1] || '')}${f[2] ? ' <span class="text-xs text-muted">· ' + Utils.esc(f[2]) + '</span>' : ''}</div>
        </div>`;
      }
    });
    html += `</div>`;

    // 互动备忘（防穿帮系统）
    const notes = m.notes || {};
    const noteSections = [
      { key: 'mySettings', title: '🔑 我说过的设定', placeholder: '记录你跟他说过的事…' },
      { key: 'promises', title: '🤝 我承诺过的事', placeholder: '记录你答应过他的事…' },
      { key: 'landmines', title: '⚠️ 雷区/敏感点', placeholder: '记录不能碰的话题…' },
      { key: 'insideJokes', title: '😄 我们之间的梗', placeholder: '记录你们的暗号/梗…' },
      { key: 'followUpTopics', title: '📌 需要跟进的话题', placeholder: '记录待跟进的话题…' }
    ];

    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>互动备忘（防穿帮系统）</div>
      <p class="text-xs text-muted mb-12">每次开播前翻一翻，确保不会前后矛盾、不会忘记承诺</p>`;
    noteSections.forEach(ns => {
      const items = notes[ns.key] || [];
      html += `<div class="note-section">
        <div class="section-title"><span>${ns.title} ${items.length ? '(' + items.length + ')' : ''}</span></div>`;
      items.forEach(item => {
        html += `<div class="note-item">
          <div class="ni-content">${Utils.esc(item.content)}</div>
          <button class="ni-delete" onclick="App.deleteNote('${m.id}','${ns.key}','${item.id}')">×</button>
        </div>`;
      });
      html += `<div class="note-add-bar">
        <input type="text" placeholder="${ns.placeholder}" id="note-input-${ns.key}"
          onkeypress="if(event.key==='Enter'){App.addNote('${m.id}','${ns.key}')}">
        <button class="btn btn-soft btn-sm" onclick="App.addNote('${m.id}','${ns.key}')">添加</button>
      </div>`;
      html += `</div>`;
    });
    html += `</div>`;

    // 自定义约定提醒
    const reminders = m.customReminders || [];
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>约定提醒 ${reminders.length ? '(' + reminders.length + ')' : ''}</div>`;
    if (reminders.length === 0) {
      html += `<p class="text-xs text-muted">还没有约定事项</p>`;
    }
    reminders.forEach(r => {
      const days = Utils.daysUntil(r.datetime);
      let badge = '';
      if (r.done) badge = `<span class="tag tag-active">已完成</span>`;
      else if (days < 0) badge = `<span class="tag tag-lost">已过期</span>`;
      else if (days === 0) badge = `<span class="tag tag-warning">今天</span>`;
      else badge = `<span class="tag tag-normal">${days}天后</span>`;
      html += `<div class="todo-item ${r.done ? 'done' : ''}">
        <div class="ti-check" onclick="App.toggleReminder('${m.id}','${r.id}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>
        </div>
        <div class="ti-text">
          <div class="ti-title">${Utils.esc(r.content)}</div>
          <div class="ti-sub">${Utils.formatDateTime(r.datetime)}</div>
        </div>
        ${badge}
        <button class="text-muted" onclick="App.deleteReminder('${m.id}','${r.id}')" style="margin-left:4px;">×</button>
      </div>`;
    });
    html += `<button class="btn btn-soft btn-sm btn-block mt-8" onclick="App.openReminderForm('${m.id}')">+ 添加约定</button>`;
    html += `</div>`;

    // 礼物记录
    const giftRecords = Store.getGiftRecords(m.id);
    let giftTotalAll = giftRecords.reduce((s, r) => s + (r.amount || 0), 0);
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>🎁 礼物记录 ${giftRecords.length ? '(' + giftRecords.length + '笔 · 累计¥' + giftTotalAll + ')' : ''}</div>`;
    html += `<button class="btn btn-soft btn-sm btn-block mb-12" onclick="App.openGiftForm('${m.id}')">+ 登记今日礼物</button>`;
    if (giftRecords.length === 0) {
      html += `<p class="text-xs text-muted text-center">还没有礼物记录</p>`;
    }
    giftRecords.forEach(r => {
      html += `<div class="log-entry">
        <div class="le-header">
          <span class="le-date">${Utils.formatDate(r.date)} · ¥${r.amount}</span>
        </div>`;
      if (r.note) {
        html += `<div class="le-body"><p>${Utils.esc(r.note)}</p></div>`;
      }
      html += `<div class="flex gap-8 mt-8">
        <button class="text-xs text-muted" onclick="App.deleteGiftRecord('${m.id}','${r.id}')">删除</button>
      </div></div>`;
    });
    html += `</div>`;

    // 互动日志
    const interactions = m.interactions || [];
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>互动日志 ${interactions.length ? '(' + interactions.length + ')' : ''}</div>`;
    html += `<button class="btn btn-soft btn-sm btn-block mb-12" onclick="App.openInteractionLog('${m.id}')">+ 记录今日互动</button>`;
    if (interactions.length === 0) {
      html += `<p class="text-xs text-muted text-center">还没有互动记录</p>`;
    }
    interactions.forEach(log => {
      html += renderLogEntry(log, m.id);
    });
    html += `</div>`;

    // 底部操作
    html += `<div class="card">
      <button class="btn btn-outline btn-sm btn-block" onclick="App.confirmDelete('${m.id}')">🗑️ 删除该会员</button>
    </div>`;

    container.innerHTML = html;
  }

  function renderLogEntry(log, memberId) {
    let html = `<div class="log-entry">
      <div class="le-header">
        <span class="le-date">${Utils.formatDate(log.date)} · ${Utils.esc(log.duration || '')}</span>
        <span class="le-mood">${moodEmoji(log.mood)} ${Utils.esc(log.mood || '')}</span>
      </div>`;
    if (log.summary) html += `<div class="le-body"><p>${Utils.esc(log.summary)}</p></div>`;
    if (log.importantThings) html += `<div class="le-body"><span class="le-label">重要的事：</span><p>${Utils.esc(log.importantThings)}</p></div>`;
    if (log.nextFollowUp && !log.followUpDone) {
      html += `<div class="le-followup">📌 待跟进：${Utils.esc(log.nextFollowUp)}</div>`;
    }
    if (log.myNotes) {
      html += `<div class="le-body mt-8"><span class="le-label">我的备注：</span><p>${Utils.esc(log.myNotes)}</p></div>`;
    }
    html += `<div class="flex gap-8 mt-8">
      <button class="text-xs text-muted" onclick="App.deleteInteraction('${memberId}','${log.id}')">删除</button>`;
    if (log.nextFollowUp && !log.followUpDone) {
      html += `<button class="text-xs" style="color:var(--success);" onclick="App.markFollowUpDone('${memberId}','${log.id}')">标记跟进完成</button>`;
    }
    html += `</div></div>`;
    return html;
  }

  // ========== 会员表单 ==========
  function renderMemberForm(container, memberId) {
    const m = memberId ? Store.getMember(memberId) : null;
    const isEdit = !!m;
    const data = m || {};

    let html = '';
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>基础信息</div>
      <div class="form-group">
        <label class="form-label">昵称/网名 <span class="required">*</span></label>
        <input class="form-input" id="f-nickname" value="${Utils.esc(data.nickname || '')}" placeholder="他在直播间的昵称">
      </div>
      <div class="form-group">
        <label class="form-label">备注名（自己用的）</label>
        <input class="form-input" id="f-aliasName" value="${Utils.esc(data.aliasName || '')}" placeholder="方便自己识别的名字">
      </div>
      <div class="form-group">
        <label class="form-label">真实姓名</label>
        <input class="form-input" id="f-realName" value="${Utils.esc(data.realName || '')}" placeholder="如果知道的话">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">所在平台</label>
          <select class="form-select" id="f-platform">
            ${['抖音','B站','快手','小红书','微信视频号','其他'].map(p => `<option value="${p}" ${data.platform === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">平台ID</label>
          <input class="form-input" id="f-platformId" value="${Utils.esc(data.platformId || '')}" placeholder="他的ID">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">微信号</label>
        <input class="form-input" id="f-wechatId" value="${Utils.esc(data.wechatId || '')}" placeholder="他的微信号">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">相识日期</label>
          <input type="date" class="form-input" id="f-metDate" value="${data.metDate || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">生日（公历）</label>
          <input type="date" class="form-input" id="f-birthday" value="${data.birthday || ''}" onchange="document.getElementById('f-zodiac').value=Utils.getZodiac(this.value);document.getElementById('f-zodiacPreview').textContent=Utils.getZodiac(this.value)?('星座：'+Utils.getZodiac(this.value)):''">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">农历生日（可选）</label>
        <input class="form-input" id="f-birthdayLunar" value="${Utils.esc(data.birthdayLunar || '')}" placeholder="格式：08-15（农历八月十五）">
        <div class="form-hint">系统会自动转换为公历日期提醒</div>
      </div>
      <div class="form-group" id="f-zodiacPreview" style="color:var(--text-secondary);font-size:13px;">
        ${data.birthday ? '星座：' + (data.zodiac || Utils.getZodiac(data.birthday)) : ''}
      </div>
    </div>`;

    // 个人画像
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>个人画像</div>
      <div class="form-group">
        <label class="form-label">职业</label>
        <input class="form-input" id="f-occupation" value="${Utils.esc(data.occupation || '')}" placeholder="他说过的工作">
      </div>
      <div class="form-group">
        <label class="form-label">所在城市</label>
        <input class="form-input" id="f-city" value="${Utils.esc(data.city || '')}" placeholder="城市">
      </div>
      <div class="form-group">
        <label class="form-label">年龄/年龄段</label>
        <input class="form-input" id="f-age" value="${Utils.esc(data.age || '')}" placeholder="如：25 或 30-35">
      </div>
      <div class="form-group">
        <label class="form-label">性格特点</label>
        <textarea class="form-textarea" id="f-personality" placeholder="如：温柔理性型、活泼开朗、内向慢热">${Utils.esc(data.personality || '')}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">爱好/兴趣</label>
        <textarea class="form-textarea" id="f-hobbies" placeholder="如：天文摄影、徒步、打游戏">${Utils.esc(data.hobbies || '')}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">喜欢什么</label>
        <textarea class="form-textarea" id="f-likes" placeholder="喜欢的游戏、歌、食物等">${Utils.esc(data.likes || '')}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">不喜欢什么（雷区）</label>
        <textarea class="form-textarea" id="f-dislikes" placeholder="雷区、敏感话题">${Utils.esc(data.dislikes || '')}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">特殊习惯/口头禅</label>
        <input class="form-input" id="f-habits" value="${Utils.esc(data.habits || '')}" placeholder='如：总说"挺好的"'>
      </div>
      <div class="form-group">
        <label class="form-label">家庭情况</label>
        <textarea class="form-textarea" id="f-familyInfo" placeholder="如果他提过的话">${Utils.esc(data.familyInfo || '')}</textarea>
      </div>
    </div>`;

    // 会员分级
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>会员分级</div>
      <div class="form-group">
        <label class="form-label">会员等级</label>
        <div class="chip-group" id="f-level">
          ${[['core','核心会员'],['active','活跃会员'],['silent','沉默会员']].map(([v,l]) => `<button class="chip ${(data.level||'active')===v?'active':''}" data-val="${v}" onclick="App.selectChip('f-level',this)">${l}</button>`).join('')}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">自定义标签</label>
        <div class="tag-input-wrapper" id="f-tags-wrapper">
          ${(data.tags||[]).map((t,i) => `<span class="tag-pill">${Utils.esc(t)}<span class="tag-remove" onclick="App.removeTag(this,${i})">×</span></span>`).join('')}
          <input type="text" id="f-tags-input" placeholder="输入后回车添加" onkeypress="if(event.key==='Enter'){event.preventDefault();App.addTag('f-tags-wrapper',this)}">
        </div>
        <div class="form-hint">建议标签：爱撒娇型、礼物型、需要多互动型、深夜型、话痨型…</div>
      </div>
      <div class="form-group">
        <label class="form-label">会员状态</label>
        <div class="chip-group" id="f-status">
          ${[['maintaining','正常维护中'],['attention','需要关注'],['warning','流失预警'],['lost','已流失']].map(([v,l]) => `<button class="chip ${(data.status||'maintaining')===v?'active':''}" data-val="${v}" onclick="App.selectChip('f-status',this)">${l}</button>`).join('')}
        </div>
      </div>
    </div>`;

    // 提交按钮
    html += `<div class="flex gap-8 mb-12">
      <button class="btn btn-outline" style="flex:1;" onclick="App.navigate(${isEdit ? `'detail','${memberId}'` : `'members'`})">取消</button>
      <button class="btn btn-primary" style="flex:2;" onclick="App.saveMemberForm(${isEdit ? `'${memberId}'` : 'null'})">保存</button>
    </div>`;

    container.innerHTML = html;

    // 隐藏zodiac字段
    const zodiacInput = document.createElement('input');
    zodiacInput.type = 'hidden';
    zodiacInput.id = 'f-zodiac';
    zodiacInput.value = data.zodiac || (data.birthday ? Utils.getZodiac(data.birthday) : '');
    container.appendChild(zodiacInput);
  }

  // ========== 互动日志表单 ==========
  function renderInteractionLogForm(container, memberId) {
    const m = Store.getMember(memberId);
    if (!m) { container.innerHTML = '<p>会员不存在</p>'; return; }
    let html = '';
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>记录互动 - ${Utils.esc(m.nickname)}</div>
      <div class="form-group">
        <label class="form-label">日期</label>
        <input type="date" class="form-input" id="log-date" value="${Utils.today()}">
      </div>
      <div class="form-group">
        <label class="form-label">互动时长</label>
        <input class="form-input" id="log-duration" placeholder="如：30分钟、1小时" list="duration-list">
        <datalist id="duration-list">
          <option value="10分钟"><option value="20分钟"><option value="30分钟"><option value="45分钟"><option value="1小时">
        </datalist>
      </div>
      <div class="form-group">
        <label class="form-label">今天聊了什么</label>
        <textarea class="form-textarea" id="log-summary" placeholder="几句话概括内容" autofocus></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">他说了什么重要的事</label>
        <textarea class="form-textarea" id="log-important" placeholder="如：他说最近在找工作、他说他生病了"></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">他的情绪状态</label>
        <div class="chip-group" id="log-mood">
          ${[['开心','😊'],['一般','😐'],['低落','😢'],['烦躁','😤'],['兴奋','🤩']].map(([v,e]) => `<button class="chip" data-val="${v}" onclick="App.selectChip('log-mood',this)">${e} ${v}</button>`).join('')}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">下次需要跟进的事</label>
        <input class="form-input" id="log-followup" placeholder="如：下周问他面试结果">
        <div class="form-hint">会自动同步到待办列表</div>
      </div>
      <div class="form-group">
        <label class="form-label">我的感受/备注（可选）</label>
        <textarea class="form-textarea" id="log-notes" placeholder="自己用的"></textarea>
      </div>
      <div class="flex gap-8">
        <button class="btn btn-outline" style="flex:1;" onclick="App.openMember('${memberId}')">取消</button>
        <button class="btn btn-primary" style="flex:2;" onclick="App.saveInteraction('${memberId}')">保存</button>
      </div>
    </div>`;
    container.innerHTML = html;
  }

  // ========== 提醒/待办页 ==========
  function renderReminders(container) {
    const todos = Store.getTodoList();
    const careLog = Store.getCareLog();
    const settings = Store.getSettings();

    let html = '';

    // 主动关怀入口
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>主动关怀</div>
      <p class="text-xs text-muted mb-8">记录你主动给会员发消息的情况</p>
      <button class="btn btn-soft btn-sm btn-block" onclick="App.openCareLogForm()">+ 记录关怀</button>
    </div>`;

    // 待办列表
    if (todos.length === 0) {
      html += `<div class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
        <p>全部搞定！没有待处理事项</p>
      </div>`;
    } else {
      const groups = {
        birthday: { title: '🎂 生日提醒', items: [] },
        milestone: { title: '🎉 相识里程碑', items: [] },
        custom: { title: '📌 约定事项', items: [] },
        churn: { title: '⚠️ 流失预警', items: [] },
        followup: { title: '💬 话题跟进', items: [] },
        promise: { title: '🤝 待兑现承诺', items: [] }
      };
      todos.forEach(t => { if (groups[t.type]) groups[t.type].items.push(t); });

      Object.values(groups).forEach(g => {
        if (g.items.length === 0) return;
        html += `<div class="section-title"><span>${g.title} (${g.items.length})</span></div>`;
        g.items.forEach(t => {
          const urgentCls = t.urgent ? 'churn' : 'todo';
          let action = '';
          if (t.type === 'custom' || t.type === 'followup' || t.type === 'promise') {
            action = `<button class="ti-action" onclick="App.openMember('${t.memberId}')">查看</button>`;
          } else {
            action = `<button class="ti-action" onclick="App.openMember('${t.memberId}')">查看</button>`;
          }
          html += `<div class="todo-item">
            <div class="ti-check" style="${t.urgent ? 'border-color:var(--danger);' : ''}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>
            </div>
            <div class="ti-text">
              <div class="ti-title">${Utils.esc(t.title)}</div>
              <div class="ti-sub">${Utils.esc(t.memberName)} · ${Utils.esc(t.sub || '')}</div>
            </div>
            ${action}
          </div>`;
        });
      });
    }

    // 关怀记录
    if (careLog.length > 0) {
      html += `<div class="section-title"><span>主动关怀记录</span></div>`;
      careLog.forEach(c => {
        html += `<div class="card">
          <div class="flex-between">
            <span class="text-sm" style="font-weight:600;">${Utils.esc(c.memberName)}</span>
            <span class="text-xs text-muted">${Utils.friendlyDate(c.date)}</span>
          </div>
          <div class="text-sm mt-8"><span class="text-muted">我发了：</span>${Utils.esc(c.whatISent)}</div>
          ${c.response ? `<div class="text-sm mt-8"><span class="text-muted">他回了：</span>${Utils.esc(c.response)}</div>` : ''}
          ${c.note ? `<div class="text-sm mt-8 text-muted">${Utils.esc(c.note)}</div>` : ''}
        </div>`;
      });
    }

    container.innerHTML = html;
  }

  // ========== 设置页 ==========
  function renderSettings(container) {
    const settings = Store.getSettings();
    let html = '';

    // 流失预警设置
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>流失预警</div>
      <div class="setting-row">
        <div>
          <div class="sr-label">标黄天数</div>
          <div class="sr-desc">超过这么多天没互动，标记为需要关注</div>
        </div>
        <input type="number" class="form-input" style="width:80px;text-align:center;" id="set-churnYellow" value="${settings.churnYellowDays}" onchange="App.updateSetting('churnYellowDays',this.value)">
      </div>
      <div class="setting-row">
        <div>
          <div class="sr-label">标红天数</div>
          <div class="sr-desc">超过这么多天没互动，标记为流失预警</div>
        </div>
        <input type="number" class="form-input" style="width:80px;text-align:center;" id="set-churnRed" value="${settings.churnRedDays}" onchange="App.updateSetting('churnRedDays',this.value)">
      </div>
    </div>`;

    // 提醒天数设置
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>提醒设置</div>
      <div class="setting-row">
        <div>
          <div class="sr-label">生日提前提醒</div>
          <div class="sr-desc">提前多少天提醒生日</div>
        </div>
        <input type="number" class="form-input" style="width:80px;text-align:center;" id="set-birthdayRemind" value="${settings.birthdayRemindDays}" onchange="App.updateSetting('birthdayRemindDays',this.value)">
      </div>
      <div class="setting-row">
        <div>
          <div class="sr-label">里程碑提前提醒</div>
          <div class="sr-desc">提前多少天提醒相识里程碑</div>
        </div>
        <input type="number" class="form-input" style="width:80px;text-align:center;" id="set-milestoneRemind" value="${settings.milestoneRemindDays}" onchange="App.updateSetting('milestoneRemindDays',this.value)">
      </div>
    </div>`;

    // 里程碑管理
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>相识里程碑节点</div>
      <p class="text-xs text-muted mb-12">勾选的节点会自动提醒</p>`;
    const allMilestones = [
      { type: 'week1', label: '相识1周' }, { type: 'week2', label: '相识2周' },
      { type: 'month1', label: '相识1个月' }, { type: 'month2', label: '相识2个月' },
      { type: 'month3', label: '相识3个月' }, { type: 'day100', label: '相识100天' },
      { type: 'halfYear', label: '相识半年' }, { type: 'year1', label: '相识1年' },
      { type: 'year2', label: '相识2年' }, { type: 'yearly', label: '每年周年' }
    ];
    const enabledTypes = (settings.customMilestones || []).map(m => m.type);
    allMilestones.forEach(ms => {
      const enabled = enabledTypes.includes(ms.type);
      html += `<div class="setting-row">
        <div class="sr-label">${ms.label}</div>
        <label style="position:relative;display:inline-block;width:44px;height:24px;">
          <input type="checkbox" ${enabled ? 'checked' : ''} onchange="App.toggleMilestone('${ms.type}','${ms.label}',this.checked)" style="opacity:0;width:100%;height:100%;margin:0;cursor:pointer;">
          <span style="position:absolute;top:0;left:0;right:0;bottom:0;background:${enabled?'var(--primary)':'var(--border)'};border-radius:12px;transition:0.2s;pointer-events:none;"></span>
          <span style="position:absolute;top:2px;left:${enabled?'22px':'2px'};width:20px;height:20px;background:#fff;border-radius:50%;transition:0.2s;pointer-events:none;box-shadow:var(--shadow-sm);"></span>
        </label>
      </div>`;
    });
    html += `</div>`;

    // 统计概览
    const weekStats = Store.getStats('week');
    const monthStats = Store.getStats('month');
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>统计概览</div>
      <div class="section-title"><span>本周</span></div>
      <div class="stat-grid">
        <div class="stat-card"><div class="stat-value">${weekStats.activeMembers}</div><div class="stat-label">互动会员</div></div>
        <div class="stat-card"><div class="stat-value">${weekStats.interactionCount}</div><div class="stat-label">互动次数</div></div>
        <div class="stat-card"><div class="stat-value">¥${weekStats.giftTotal}</div><div class="stat-label">礼物收入 (${weekStats.giftCount||0}笔)</div></div>
        <div class="stat-card"><div class="stat-value">${weekStats.newMembers}</div><div class="stat-label">新增会员</div></div>
      </div>
      <div class="section-title"><span>本月</span></div>
      <div class="stat-grid">
        <div class="stat-card"><div class="stat-value">${monthStats.activeMembers}</div><div class="stat-label">互动会员</div></div>
        <div class="stat-card"><div class="stat-value">${monthStats.interactionCount}</div><div class="stat-label">互动次数</div></div>
        <div class="stat-card"><div class="stat-value">¥${monthStats.giftTotal}</div><div class="stat-label">礼物收入 (${monthStats.giftCount||0}笔)</div></div>
        <div class="stat-card"><div class="stat-value">${monthStats.newMembers}</div><div class="stat-label">新增会员</div></div>
      </div>
      <div class="section-title"><span>本月互动频率 TOP5</span></div>
      <div class="rank-list">`;
    if (monthStats.freqRank.length === 0) {
      html += `<p class="text-xs text-muted">暂无数据</p>`;
    }
    monthStats.freqRank.slice(0, 5).forEach((item, idx) => {
      const numCls = idx === 0 ? 'top1' : idx === 1 ? 'top2' : idx === 2 ? 'top3' : 'other';
      html += `<div class="rank-item" onclick="App.openMember('${item.id}')">
        <div class="rank-num ${numCls}">${idx + 1}</div>
        <div class="list-item-info">
          <div class="list-item-name">${Utils.esc(item.name)}</div>
          <div class="list-item-desc">互动 ${item.count} 次</div>
        </div>
      </div>`;
    });
    html += `</div>`;
    // 本月礼物排行
    if (monthStats.giftRank && monthStats.giftRank.length > 0) {
      html += `<div class="section-title"><span>本月礼物金额 TOP5</span></div>
      <div class="rank-list">`;
      monthStats.giftRank.slice(0, 5).forEach((item, idx) => {
        const numCls = idx === 0 ? 'top1' : idx === 1 ? 'top2' : idx === 2 ? 'top3' : 'other';
        html += `<div class="rank-item" onclick="App.openMember('${item.id}')">
          <div class="rank-num ${numCls}">${idx + 1}</div>
          <div class="list-item-info">
            <div class="list-item-name">${Utils.esc(item.name)}</div>
            <div class="list-item-desc">${item.count}笔 · ¥${item.total}</div>
          </div>
          <div class="text-sm" style="color:var(--primary);font-weight:600;">¥${item.total}</div>
        </div>`;
      });
      html += `</div>`;
    }
    html += `</div>`;

    // 数据管理
    html += `<div class="card">
      <div class="card-title"><span class="icon-dot"></span>数据管理</div>
      <button class="btn btn-soft btn-sm btn-block mb-8" onclick="App.exportData()">📤 导出数据备份</button>
      <button class="btn btn-soft btn-sm btn-block mb-8" onclick="App.importData()">📥 导入数据</button>
      <button class="btn btn-outline btn-sm btn-block" onclick="App.clearAllData()">🗑️ 清空所有数据</button>
    </div>`;

    html += `<div class="card text-center">
      <p class="text-xs text-muted">会员守护 · 直播会员维护工具</p>
      <p class="text-xs text-muted mt-8">让每个会员都感受到被记得、被在乎</p>
    </div>`;

    container.innerHTML = html;
  }

  // ========== 搜索结果 ==========
  function renderSearchResults(container, query) {
    const results = Store.search(query);
    let html = '';
    if (results.length === 0) {
      html = `<div class="empty-state"><p>没有找到相关会员</p></div>`;
    } else {
      results.forEach(m => {
        const levelTag = Utils.getLevelTag(m.level);
        html += `<div class="list-item" onclick="App.closeSearch();App.openMember('${m.id}')">
          <div class="avatar" style="background:${Utils.getAvatarColor(m.nickname)};">${Utils.getAvatarText(m.nickname)}</div>
          <div class="list-item-info">
            <div class="list-item-name">${Utils.esc(m.nickname)}</div>
            <div class="list-item-desc">${m.city ? Utils.esc(m.city) + ' · ' : ''}${levelTag.text}${m.tags && m.tags.length ? ' · #' + Utils.esc(m.tags[0]) : ''}</div>
          </div>
        </div>`;
      });
    }
    container.innerHTML = html;
  }

  return {
    renderDashboard,
    renderMembers,
    renderMemberDetail,
    renderMemberForm,
    renderInteractionLogForm,
    renderReminders,
    renderSettings,
    renderSearchResults,
    renderLogEntry
  };
})();
