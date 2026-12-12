const result = document.querySelector('#result');
const state = document.querySelector('#state');
let serial = 0;
for (const b of document.querySelectorAll('button')) {
  b.addEventListener('click', async () => {
    const n = ++serial;
    result.textContent = '查询中';
    const base = b.id === 'blocked' ? 'http://localhost:8314' : 'http://127.0.0.1:8314';
    try {
      const r = await fetch(base + (b.id === 'no-header' ? '/no-header' : '/ok'));
      if (!r.ok) throw Error('status');
      const {left} = await r.json();
      if (n === serial) result.textContent = '剩余 ' + left + ' 本';
    } catch {
      if (n === serial) result.textContent = '无法读取实时余量，不能据此判断库存';
    }
  });
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => { state.textContent = '离线页面已准备'; })
    .catch(() => { state.textContent = '注册失败，请检查来源和脚本'; });
} else state.textContent = '当前环境不支持离线页面';
