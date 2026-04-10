# Restaurant Order System

ระบบรับออเดอร์ร้านอาหารด้วย `Node.js + Express + EJS + MySQL` รองรับ 2 โซนในเว็บเดียว

- หลังร้าน: `admin`, `staff`, `cashier`, `kitchen`
- ลูกค้า: สมัครสมาชิก, login, self-order, ติดตามออเดอร์
- ฟีเจอร์หลัก: เมนู, หมวดหมู่, โต๊ะ, เปิดออเดอร์, ส่งครัว, ชำระเงิน, ปิดบิล, รายงาน

## เริ่มต้นใช้งาน

1. ติดตั้ง dependency

```bash
npm install
```

2. คัดลอก env

```bash
copy example.env .env
```

3. สร้างฐานข้อมูล MySQL ให้ตรงกับ `DB_NAME`

4. รัน schema และ seed

```bash
npm run db:setup
```

5. รันระบบ

```bash
npm run dev
```

หรือ

```bash
npm start
```

## บัญชีตัวอย่างหลัง seed

- `admin` / `1234`
- `staff` / `1234`
- `cashier` / `1234`
- `kitchen` / `1234`
- `customer` / `1234`

## ไฟล์สำคัญ

- `db/schema.sql` โครงสร้างฐานข้อมูล
- `db/seed.sql` ข้อมูลเริ่มต้น
- `app/routes/` route ฝั่งหน้าเว็บและ API
- `app/service/` business logic
- `views/page/` หน้า EJS หลัก

## Docs เดิมของ framework

- [แนวคิดและที่มา](docs/framework/CONCEPT.md)
- [Features](docs/framework/FEATURES.md)
- [Environment Variables](docs/framework/ENVIRONMENT.md)
- [Routing Concept](docs/framework/ROUTING.md)
- [Project Structure](docs/framework/STRUCTURE.md)
- [กฏการเขียนโค้ด](docs/framework/CODING_RULES.md)
