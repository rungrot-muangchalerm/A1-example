
document.getElementById('index').classList.add('active');
fetch('/api/menu', {
  method: 'GET',
}).then(res => res.json()).then(data => {
  const container = document.getElementById('index-menu-root');
  // ถ้า api ไม่ตอบกลับ 200 หรือไม่มีข้อมูลเมนู
  if (!data.ok) {
    const errorTemplate = document.getElementById('menu-error-template');
    container.appendChild(errorTemplate.content.cloneNode(true));
    return;
  }
  // ถ้าไม่มีเมนูเลย แต่ตอบกลับ 200
  if (data?.menuItems?.length === 0) {
    const emptyTemplate = document.getElementById('menu-empty-template');
    if (emptyTemplate) {
      const emptyFragment = emptyTemplate.content.cloneNode(true);
      container.appendChild(emptyFragment);
    }
    return;
  }
  // แสดงเมนูที่ได้จาก api
  data?.menuItems?.forEach(element => {
    // console.log debug ข้อมูลที่ได้จาก api
    // console.log(element);
    const template = document.getElementById('menu-item-template');
    const clone = template.content.cloneNode(true);

    clone.querySelector('[data-role="menu-name"]').textContent = element.name;
    clone.querySelector('[data-role="menu-description"]').textContent = element.description;
    clone.querySelector('[data-role="menu-price"]').textContent = element.price + ' บาท';
    clone.querySelector('[data-role="menu-category"]').textContent = element.category_name;
    container.appendChild(clone);
  });
});
