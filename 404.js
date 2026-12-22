try { document.getElementById('p').textContent = location.pathname.replace(/^\//, '') || 'esta-ruta'; } catch (e) {}
