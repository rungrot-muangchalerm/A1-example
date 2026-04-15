fetch('/api/admin/users', {
  credentials: 'include',
  method: 'GET'
}).then(res => res.json()).then(data => {
  data.forEach(element => {
    const container = document.getElementById('user-container');
    const template = document.getElementById('user-row-template');
    const clone = template.content.cloneNode(true);


    clone.querySelector('[data-role="user-display-name"]').textContent = element.display_name;
    clone.querySelector('[data-role="user-username"]').textContent = element.username;
    clone.querySelector('[data-role="user-role"]').textContent = element.role;
    clone.querySelector('[data-role="user-status"]').textContent = element.is_active ? 'เปิด' : 'ปิด';
    clone.querySelector('[data-role="user-edit-link"]').href = `/admin/users/${element.id}/edit`;

    const nextStatus = element.is_active ? 0 : 1;
    const statusButton = clone.querySelector('[data-role="user-deactivate-btn"]');
    if (statusButton) {
      statusButton.textContent = element.is_active ? 'ปิด' : 'เปิด';
      statusButton.classList.remove('btn-outline-danger');
      statusButton.classList.add(element.is_active ? 'btn-outline-danger' : 'btn-outline-success');
      statusButton.setAttribute('onclick', `changeStatus(${element.id}, ${nextStatus})`);
    }

    container.appendChild(clone);
  });
});

function changeStatus(userId, isActive) {
  fetch('/api/admin/users/status', {
    credentials: 'include',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      user_id: userId,
      is_active: isActive
    })
  }).then(res => res.json()).then(data => {
    if (data.ok) {
      alert(data.message || 'เปลี่ยนสถานะผู้ใช้สำเร็จ');
      location.reload();
    } else {
      alert(data.message || 'เกิดข้อผิดพลาดในการเปลี่ยนสถานะผู้ใช้');
    }
  });
}
