/**
 * App - 主控制器
 * 路由管理、事件绑定、用户操作入口
 */
const App = (function() {
  let currentView = 'dashboard';
  let viewStack = [];
  let currentMemberId = null;
  let memberFilter = null;

  function init() {
    Store.seedIfEmpty();
    bindEvents();
    navigate('dashboard');
  }

  function bindEvents() {
    // 底部导航
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        if (view === 'add') {
          openAddMember();
        } else {
          navigate(view);
        }
      });
    });

    // 返回按钮
    document.getElementById('btn-back').addEventListener('click', goBack);

    // 搜索
    document.getElementById('btn-search').addEventListener('click', openSearch);
    document.getElementById('search-close').addEventListener('click', closeSearch);
    document.getElementById('search-input').addEventListener('input', function() {
      const q = this.value.trim();
      if (q.length > 0) {
        Views.renderSearchResults(document.getElementById('search-results'), q);
      } else {
        document.getElementById('search-results').innerHTML = '';
      }
    });
  }

  // ========== 路由 ==========
  function navigate(view, memberId) {
    // 更新底部导航高亮
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.view === view) btn.classList.add('active');
    });

    viewStack = []; // 切换主tab时清空栈
    currentView = view;
    currentMemberId = memberId || null;
    render();
    document.getElementById('main-content').scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function pushView(view, memberId) {
    viewStack.push({ view: currentView, memberId: currentMemberId });
    currentView = view;
    currentMemberId = memberId || null;
    render();
    document.getElementById('main-content').scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function goBack() {
    if (viewStack.length > 0) {
      const prev = viewStack.pop();
      currentView = prev.view;
      currentMemberId = prev.memberId;
      render();
      document.getElementById('main-content').scrollTop = 0;
      window.scrollTo(0, 0);
    } else {
      navigate('dashboard');
    }
  }

  function render() {
    const container = document.getElementById('main-content');
    const backBtn = document.getElementById('btn-back');
    const title = document.getElementById('page-title');
    const searchBtn = document.getElementById('btn-search');

    const titles = {
      dashboard: '会员守护',
      members: '会员档案',
      reminders: '待办与提醒',
      settings: '设置与统计'
    };

    if (viewStack.length > 0) {
      backBtn.style.display = 'flex';
    } else {
      backBtn.style.display = 'none';
    }

    searchBtn.style.display = (currentView === 'members' || currentView === 'dashboard') ? 'flex' : 'none';

    switch (currentView) {
      case 'dashboard':
        title.textContent = titles.dashboard;
        Views.renderDashboard(container);
        break;
      case 'members':
        title.textContent = titles.members;
        Views.renderMembers(container, memberFilter);
        break;
      case 'detail':
        title.textContent = '会员档案';
        Views.renderMemberDetail(container, currentMemberId);
        break;
      case 'form':
        title.textContent = currentMemberId ? '编辑会员' : '新增会员';
        Views.renderMemberForm(container, currentMemberId);
        break;
      case 'log':
        title.textContent = '记录互动';
        Views.renderInteractionLogForm(container, currentMemberId);
        break;
      case 'reminders':
        title.textContent = titles.reminders;
        Views.renderReminders(container);
        break;
      case 'settings':
        title.textContent = titles.settings;
        Views.renderSettings(container);
        break;
      default:
        title.textContent = '会员守护';
        Views.renderDashboard(container);
    }
  }

  // ========== 会员操作 ==========
  function openMember(id) {
    pushView('detail', id);
  }

  function openAddMember() {
    pushView('form', null);
  }

  function openEditMember(id) {
    pushView('form', id);
  }

  function setMemberFilter(level) {
    memberFilter = level;
    navigate('members');
  }

  function saveMemberForm(editId) {
    const nickname = document.getElementById('f-nickname').value.trim();
    if (!nickname) { toast('请输入昵称'); return; }

    const data = {
      nickname,
      aliasName: val('f-aliasName'),
      realName: val('f-realName'),
      platform: val('f-platform'),
      platformId: val('f-platformId'),
      wechatId: val('f-wechatId'),
      metDate: val('f-metDate'),
      birthday: val('f-birthday'),
      birthdayLunar: val('f-birthdayLunar'),
      zodiac: document.getElementById('f-zodiac') ? document.getElementById('f-zodiac').value : (val('f-birthday') ? Utils.getZodiac(val('f-birthday')) : ''),
      occupation: val('f-occupation'),
      city: val('f-city'),
      age: val('f-age'),
      personality: val('f-personality'),
      hobbies: val('f-hobbies'),
      likes: val('f-likes'),
      dislikes: val('f-dislikes'),
      habits: val('f-habits'),
      familyInfo: val('f-familyInfo'),
      level: getChipVal('f-level') || 'active',
      tags: getTags('f-tags-wrapper'),
      status: getChipVal('f-status') || 'maintaining'
    };

    if (editId) data.id = editId;
    const saved = Store.saveMember(data);
    toast(editId ? '已更新' : '已添加');
    if (editId) {
      navigate('detail', editId);
    } else {
      navigate('detail', saved.id);
    }
  }

  function confirmDelete(memberId) {
    showModal({
      title: '确认删除？',
      body: '<p class="text-center text-muted">删除后无法恢复，包括所有互动记录和备忘</p>',
      actions: [
        { text: '取消', cls: 'btn-outline', onClick: closeModal },
        { text: '确认删除', cls: 'btn-danger', onClick: function() {
          Store.deleteMember(memberId);
          closeModal();
          toast('已删除');
          navigate('members');
        }}
      ]
    });
  }

  // ========== 互动备忘 ==========
  function addNote(memberId, type) {
    const input = document.getElementById('note-input-' + type);
    const content = input.value.trim();
    if (!content) return;
    Store.addNote(memberId, type, content);
    toast('已添加');
    render();
  }

  function deleteNote(memberId, type, noteId) {
    Store.deleteNote(memberId, type, noteId);
    toast('已删除');
    render();
  }

  // ========== 互动日志 ==========
  function openInteractionLog(memberId) {
    pushView('log', memberId);
  }

  function saveInteraction(memberId) {
    const summary = val('log-summary');
    if (!summary) { toast('请输入互动内容'); return; }

    const log = {
      date: val('log-date') || Utils.today(),
      duration: val('log-duration'),
      summary: summary,
      importantThings: val('log-important'),
      mood: getChipVal('log-mood') || '',
      nextFollowUp: val('log-followup'),
      followUpDone: false,
      myNotes: val('log-notes')
    };

    Store.addInteraction(memberId, log);
    toast('已保存互动记录');
    navigate('detail', memberId);
  }

  function deleteInteraction(memberId, logId) {
    showModal({
      title: '删除这条记录？',
      body: '',
      actions: [
        { text: '取消', cls: 'btn-outline', onClick: closeModal },
        { text: '删除', cls: 'btn-danger', onClick: function() {
          Store.deleteInteraction(memberId, logId);
          closeModal();
          toast('已删除');
          render();
        }}
      ]
    });
  }

  function markFollowUpDone(memberId, logId) {
    const m = Store.getMember(memberId);
    if (!m || !m.interactions) return;
    const log = m.interactions.find(l => l.id === logId);
    if (log) {
      log.followUpDone = true;
      Store.saveMember(m);
      toast('已标记为跟进完成');
      render();
    }
  }

  // ========== 礼物登记 ==========
  function openGiftForm(memberId) {
    const m = Store.getMember(memberId);
    const memberName = m ? m.nickname : '';
    showModal({
      title: '🎁 登记礼物 - ' + Utils.esc(memberName),
      body: `
        <div class="form-group">
          <label class="form-label">日期</label>
          <input type="date" class="form-input" id="gift-date" value="${Utils.today()}">
        </div>
        <div class="form-group">
          <label class="form-label">礼物金额（元） <span class="required">*</span></label>
          <input type="number" class="form-input" id="gift-amount" placeholder="如：138" inputmode="decimal" autofocus>
          <div class="form-hint">他今天刷了多少钱的礼物</div>
        </div>
        <div class="form-group">
          <label class="form-label">备注（可选）</label>
          <input class="form-input" id="gift-note" placeholder="如：刷了舰长、刷了小心心x10">
        </div>
      `,
      actions: [
        { text: '取消', cls: 'btn-outline', onClick: closeModal },
        { text: '保存', cls: 'btn-primary', onClick: function() {
          const amount = document.getElementById('gift-amount').value.trim();
          if (!amount || parseFloat(amount) <= 0) { toast('请输入礼物金额'); return; }
          Store.addGiftRecord(memberId,
            document.getElementById('gift-date').value || Utils.today(),
            amount,
            document.getElementById('gift-note').value.trim()
          );
          closeModal();
          toast('已登记礼物 ¥' + amount);
          render();
        }}
      ]
    });
  }

  function deleteGiftRecord(memberId, recordId) {
    showModal({
      title: '删除这条礼物记录？',
      body: '',
      actions: [
        { text: '取消', cls: 'btn-outline', onClick: closeModal },
        { text: '删除', cls: 'btn-danger', onClick: function() {
          Store.deleteGiftRecord(memberId, recordId);
          closeModal();
          toast('已删除');
          render();
        }}
      ]
    });
  }

  // ========== 提醒 ==========
  function openReminderForm(memberId) {
    const m = Store.getMember(memberId);
    const memberName = m ? m.nickname : '';
    showModal({
      title: '添加约定提醒',
      body: `
        <div class="form-group">
          <label class="form-label">会员</label>
          <div class="form-input" style="background:var(--bg-soft);">${Utils.esc(memberName)}</div>
        </div>
        <div class="form-group">
          <label class="form-label">约定内容 <span class="required">*</span></label>
          <input class="form-input" id="reminder-content" placeholder="如：周五晚上一起打游戏">
        </div>
        <div class="form-group">
          <label class="form-label">日期</label>
          <input type="date" class="form-input" id="reminder-date" value="${Utils.today()}">
        </div>
        <div class="form-group">
          <label class="form-label">时间</label>
          <input type="time" class="form-input" id="reminder-time" value="20:00">
        </div>
      `,
      actions: [
        { text: '取消', cls: 'btn-outline', onClick: closeModal },
        { text: '添加', cls: 'btn-primary', onClick: function() {
          const content = val('reminder-content');
          if (!content) { toast('请输入约定内容'); return; }
          const date = val('reminder-date');
          const time = val('reminder-time') || '12:00';
          Store.addReminder(memberId, content, date + 'T' + time);
          closeModal();
          toast('约定已添加');
          render();
        }}
      ]
    });
  }

  function toggleReminder(memberId, reminderId) {
    Store.toggleReminderDone(memberId, reminderId);
    render();
  }

  function deleteReminder(memberId, reminderId) {
    Store.deleteReminder(memberId, reminderId);
    toast('已删除');
    render();
  }

  // ========== 关怀记录 ==========
  function openCareLogForm() {
    const members = Store.getAllMembers();
    let options = members.map(m => `<option value="${m.id}">${Utils.esc(m.nickname)}</option>`).join('');
    showModal({
      title: '记录主动关怀',
      body: `
        <div class="form-group">
          <label class="form-label">会员</label>
          <select class="form-select" id="care-member">
            ${options}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">日期</label>
          <input type="date" class="form-input" id="care-date" value="${Utils.today()}">
        </div>
        <div class="form-group">
          <label class="form-label">我发了什么 <span class="required">*</span></label>
          <textarea class="form-textarea" id="care-sent" placeholder="如：发了生日祝福、问了他面试怎么样"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">他回了什么</label>
          <textarea class="form-textarea" id="care-response" placeholder="如果对方有回复"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">备注（可选）</label>
          <textarea class="form-textarea" id="care-note" placeholder="自己的备注"></textarea>
        </div>
      `,
      actions: [
        { text: '取消', cls: 'btn-outline', onClick: closeModal },
        { text: '保存', cls: 'btn-primary', onClick: function() {
          const memberSelect = document.getElementById('care-member');
          const memberId = memberSelect.value;
          const memberName = memberSelect.options[memberSelect.selectedIndex].text;
          const sent = val('care-sent');
          if (!sent) { toast('请输入你发了什么'); return; }
          Store.addCareLog({
            memberId, memberName,
            date: val('care-date') || Utils.today(),
            whatISent: sent,
            response: val('care-response'),
            note: val('care-note')
          });
          closeModal();
          toast('已记录');
          render();
        }}
      ]
    });
  }

  // ========== 设置 ==========
  function updateSetting(key, value) {
    const settings = Store.getSettings();
    settings[key] = parseInt(value) || 0;
    Store.saveSettings(settings);
    toast('已保存');
  }

  function toggleMilestone(type, label, enabled) {
    const settings = Store.getSettings();
    if (!settings.customMilestones) settings.customMilestones = [];
    if (enabled) {
      if (!settings.customMilestones.find(m => m.type === type)) {
        settings.customMilestones.push({ type, label });
      }
    } else {
      settings.customMilestones = settings.customMilestones.filter(m => m.type !== type);
    }
    Store.saveSettings(settings);
  }

  // ========== 数据管理 ==========
  function exportData() {
    const data = Store.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '会员维护备份_' + Utils.today() + '.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('已导出备份文件');
  }

  function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(ev) {
        try {
          Store.importData(ev.target.result);
          toast('导入成功');
          navigate('dashboard');
        } catch(err) {
          toast('导入失败：文件格式错误');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  function clearAllData() {
    showModal({
      title: '⚠️ 清空所有数据',
      body: '<p class="text-center" style="color:var(--danger);">此操作不可恢复！所有会员、互动记录、备忘都将被删除。</p>',
      actions: [
        { text: '取消', cls: 'btn-outline', onClick: closeModal },
        { text: '确认清空', cls: 'btn-danger', onClick: function() {
          localStorage.removeItem('zhibo_member_db_v1');
          localStorage.removeItem('zhibo_member_settings_v1');
          closeModal();
          toast('已清空');
          setTimeout(() => location.reload(), 500);
        }}
      ]
    });
  }

  // ========== 搜索 ==========
  function openSearch() {
    document.getElementById('search-overlay').style.display = 'flex';
    const input = document.getElementById('search-input');
    input.value = '';
    input.focus();
    document.getElementById('search-results').innerHTML = '';
  }

  function closeSearch() {
    document.getElementById('search-overlay').style.display = 'none';
  }

  // ========== 表单工具 ==========
  function val(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function getChipVal(containerId) {
    const active = document.querySelector('#' + containerId + ' .chip.active');
    return active ? active.dataset.val : null;
  }

  function selectChip(containerId, btn) {
    document.querySelectorAll('#' + containerId + ' .chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
  }

  function getTags(wrapperId) {
    const wrapper = document.getElementById(wrapperId);
    const tags = [];
    wrapper.querySelectorAll('.tag-pill').forEach(pill => {
      // 提取文本内容（排除×按钮）
      const clone = pill.cloneNode(true);
      const remove = clone.querySelector('.tag-remove');
      if (remove) remove.remove();
      tags.push(clone.textContent.trim());
    });
    return tags;
  }

  function addTag(wrapperId, input) {
    const tagText = input.value.trim();
    if (!tagText) return;
    const wrapper = document.getElementById(wrapperId);
    const pill = document.createElement('span');
    pill.className = 'tag-pill';
    pill.innerHTML = Utils.esc(tagText) + '<span class="tag-remove" onclick="App.removeTag(this)">×</span>';
    wrapper.insertBefore(pill, input);
    input.value = '';
  }

  function removeTag(el) {
    // 从元素中找到对应的index
    const wrapper = el.closest('.tag-input-wrapper');
    const pills = wrapper.querySelectorAll('.tag-pill');
    pills.forEach((pill, i) => {
      if (pill.contains(el)) {
        pill.remove();
      }
    });
  }

  // ========== 模态弹窗 ==========
  function showModal(config) {
    const container = document.getElementById('modal-container');
    let actionsHtml = '';
    if (config.actions) {
      actionsHtml = '<div class="flex gap-8 mt-12">' +
        config.actions.map((a, i) => `<button class="btn ${a.cls}" style="flex:1;" onclick="" data-action="${i}">${a.text}</button>`).join('') +
        '</div>';
    }
    container.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-sheet">
          <div class="modal-handle"></div>
          <div class="modal-title">${config.title || ''}</div>
          <div>${config.body || ''}</div>
          ${actionsHtml}
        </div>
      </div>
    `;
    // 绑定按钮
    if (config.actions) {
      container.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', function() {
          const idx = parseInt(this.dataset.action);
          if (config.actions[idx].onClick) config.actions[idx].onClick();
        });
      });
    }
    // 点击背景关闭
    document.getElementById('modal-backdrop').addEventListener('click', function(e) {
      if (e.target === this) closeModal();
    });
  }

  function closeModal() {
    document.getElementById('modal-container').innerHTML = '';
  }

  // ========== Toast ==========
  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
  }

  // ========== 每日提醒检查 (页面加载时) ==========
  function checkDailyReminders() {
    const todos = Store.getTodoList();
    const urgent = todos.filter(t => t.urgent);
    if (urgent.length > 0) {
      const messages = urgent.slice(0, 3).map(t => {
        if (t.type === 'birthday') return '🎂 ' + t.memberName + ' 今天生日！';
        if (t.type === 'milestone') return '🎉 ' + t.memberName + ' ' + t.title;
        if (t.type === 'churn') return '⚠️ ' + t.title;
        if (t.type === 'custom') return '📌 ' + t.memberName + ': ' + t.title;
        return t.title;
      });
      // 延迟显示提醒
      setTimeout(() => {
        toast(messages.join('\n'));
      }, 800);
    }
  }

  // 公开API
  return {
    init,
    navigate,
    openMember,
    openAddMember,
    openEditMember,
    openInteractionLog,
    setMemberFilter,
    saveMemberForm,
    confirmDelete,
    addNote,
    deleteNote,
    saveInteraction,
    deleteInteraction,
    markFollowUpDone,
    openGiftForm,
    deleteGiftRecord,
    openReminderForm,
    toggleReminder,
    deleteReminder,
    openCareLogForm,
    updateSetting,
    toggleMilestone,
    exportData,
    importData,
    clearAllData,
    openSearch,
    closeSearch,
    selectChip,
    addTag,
    removeTag,
    closeModal,
    toast,
    checkDailyReminders
  };
})();

// 启动
document.addEventListener('DOMContentLoaded', function() {
  App.init();
  setTimeout(App.checkDailyReminders, 500);
});
