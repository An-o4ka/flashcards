/* =========================================================
 *  СОСТОЯНИЕ ПРИЛОЖЕНИЯ
 * ========================================================= */
let cards = JSON.parse(localStorage.getItem('flashcards_v2')) || [
  { id: 1, front: 'Ephemeral', back: 'Недолговечный, мимолетный', status: 'bad' },
  { id: 2, front: 'Serendipity', back: 'Счастливая случайность', status: 'mid' },
  { id: 3, front: 'Ubiquitous', back: 'Вездесущий', status: 'good' }
];

let currentFilter = 'shuffle';
let studyQueue = [];
let currentIndex = 0;

const statusNames = {
  bad: 'Не знаю',
  mid: 'Средне',
  good: 'Хорошо'
};

/* =========================================================
 *  РАБОТА С ДАННЫМИ
 * ========================================================= */
function saveCards() {
  localStorage.setItem('flashcards_v2', JSON.stringify(cards));
  updateCounters();
}

function updateCounters() {
  document.getElementById('cnt-bad').textContent = cards.filter(c => c.status === 'bad').length;
  document.getElementById('cnt-mid').textContent = cards.filter(c => c.status === 'mid').length;
  document.getElementById('cnt-good').textContent = cards.filter(c => c.status === 'good').length;
  document.getElementById('totalCount').textContent = cards.length;
}

/* =========================================================
 *  НАВИГАЦИЯ
 * ========================================================= */
function switchTab(tabName, btnEl) {
  document.querySelectorAll('.tab-section').forEach(sec => sec.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));

  document.getElementById('tab-' + tabName).classList.add('active');
  btnEl.classList.add('active');

  if (tabName === 'study') buildQueue();
  if (tabName === 'list') renderList();
}

/* =========================================================
 *  ФИЛЬТРЫ И ОЧЕРЕДЬ
 * ========================================================= */
function setFilter(filter, btnEl) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');

  const labels = {
    shuffle: 'Режим: Все вперемешку',
    bad: 'Режим: Только «Не знаю»',
    mid: 'Режим: Только «Средне»',
    good: 'Режим: Только «Хорошо»'
  };
  document.getElementById('studyModeLabel').textContent = labels[filter];
  buildQueue();
}

function buildQueue() {
  if (currentFilter === 'shuffle') {
    studyQueue = [...cards].sort(() => Math.random() - 0.5);
  } else {
    studyQueue = cards.filter(c => c.status === currentFilter);
  }
  currentIndex = 0;
  renderStudyCard();
}

/* =========================================================
 *  ОТОБРАЖЕНИЕ КАРТОЧКИ
 * ========================================================= */
function renderStudyCard() {
  const cardEl = document.getElementById('card');
  cardEl.classList.remove('is-flipped');

  setTimeout(() => {
    const frontText = document.getElementById('frontText');
    const backText = document.getElementById('backText');
    const frontBadge = document.getElementById('frontBadge');
    const backBadge = document.getElementById('backBadge');
    const counter = document.getElementById('studyCounter');

    if (studyQueue.length === 0) {
      frontText.textContent = 'В этой категории пусто';
      backText.textContent = 'Выберите другой фильтр сверху или добавьте новые карточки';
      frontBadge.style.display = 'none';
      backBadge.style.display = 'none';
      counter.textContent = '0 / 0';
      return;
    }

    if (currentIndex >= studyQueue.length) currentIndex = 0;
    if (currentIndex < 0) currentIndex = studyQueue.length - 1;

    const current = studyQueue[currentIndex];
    frontText.textContent = current.front;
    backText.textContent = current.back;

    [frontBadge, backBadge].forEach(badge => {
      badge.style.display = 'inline-block';
      badge.className = 'card-badge badge-' + current.status;
      badge.textContent = statusNames[current.status];
    });

    counter.textContent = `${currentIndex + 1} / ${studyQueue.length}`;
  }, 140);
}

function flipCard() {
  if (studyQueue.length === 0) return;
  document.getElementById('card').classList.toggle('is-flipped');
}

function nextCard() {
  if (studyQueue.length === 0) return;
  currentIndex = (currentIndex + 1) % studyQueue.length;
  renderStudyCard();
}

function prevCard() {
  if (studyQueue.length === 0) return;
  currentIndex = (currentIndex - 1 + studyQueue.length) % studyQueue.length;
  renderStudyCard();
}

