
// =========================
// ToDoアプリ
// =========================

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const dateInput = document.getElementById('todo-date');
const subjectInput = document.getElementById('todo-subject');

const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');
const todoCount = document.getElementById('todo-count');

const currentTime = document.getElementById('current-time');
const currentDate = document.getElementById('current-date');

const calendarDays = document.getElementById('calendar-days');
const calendarYear = document.getElementById('calendar-year');
const calendarMonth = document.getElementById('calendar-month');

const prevMonthButton = document.getElementById('prev-month');
const nextMonthButton = document.getElementById('next-month');


// =========================
// 教科設定
// =========================

const SUBJECTS = [
  '国語',
  '数学',
  '英語',
  '理科',
  '社会',
  '情報',
  'その他'
];


// =========================
// 初期設定
// =========================

let todos = loadTodos();

const today = new Date();

let displayedYear = today.getFullYear();
let displayedMonth = today.getMonth();

render();
renderCalendar();
updateClock();


// =========================
// ToDo追加
// =========================

form.addEventListener('submit', (event) => {

  event.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  const dueDate = dateInput.value;
  const subject = subjectInput.value;

  const todo = {
    id: createId(),
    text: text,
    subject: SUBJECTS.includes(subject)
      ? subject
      : 'その他',
    completed: false,
    dueDate: dueDate || ''
  };

  todos.push(todo);

  input.value = '';
  dateInput.value = '';

  saveAndRender();

  input.focus();

});


// =========================
// ID生成
// =========================

function createId() {

  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }

  return Date.now().toString(36) +
    Math.random().toString(36).slice(2);

}


// =========================
// データ読み込み
// =========================

function loadTodos() {

  try {

    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    if (!Array.isArray(stored)) {
      return [];
    }

    return stored
      .filter(todo =>
        todo &&
        typeof todo.text === 'string'
      )
      .map(todo => ({

        ...todo,

        dueDate:
          typeof todo.dueDate === 'string'
            ? todo.dueDate
            : '',

        // 以前のToDoに教科がない場合
        // 「その他」に分類する
        subject:
          SUBJECTS.includes(todo.subject)
            ? todo.subject
            : 'その他'

      }));

  } catch {

    return [];

  }

}


// =========================
// 保存と再描画
// =========================

function saveAndRender() {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
  renderCalendar();

}


// =========================
// ToDo一覧の描画
// =========================

function render() {

  list.replaceChildren();

  // 教科ごとにToDoを分類
  const groupedTodos = {};

  for (const subject of SUBJECTS) {
    groupedTodos[subject] = todos.filter(todo =>
      todo.subject === subject
    );
  }


  // 教科ごとに表示
  for (const subject of SUBJECTS) {

    const subjectTodos = groupedTodos[subject];

    // タスクがない教科は表示しない
    if (subjectTodos.length === 0) {
      continue;
    }


    // 教科グループ
    const group = document.createElement('section');

    group.className = 'subject-group';


    // 教科見出し
    const heading = document.createElement('div');

    heading.className = 'subject-heading';

    const subjectName = document.createElement('span');

    subjectName.textContent = subject;

    const count = document.createElement('span');

    count.className = 'subject-task-count';

    count.textContent =
      subjectTodos.length + '件';


    heading.append(subjectName, count);


    // 教科ごとのタスク一覧
    const taskList = document.createElement('ul');

    taskList.className = 'subject-task-list';


    // 各ToDoを表示
    for (const todo of subjectTodos) {

      const item = document.createElement('li');

      item.className =
        'todo-item' +
        (todo.completed ? ' completed' : '');


      // チェックボックス
      const check = document.createElement('input');

      check.type = 'checkbox';
      check.checked = Boolean(todo.completed);

      check.setAttribute(
        'aria-label',
        todo.text + 'を完了にする'
      );

      check.addEventListener('change', () => {

        todo.completed = check.checked;

        saveAndRender();

      });


      // 内容
      const content = document.createElement('div');

      content.className = 'todo-content';

      const text = document.createElement('span');

      text.className = 'todo-text';
      text.textContent = todo.text;


      // 期限
      const deadline = document.createElement('span');

      deadline.className = 'todo-deadline';

      if (todo.dueDate) {

        deadline.textContent =
          '期限：' + formatDate(todo.dueDate);

      } else {

        deadline.textContent = '期限なし';

        deadline.classList.add('todo-no-deadline');

      }

      content.append(text, deadline);


      // 削除ボタン
      const deleteButton = document.createElement('button');

      deleteButton.type = 'button';
      deleteButton.className = 'delete-button';

      deleteButton.textContent = '削除';

      deleteButton.setAttribute(
        'aria-label',
        todo.text + 'を削除'
      );

      deleteButton.addEventListener('click', () => {

        todos = todos.filter(
          task => task.id !== todo.id
        );

        saveAndRender();

      });


      item.append(
        check,
        content,
        deleteButton
      );

      taskList.append(item);

    }


    group.append(heading, taskList);

    list.append(group);

  }


  // 空のメッセージ
  emptyMessage.hidden = todos.length > 0;

  // 全体のToDo件数
  todoCount.textContent = todos.length + '件';

}


