'use strict';

(() => {
  const form = document.getElementById('widgetForm');
  const habit = document.getElementById('widgetHabit');
  const start = document.getElementById('widgetStart');
  const button = document.getElementById('makeWidget');
  const status = document.getElementById('makerStatus');
  const help = document.getElementById('makerHelp');
  const isMac = /Mac/.test(navigator.platform) && navigator.maxTouchPoints < 2;
  function stored(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function today() {
    const now = new Date();
    return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  }
  function savedStart(id) {
    return stored('qs.' + id + '.startDate') || (id === 'smoke' && stored('qs.startDate')) || '';
  }
  function restoreStart() {
    const parts = savedStart(habit.value).trim().match(/^(\d{4})\D+(\d{1,2})\D+(\d{1,2})$/);
    start.value = parts ? [parts[1], parts[2].padStart(2, '0'), parts[3].padStart(2, '0')].join('-') : '';
    if (!start.value) start.value = today();
  }
  function render() {
    document.getElementById('sampleHabit').textContent = habit.selectedOptions[0].text;
    const valid = start.validity.valid && Number.isFinite(start.valueAsNumber) && /^\d{4}-/.test(start.value);
    const days = valid ? (Date.parse(today() + 'T00:00:00Z') - start.valueAsNumber) / 86400000 + 1 : null;
    document.getElementById('sampleDays').textContent = days === null ? '—' : days > 0 ? days.toLocaleString('ko-KR') + '일째' : 'D−' + (1 - days);
    document.getElementById('sampleDate').textContent = valid ? '시작일  ' + start.value : '';
    button.disabled = !valid || !isMac;
    status.textContent = isMac ? '' : '위젯을 만들려면 Mac에서 이 페이지를 열어 주세요.';
  }
  for (const category of HABIT_CATEGORIES) {
    const group = document.createElement('optgroup');
    group.label = category.label;
    for (const h of habitsInCategory(category.id)) {
      const label = (h.id === 'smoke' || h.id === 'drink') ? h.verb : h.name;
      group.append(new Option(label, h.id));
    }
    habit.append(group);
  }
  const requested = new URLSearchParams(location.hash.slice(1)).get('habit');
  habit.value = [requested, stored('qs.mode')].find(id => Object.hasOwn(HABITS, id))
    || Object.keys(HABITS).find(id => savedStart(id)) || 'coffee';
  habit.disabled = start.disabled = false;
  restoreStart();
  render();
  habit.addEventListener('change', () => { restoreStart(); render(); });
  start.addEventListener('input', render);
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
    if (button.disabled || !form.reportValidity()) return;
    const params = new URLSearchParams({habit: habit.value, start: start.value});
    status.textContent = '도우미 창에서 ‘만들기’를 눌러 주세요. 창이 열리지 않으면 아래에서 도우미를 설치하세요.';
    help.open = true;
    location.href = 'todayquit-maker://import?' + params;
  });
})();
