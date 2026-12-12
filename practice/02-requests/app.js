const form = document.querySelector('#form');
const msg = document.querySelector('#msg');
const out = document.querySelector('#out');
let latest = 0;

async function decode(response, format) {
  if (!response.ok) throw Error('HTTP ' + response.status);
  let rows;
  if (format === 'xml') {
    const xml = new DOMParser().parseFromString(await response.text(), 'application/xml');
    if (xml.querySelector('parsererror') || xml.documentElement.localName !== 'books')
      throw Error('XML 格式有误');
    rows = Array.from(xml.querySelectorAll('books > book'),
      b => ({id:b.getAttribute('id'),title:b.textContent}));
  } else {
    const obj = await response.json();
    rows = obj.items;
  }
  if (!Array.isArray(rows) || !rows.every(b => b && typeof b.id === 'string' && typeof b.title === 'string'))
    throw Error('字段不符合约定');
  return rows;
}
async function load(q, format) {
  const ticket = ++latest;
  msg.textContent = '读取中';
  out.replaceChildren();
  try {
    const query = new URLSearchParams({q, format});
    const response = await fetch('/api/books?' + query);
    const rows = await decode(response, format);
    if (ticket !== latest) return;
    for (const row of rows) {
      const li = document.createElement('li');
      li.textContent = row.id + ' · ' + row.title;
      out.append(li);
    }
    msg.textContent = '找到 ' + rows.length + ' 本';
  } catch (error) {
    if (ticket === latest) msg.textContent = '查询失败 · ' + error.message;
  }
}
function readLocation() {
  const p = new URLSearchParams(location.search);
  form.elements.q.value = p.get('q') || '';
  form.elements.format.value = p.get('format') === 'xml' ? 'xml' : 'json';
  load(form.elements.q.value, form.elements.format.value);
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const p = new URLSearchParams(new FormData(form));
  history.pushState(null, '', '/search?' + p);
  readLocation();
});
document.querySelector('#race').addEventListener('click', () => {
  form.elements.format.value = 'json';
  form.elements.q.value = 'W';
  form.requestSubmit();
  form.elements.q.value = 'Go';
  form.requestSubmit();
});
window.addEventListener('popstate', readLocation);
readLocation();