/* =========================================================
 *  ОЦЕНКА ЗНАНИЙ
 * ========================================================= */
function rateCard(newStatus) {
  if (studyQueue.length === 0) return;
  const current = studyQueue[currentIndex];

  const target = cards.find(c => c.id === current.id);
  if (target) target.status = newStatus;
  saveCards();

  if (currentFilter !== 'shuffle' && newStatus !== currentFilter) {
    studyQueue.splice(currentIndex, 1);
  } else {
    currentIndex++;
  }
  renderStudyCard();
}

/* =========================================================
 *  ДОБАВЛЕНИЕ КАРТОЧКИ
 * ========================================================= */
function addNewCard() {
  const fInput = document.getElementById('inputFront');
  const bInput = document.getElementById('inputBack');
  const front = fInput.value.trim();
  const back = bInput.value.trim();

  if (!front || !back) {
    alert('Заполните оба поля: и вопрос, и ответ.');
    return;
  }

  const isDuplicate = cards.some(c =>
    c.front.trim().toLowerCase() === front.toLowerCase() &&
    c.back.trim().toLowerCase() === back.toLowerCase()
  );

  if (isDuplicate) {
    alert('Такая карточка уже есть в базе!');
    return;
  }

  cards.push({
    id: Date.now(),
    front,
    back,
    status: 'bad'
  });

  saveCards();
  fInput.value = '';
  bInput.value = '';
  alert('Карточка добавлена!');
}

/* =========================================================
 *  СПИСОК КАРТОЧЕК
 * ========================================================= */
function renderList() {
  const container = document.getElementById('cardsListContainer');
  container.innerHTML = '';

  if (cards.length === 0) {
    container.innerHTML = '<p style="color:#8e8e93;text-align:center;">Список пока пуст</p>';
    return;
  }

  cards.forEach(card => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.innerHTML = `
      <div class="list-content">
        <div class="list-q">${escapeHTML(card.front)}</div>
        <div class="list-a">${escapeHTML(card.back)}</div>
        <span class="list-status badge-${card.status}">${statusNames[card.status]}</span>
      </div>
      <button class="btn-del" onclick="deleteCard(${card.id})">Удалить</button>
    `;
    container.appendChild(item);
  });
}

function deleteCard(id) {
  cards = cards.filter(c => c.id !== id);
  saveCards();
  renderList();
}

/* =========================================================
 *  УТИЛИТЫ
 * ========================================================= */
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* =========================================================
 *  ЭКСПОРТ / ИМПОРТ JSON (Исправлено для iOS Safari)
 * ========================================================= */
function exportJSON() {
  if (cards.length === 0) {
    alert('Нет карточек для сохранения.');
    return;
  }

  const jsonString = JSON.stringify(cards, null, 2);
  
  // Создаем Blob-объект (работает в iOS Safari)
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `flashcards_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  
  // Очистка памяти
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}

function importJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);
      if (!Array.isArray(imported)) throw new Error('Неверный формат');

      let addedCount = 0;
      let skippedCount = 0;

      imported.forEach((item, index) => {
        if (!item.front || !item.back) return;
        const fNorm = String(item.front).trim();
        const bNorm = String(item.back).trim();

        const exists = cards.some(c =>
          c.front.trim().toLowerCase() === fNorm.toLowerCase() &&
          c.back.trim().toLowerCase() === bNorm.toLowerCase()
        );

        if (!exists) {
          cards.push({
            id: Date.now() + index,
            front: fNorm,
            back: bNorm,
            status: ['bad', 'mid', 'good'].includes(item.status) ? item.status : 'bad'
          });
          addedCount++;
        } else {
          skippedCount++;
        }
      });

      saveCards();
      buildQueue();
      alert(`Готово! Добавлено новых: ${addedCount}. Пропущено дубликатов: ${skippedCount}.`);
    } catch (err) {
      alert('Не удалось прочитать файл. Убедитесь, что это корректный JSON.');
    }
    event.target.value = ''; // Сброс input, чтобы можно было выбрать тот же файл повторно
  };
  reader.readAsText(file);
}

/* =========================================================
 *  УТИЛИТЫ (Исправлено: старая версия ломала синтаксис)
 * ========================================================= */
function escapeHTML(str) {
  // Безопасный и короткий способ экранирования для iOS
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* =========================================================
 *  ИНИЦИАЛИЗАЦИЯ
 * ========================================================= */
updateCounters();
buildQueue();