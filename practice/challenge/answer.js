window.answer = function paint(container, books, picked) {
  const buttons = books.map(({id, title}) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = title;
    item.setAttribute('aria-pressed', String(picked.has(id)));
    item.onclick = () => {
      if (picked.has(id)) picked.delete(id);
      else picked.add(id);
      paint(container, books, picked);
    };
    return item;
  });
  container.replaceChildren(...buttons);
};
