# آزمایشگاه بازی‌های رایانه‌ای | دانشگاه جامع انقلاب اسلامی

وب‌سایت رسمی و پنل مدیریت اختصاصی آزمایشگاه بازی‌های رایانه‌ای (مبتنی بر سرویس GitHub Pages، بدون نیاز به سرور یا بیلد).

- **آدرس سایت اصلی:** `https://cuir-gamelab.github.io/`
- **آدرس پنل مدیریت:** `https://cuir-gamelab.github.io/admin/`

---

## ساختار پوشه‌ها

```text
├── index.html             # نقطه‌ی ورود سایت اصلی
├── site/                  # استایل‌ها و کدهای سایت عمومی
├── admin/                 # پنل مدیریت اختصاصی و مستقل (/admin/)
├── data/content.json      # فایل مرکزی تمام محتوای سایت
└── assets/
    ├── fonts/             # فونت محلی وزیرمتن (بدون وابستگی به CDN)
    └── uploads/           # تصاویر آپلود و فشرده‌سازی‌شده از پنل مدیریت
```

---

## گام ۱: فعال‌سازی GitHub Pages

1. وارد مخزن `https://github.com/cuir-gamelab/cuir-gamelab.github.io` شوید.
2. به بخش **Settings** و سپس از منوی سمت چپ به **Pages** بروید.
3. در قسمت **Build and deployment → Source** گزینه‌ی **Deploy from a branch** را انتخاب کنید.
4. شاخه را روی **main** و پوشه را روی **/ (root)** بگذارید و **Save** را بزنید.
5. پس از ۱ دقیقه سایت روی `https://cuir-gamelab.github.io/` فعال می‌شود.

---

## گام ۲: ساخت توکن ورود به پنل مدیریت روی Organization (Fine-grained PAT)

هر مدیر (شما یا همکارانتان) با توکن شخصی خودش وارد `/admin/` می‌شود:

1. در گیت‌هاب روی عکس پروفایل خود بزنید و به **Settings** بروید.
2. در پایین منوی سمت چپ، وارد **Developer settings → Personal access tokens → Fine-grained tokens** شوید.
3. دکمه‌ی **Generate new token** را بزنید و نامی مثل `CUIR GameLab Admin` انتخاب کنید.
4. **مهم:** در بخش **Resource owner** به‌جای اکانت شخصی، سازمان **`cuir-gamelab`** را انتخاب کنید.
5. در بخش **Repository access** گزینه‌ی **Only select repositories** را بزنید و فقط مخزن `cuir-gamelab.github.io` را انتخاب کنید.
6. در بخش **Permissions → Repository permissions**، مجوز **Contents** را روی **Read and write** قرار دهید.
7. دکمه‌ی **Generate token** را بزنید و کد تولیدشده را کپی کرده و در صفحه‌ی ورود `https://cuir-gamelab.github.io/admin/` وارد کنید.

> توکن شما تنها در مرورگر دستگاه خودتان ذخیره می‌شود و هیچ‌جا در مخزن گیت‌هاب ثبت نمی‌گردد.

---

## گام ۳: افزودن مدیر همکار (Collaborator)

1. در مخزن `cuir-gamelab.github.io` به مسیر **Settings → Collaborators and teams** بروید.
2. با دکمه‌ی **Add people** نام کاربری گیت‌هاب همکار را با سطح دسترسی **Write** اضافه کنید.
3. پس از پذیرش دعوت، او نیز طبق گام ۲ (با انتخاب `Resource owner: cuir-gamelab`) توکن شخصی خودش را می‌سازد و وارد `/admin/` می‌شود.
4. پنل مدیریت پیش از هر انتشار به‌طور خودکار تداخل هم‌زمان (SHA) را بررسی می‌کند تا تغییرات دو مدیر روی هم نرود.

---

## اجرای محلی برای تست روی کامپیوتر

در پوشه‌ی پروژه فرمان زیر را اجرا کنید:

```bash
python -m http.server 8080
```

سپس در مرورگر باز کنید:
- سایت اصلی: `http://localhost:8080/`
- پنل مدیریت: `http://localhost:8080/admin/`
