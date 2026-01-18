function openMenu(id, event) {
    // Hide all content
    document.querySelectorAll('.content').forEach(div => div.style.display = 'none');

    search_bar = document.getElementById('top_search');
    search_bar.dataset.searchIn = id;

    // Show selected content
    const selected = document.getElementById('content' + id);
    if (selected) selected.style.display = 'block';

    // Remove active from all li
    document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));

    // Add active to clicked li
    event.currentTarget.classList.add('active');
}

openMenu(0); // Default to showing the first content div

