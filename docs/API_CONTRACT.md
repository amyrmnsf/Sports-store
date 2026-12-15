# قرارداد اولیه API فروشگاه ورزشی (Sports Store)

**نسخه:** 1.0  
**پایه مسیرها:** `/api/v1`  
**هدف:** تعریف قرارداد اولیه ارتباط کلاینت با سرویس Backend برای دو منبع `Users` و `Tasks`.

## ۱. منابع (Resources)

### Users
نماینده کاربران سیستم فروشگاه ورزشی است؛ مانند مدیر فروشگاه، کارکنان و کاربران ثبت‌نام‌شده.

فیلدهای اصلی:
- `id`: شناسه یکتای کاربر
- `fullName`: نام کامل
- `email`: نشانی ایمیل یکتا
- `role`: نقش کاربر
- `isActive`: فعال یا غیرفعال بودن حساب
- `createdAt`: زمان ایجاد حساب

### Tasks
نماینده کارهای عملیاتی ثبت‌شده در فروشگاه ورزشی است؛ برای مثال بررسی موجودی یک کالا، آماده‌سازی سفارش یا پیگیری تأمین کالا.

فیلدهای اصلی:
- `id`: شناسه یکتای کار
- `title`: عنوان کار
- `description`: توضیحات
- `status`: وضعیت کار؛ یکی از `todo`، `in_progress` یا `done`
- `assignedTo`: شناسه کاربر مسئول انجام کار
- `createdAt`: زمان ایجاد کار
- `updatedAt`: زمان آخرین تغییر

## ۲. قرارداد Endpointها

تمام درخواست‌ها و پاسخ‌های بدنه‌دار با قالب JSON هستند.

### Users Endpoint

| Method | Endpoint | کاربرد | پاسخ‌های اصلی |
|---|---|---|---|
| GET | `/api/v1/users` | دریافت فهرست کاربران | `200 OK` |
| GET | `/api/v1/users/{id}` | دریافت یک کاربر | `200 OK`، `404 Not Found` |
| POST | `/api/v1/users` | ایجاد کاربر | `201 Created`، `400 Bad Request`، `409 Conflict` |
| PATCH | `/api/v1/users/{id}` | ویرایش بخشی از اطلاعات کاربر | `200 OK`، `400 Bad Request`، `404 Not Found` |
| DELETE | `/api/v1/users/{id}` | حذف کاربر | `204 No Content`، `404 Not Found` |

نمونه درخواست ایجاد کاربر:

```json
{
  "fullName": "Ali Ahmadi",
  "email": "ali@example.com",
  "role": "staff"
}
```

نمونه پاسخ:

```json
{
  "id": 12,
  "fullName": "Ali Ahmadi",
  "email": "ali@example.com",
  "role": "staff",
  "isActive": true,
  "createdAt": "2026-12-15T10:00:00Z"
}
```

### Tasks Endpoint

| Method | Endpoint | کاربرد | پاسخ‌های اصلی |
|---|---|---|---|
| GET | `/api/v1/tasks` | دریافت فهرست کارها | `200 OK` |
| GET | `/api/v1/tasks/{id}` | دریافت یک کار | `200 OK`، `404 Not Found` |
| POST | `/api/v1/tasks` | ایجاد کار جدید | `201 Created`، `400 Bad Request` |
| PATCH | `/api/v1/tasks/{id}` | ویرایش عنوان، توضیحات، وضعیت یا مسئول کار | `200 OK`، `400 Bad Request`، `404 Not Found` |
| DELETE | `/api/v1/tasks/{id}` | حذف کار | `204 No Content`، `404 Not Found` |

نمونه درخواست ایجاد کار:

```json
{
  "title": "Check football inventory",
  "description": "Review the available football sizes and quantities.",
  "assignedTo": 12
}
```

نمونه پاسخ:

```json
{
  "id": 35,
  "title": "Check football inventory",
  "description": "Review the available football sizes and quantities.",
  "status": "todo",
  "assignedTo": 12,
  "createdAt": "2026-12-15T10:30:00Z",
  "updatedAt": "2026-12-15T10:30:00Z"
}
```

## ۳. معنی Status Codeها

| Status Code | معنی | زمان استفاده در این API |
|---|---|---|
| `200 OK` | درخواست موفق | دریافت یا ویرایش موفق منبع |
| `201 Created` | منبع با موفقیت ایجاد شد | ایجاد User یا Task |
| `204 No Content` | عملیات موفق بدون بدنه پاسخ | حذف موفق منبع |
| `400 Bad Request` | داده ارسالی نامعتبر است | ناقص یا نامعتبر بودن فیلدهای ورودی |
| `404 Not Found` | منبع پیدا نشد | شناسه کاربر یا کار ناموجود |
| `409 Conflict` | تعارض با وضعیت فعلی داده | ایمیل تکراری هنگام ایجاد کاربر |

## ۴. قالب خطای استاندارد

در پاسخ‌های خطا، سرور یک پیام قابل‌فهم و کد خطا برمی‌گرداند:

```json
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User was not found."
  }
}
```

## ۵. دیاگرام معماری اولیه

```mermaid
flowchart TD
    C[Client / Sports Store UI] -->|HTTP + JSON| API[REST API]
    API --> U[Users Endpoint]
    API --> T[Tasks Endpoint]
    U --> S[(Application Database)]
    T --> S
```

### شرح اجزا
1. **Client:** رابط کاربری فروشگاه ورزشی که درخواست‌ها را ارسال می‌کند.
2. **REST API:** درخواست HTTP را دریافت و به Endpoint مربوط هدایت می‌کند.
3. **Users Endpoint:** عملیات مربوط به کاربران را انجام می‌دهد.
4. **Tasks Endpoint:** کارهای عملیاتی فروشگاه را مدیریت می‌کند.
5. **Application Database:** اطلاعات کاربران و کارها را نگهداری می‌کند. نوع پایگاه داده در فعالیت فصل ۷ بررسی و انتخاب خواهد شد.

## ۶. محدوده این قرارداد

این سند فقط قرارداد اولیه دو منبع Users و Tasks را مشخص می‌کند. جزئیات پیاده‌سازی Backend، انتخاب پایگاه داده، احراز هویت و سطح دسترسی، Docker و Pipeline در فعالیت‌های فصل‌های بعد بررسی می‌شوند.
