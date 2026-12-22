/* Ctrl+U (Cmd+Opción+U en Mac): aviso en lugar del código fuente */
{
  let n, tm;
  addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.shiftKey || (e.code !== 'KeyU' && (e.key || '').toLowerCase() !== 'u')) return;
    e.preventDefault();
    if (!n) {
      n = document.createElement('div');
      n.setAttribute('role', 'status');
      n.style.cssText = 'position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:95;max-width:calc(100% - 32px);padding:12px 18px;background:#10080b;color:#ffd9d9;border:1px solid #ff2e3f;box-shadow:0 0 26px rgba(255,46,63,.35);font:14px/1.4 "JetBrains Mono",Consolas,monospace';
      document.body.appendChild(n);
    }
    n.hidden = false; n.textContent = 'view-source: acceso denegado';
    clearTimeout(tm); tm = setTimeout(() => { n.hidden = true; }, 2500);
  }, true);
}
