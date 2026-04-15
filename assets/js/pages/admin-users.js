fetch('/api/admin/users', {
  credentials: 'include',
  method: 'GET'
}).then(res => res.json()).then(data => {
  data.forEach(element => {
    const container = document.getElementById('user-container')
    const template = document.getElementById('user-row-template');
    const clone = template.content.cloneNode(true);
    clone.querySelector('[data-role="user-display-name"]').textContent = element.display_name;
    clone.querySelector('[data-role="user-username"]').textContent = element.username;
    clone.querySelector('[data-role="user-role"]').textContent = element.role;
    clone.querySelector('[data-role="user-status"]').textContent = element.is_active ? 'เปิด' : 'ปิด';
    clone.querySelector('[data-role="user-edit-link"]').href = `/admin/users/${element.id}/edit`;
    clone.querySelector('[data-role="user-deactivate-btn"]').setAttribute('onclick', `active(${element.id})`);
    container.appendChild(clone);
  });
})

function active(userId) {
  console.log(userId);
}