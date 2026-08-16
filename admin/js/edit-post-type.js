// Simple toggle for postbox (WordPress admin style)
document.querySelectorAll('.postbox .handlediv').forEach(function(btn) {
    var postbox = btn.closest('.postbox');
    var inside = postbox.querySelector('.inside');
    // Start collapsed
    btn.setAttribute('aria-expanded', 'false');
    if (inside) inside.style.display = 'none';
    postbox.classList.add('closed');

    btn.addEventListener('click', function() {
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (inside) inside.style.display = expanded ? 'none' : 'block';
        postbox.classList.toggle('closed', expanded); // Toggle 'closed' class
    });
});