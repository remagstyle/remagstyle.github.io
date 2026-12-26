(() => {
  const look = new URLSearchParams(location.search).get('look');
  if (!/^(evening|kente|tailoring|copper|red|occasion|beading|traditional|piece-[a-zA-Z0-9_-]{1,120})$/.test(look || '')) return;
  const field = document.getElementById('order-inspiration') || document.getElementById('appointment-message');
  if (!field || field.value.trim()) return;
  const url = new URL('gallery.html',location.href);
  url.searchParams.set('look',look);
  field.value = (field.id === 'appointment-message' ? 'Design reference: ' : '') + url.href;
  const hint = document.createElement('a');
  hint.href = url.href;
  hint.className = 'rs-link';
  hint.textContent = 'View selected design';
  field.after(hint);
})();
