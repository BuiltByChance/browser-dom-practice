const books = [
  { id: 'a', title: 'Web 入门' },
  { id: 'b', title: 'JavaScript' },
  { id: 'c', title: 'Web & CSS' },
  { id: 'd', title: '读懂 <button>' }
];
const favorites = new Set();
const input = document.querySelector('#q');
const list = document.querySelector('#books');
const tools = document.querySelector('#tools');

function updateSummary() {
  document.querySelector('#status').textContent =
    '显示 ' + list.children.length + ' 本，已收藏 ' + favorites.size + ' 本';
}
function paint(button) {
  const marked = favorites.has(button.dataset.id);
  button.setAttribute('aria-pressed', String(marked));
  button.textContent = marked ? '已收藏' : '收藏';
}
function toggle(button) {
  const id = button.dataset.id;
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  paint(button);
  updateSummary();
}
function render() {
  const q = input.value.trim().toLowerCase();
  const visible = books.filter(b => b.title.toLowerCase().includes(q));
  list.replaceChildren();
  for (const b of visible) {
    const li = document.createElement('li');
    const title = document.createElement('span');
    title.textContent = b.title;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.id = b.id;
    button.setAttribute('aria-label', '收藏 ' + b.title);
    paint(button);
    li.append(title, button);
    list.append(li);
  }
  updateSummary();
}
tools.addEventListener('submit', e => e.preventDefault());
tools.addEventListener('reset', () => setTimeout(render, 0));
input.addEventListener('input', render);
function onListClick(event) {
  const button = event.target.closest('button[data-id]');
  if (button && list.contains(button)) toggle(button);
}
list.addEventListener('click', onListClick);
render();