// =========================
// 日付表示用
// =========================

function formatDate(dateString) {

  const [year, month, day] = dateString
    .split('-')
    .map(Number);

  return `${year}/${month}/${day}`;

}


// =========================
// 現在時刻
// =========================

function updateClock() {

  const now = new Date();

  currentTime.textContent =
    now.toLocaleTimeString('ja-JP', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });

  currentDate.textContent =
    now.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short'
    });

}

setInterval(updateClock, 1000);


// =========================
// カレンダー月切り替え
// =========================

prevMonthButton.addEventListener('click', () => {

  displayedMonth--;

  if (displayedMonth < 0) {

    displayedMonth = 11;
    displayedYear--;

  }

  renderCalendar();

});


nextMonthButton.addEventListener('click', () => {

  displayedMonth++;

  if (displayedMonth > 11) {

    displayedMonth = 0;
    displayedYear++;

  }

  renderCalendar();

});


// =========================
// カレンダー描画
// =========================

function renderCalendar() {

  calendarDays.replaceChildren();

  calendarYear.textContent = displayedYear;

  calendarMonth.textContent =
    `${displayedMonth + 1}月`;


  // 月初と月末
  const firstDay = new Date(
    displayedYear,
    displayedMonth,
    1
  ).getDay();

  const lastDate = new Date(
    displayedYear,
    displayedMonth + 1,
    0
  ).getDate();


  // 期限のある日を取得
  const deadlineDates = new Set();

  for (const todo of todos) {

    if (
      !todo.dueDate ||
      todo.dueDate.length !== 10
    ) {
      continue;
    }

    const [year, month, day] = todo.dueDate
      .split('-')
      .map(Number);

    if (
      Number.isInteger(year) &&
      Number.isInteger(month) &&
      Number.isInteger(day) &&
      year === displayedYear &&
      month === displayedMonth + 1 &&
      day >= 1 &&
      day <= lastDate
    ) {

      const date = new Date(year, month - 1, day);

      if (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      ) {
        deadlineDates.add(day);
      }

    }

  }


  // 今日の日付
  const now = new Date();

  const isCurrentMonth =
    now.getFullYear() === displayedYear &&
    now.getMonth() === displayedMonth;


  // 月初の空白
  for (let i = 0; i < firstDay; i++) {

    const empty = document.createElement('span');

    empty.className = 'calendar-day empty';

    calendarDays.append(empty);

  }


  // 日付を生成
  for (let day = 1; day <= lastDate; day++) {

    const dateElement = document.createElement('span');

    dateElement.className = 'calendar-day';

    dateElement.textContent = day;


    // 今日
    if (
      isCurrentMonth &&
      now.getDate() === day
    ) {

      dateElement.classList.add('today');

      dateElement.setAttribute(
        'aria-label',
        day + '日、今日'
      );

    }


    // 期限がある日
    if (deadlineDates.has(day)) {

      dateElement.classList.add('has-deadline');

      const deadlineCount = todos.filter(todo =>
        todo.dueDate ===
        `${displayedYear}-${String(displayedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      ).length;

      dateElement.setAttribute(
        'title',
        `期限のあるToDo：${deadlineCount}件`
      );

      const existingLabel =
        dateElement.getAttribute('aria-label');

      dateElement.setAttribute(
        'aria-label',
        (existingLabel || `${day}日`) +
        `、期限のあるToDo ${deadlineCount}件`
      );

    }

    calendarDays.append(dateElement);

  }

}
