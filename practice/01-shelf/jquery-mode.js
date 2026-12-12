list.removeEventListener('click', onListClick);
function bindFavorites() {
  $('#books')
    .off('click.shelf', 'button[data-id]')
    .on('click.shelf', 'button[data-id]', function () {
      toggle(this);
    });
}
bindFavorites();
