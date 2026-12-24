/* counts a press on Instagram or YouTube, and where on the page it was; nothing about the person */
document.addEventListener('click', e => { const a = e.target.closest?.('.follow-us a'); if (a) window.va?.('event', { name: `Follow: ${/instagram/.test(a.href) ? 'Instagram' : 'YouTube'}, ${a.parentNode.classList.contains('said') ? 'after the prayer or the films' : 'foot of the page'}` }); });
