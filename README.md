# 💰 Expense Tracker Frontend

Aplikasi manajemen keuangan pribadi berbasis web yang dibangun dengan **React 19** + **Vite**. Memungkinkan pengguna untuk mencatat pengeluaran, mengelola target tabungan, dan memantau ringkasan keuangan.

---

## 📋 Daftar Isi

- [Tech Stack](#tech-stack)
- [Struktur Folder](#struktur-folder)
- [Cara Menjalankan](#cara-menjalankan)
- [Arsitektur Aplikasi](#arsitektur-aplikasi)
- [Authentication Flow](#authentication-flow)
- [State Management](#state-management)
- [API Layer](#api-layer)
- [Halaman (Pages)](#halaman-pages)
- [Komponen (Components)](#komponen-components)
- [Utility Functions](#utility-functions)
- [Alur Data Kunci](#alur-data-kunci)

---

## Tech Stack

| Library          | Versi | Fungsi                  |
| ---------------- | ----- | ----------------------- |
| React            | ^19.2 | UI Framework            |
| React Router DOM | ^7.13 | Client-side Routing     |
| Axios            | ^1.13 | HTTP Client             |
| Vite             | ^7.2  | Build Tool / Dev Server |
| CSS Vanilla      | —     | Styling                 |

---

## Struktur Folder

```
src/
├── main.jsx                  # Entry point — mount React ke DOM
├── App.jsx                   # Root component, routing, provider wrapper
├── index.css                 # Global CSS (design system, utilities)
│
├── context/
│   ├── AuthContext.jsx       # Autentikasi: login, logout, verifikasi token
│   └── AppContext.jsx        # Data utama: expenses & savings CRUD + auto-deduct
│
├── services/
│   └── api.js                # Konfigurasi Axios + semua endpoint API
│
├── utils/
│   └── helpers.js            # Fungsi utilitas: format currency, date, warna kategori
│
├── pages/
│   ├── Login.jsx             # Halaman login
│   ├── Dashboard.jsx         # Ringkasan keuangan (statistik + grafik kategori)
│   ├── Expenses.jsx          # Halaman manajemen pengeluaran
│   └── Savings.jsx           # Halaman target tabungan
│
└── components/
    ├── Layout/
    │   └── Header.jsx        # Navbar + navigasi + tombol logout
    ├── Expenses/
    │   ├── ExpenseList.jsx   # Tabel pengeluaran + filter + search
    │   └── ExpenseForm.jsx   # Form tambah/edit pengeluaran (di dalam Modal)
    ├── Savings/
    │   ├── SavingsCard.jsx   # Kartu target tabungan + progress + tambah uang
    │   └── SavingsForm.jsx   # Form tambah/edit target tabungan (di dalam Modal)
    └── UI/
        └── Modal.jsx         # Komponen modal reusable (overlay + close on backdrop)
```

---

## Cara Menjalankan

### Prasyarat

- Node.js >= 18
- Backend berjalan di `http://localhost:5001`

### Langkah

```bash
# Install dependencies
npm install

# Jalankan development server
npm run dev

# Build production
npm run build

# Preview build
npm run preview
```

Server dev berjalan di `http://localhost:5173` (default Vite).

### Environment

Backend URL di-hardcode di `src/services/api.js`:

```js
const API_BASE_URL = "http://localhost:5001/api";
```

Ubah nilai ini jika backend berjalan di port/host berbeda.

---

## Arsitektur Aplikasi

```
main.jsx
  └── <App>
        └── <AuthProvider>          ← Context: token, user, login, logout
              └── <AppProvider>     ← Context: expenses, savings, CRUD functions
                    └── <Router>
                          └── <AppRoutes>
                                ├── /login         → <Login>      (publik)
                                ├── /              → <Dashboard>  (protected)
                                ├── /expenses      → <Expenses>   (protected)
                                └── /savings       → <Savings>    (protected)
```

### Protected Route

Komponen `ProtectedRoute` di `App.jsx` melindungi semua route utama. Logikanya:

1. Jika `loading === true` → tampilkan spinner "Loading..."
2. Jika `token === null` → redirect ke `/login`
3. Jika token ada → render `children` (halaman yang diminta)

Route `/login` juga memiliki redirect balik: jika user sudah login (`token` ada), langsung diarahkan ke `/`.

---

## Authentication Flow

**File:** `src/context/AuthContext.jsx`

### State

| State     | Tipe           | Keterangan                                       |
| --------- | -------------- | ------------------------------------------------ |
| `token`   | string \| null | JWT token, diambil dari `localStorage` saat init |
| `user`    | object \| null | Data user dari API `/auth/verify`                |
| `loading` | boolean        | `true` saat verifikasi token berlangsung         |

### Lifecycle

```
App mount
  └── verifyToken()
        ├── Jika token tidak ada → setLoading(false) → selesai
        └── Jika token ada → GET /auth/verify
              ├── Berhasil → setUser(data), setLoading(false)
              └── Gagal    → logout() (hapus token, reset state)
```

### Fungsi

#### `login(username, password)`

1. `POST /auth/login` → mendapatkan JWT token
2. Simpan token ke `localStorage`
3. `GET /auth/verify` → ambil data user
4. Update state `token` dan `user`

#### `logout()`

1. Hapus `token` dari `localStorage`
2. Reset `token = null`, `user = null`
3. `ProtectedRoute` otomatis redirect ke `/login`

### Nilai yang Tersedia via `useAuth()`

```js
const { token, user, loading, login, logout, isAuthenticated } = useAuth();
```

---

## State Management

**File:** `src/context/AppContext.jsx`

Semua data pengeluaran dan tabungan dikelola di sini menggunakan React Context + useState. Data di-fetch otomatis ketika aplikasi pertama kali load (`useEffect` pada mount).

### State

| State      | Tipe           | Keterangan                      |
| ---------- | -------------- | ------------------------------- |
| `expenses` | array          | Semua data pengeluaran user     |
| `savings`  | array          | Semua data target tabungan user |
| `loading`  | boolean        | Status loading operasi API      |
| `error`    | string \| null | Pesan error terakhir            |

### Fungsi Expenses

| Fungsi                    | API Call               | Keterangan                                                    |
| ------------------------- | ---------------------- | ------------------------------------------------------------- |
| `fetchExpenses(params?)`  | `GET /expenses`        | Ambil semua pengeluaran, update state                         |
| `addExpense(data)`        | `POST /expenses`       | Tambah expense, lalu otomatis panggil `autoDeductFromSavings` |
| `updateExpense(id, data)` | `PUT /expenses/:id`    | Update expense, perbarui state lokal                          |
| `deleteExpense(id)`       | `DELETE /expenses/:id` | Hapus expense dari API dan state                              |

### Fungsi Savings

| Fungsi                         | API Call                | Keterangan                        |
| ------------------------------ | ----------------------- | --------------------------------- |
| `fetchSavings(params?)`        | `GET /savings`          | Ambil semua savings, update state |
| `addSaving(data)`              | `POST /savings`         | Tambah target tabungan baru       |
| `updateSaving(id, data)`       | `PUT /savings/:id`      | Update target tabungan            |
| `deleteSaving(id)`             | `DELETE /savings/:id`   | Hapus target tabungan             |
| `addMoneyToSaving(id, amount)` | `POST /savings/:id/add` | Tambah uang ke saving tertentu    |

### ⚡ Auto-Deduct Logic

Ini adalah logika inti yang paling penting. Setiap kali pengguna **menambah pengeluaran baru**, aplikasi otomatis mengurangi saldo tabungan aktif.

**Alur `autoDeductFromSavings(amount)`:**

```
1. Filter savings yang status === 'active'
2. Sort berdasarkan createdAt (yang paling lama dibuat diprioritaskan)
3. Ambil saving pertama (oldest active saving)
4. Hitung: newCurrentAmount = saving.currentAmount - amount
5. (Warning jika saldo menjadi negatif — tidak diblokir)
6. PUT /savings/:id → update ke API
7. Update state lokal savings
```

> **Catatan penting:** Auto-deduct tidak memblokir pembuatan expense meskipun saldo tabungan menjadi negatif. Error pada auto-deduct tidak melempar exception ke caller (expense tetap tersimpan).

---

## API Layer

**File:** `src/services/api.js`

Menggunakan satu instance Axios (`api`) dengan base URL `http://localhost:5001/api`.

### Request Interceptor

Setiap request **otomatis menyisipkan JWT token** dari `localStorage` ke header `Authorization`:

```
Authorization: Bearer <token>
```

### Endpoint Map

#### Auth

| Method | Endpoint       | Fungsi                             |
| ------ | -------------- | ---------------------------------- |
| POST   | `/auth/login`  | Login, mendapatkan JWT token       |
| GET    | `/auth/verify` | Verifikasi token + ambil data user |

#### Expenses

| Method | Endpoint          | Fungsi                                         |
| ------ | ----------------- | ---------------------------------------------- |
| GET    | `/expenses`       | Ambil semua pengeluaran (support query params) |
| GET    | `/expenses/:id`   | Ambil satu pengeluaran                         |
| POST   | `/expenses`       | Buat pengeluaran baru                          |
| PUT    | `/expenses/:id`   | Update pengeluaran                             |
| DELETE | `/expenses/:id`   | Hapus pengeluaran                              |
| GET    | `/expenses/stats` | Statistik pengeluaran                          |

#### Savings

| Method | Endpoint           | Fungsi                                 |
| ------ | ------------------ | -------------------------------------- |
| GET    | `/savings`         | Ambil semua target tabungan            |
| GET    | `/savings/:id`     | Ambil satu target tabungan             |
| POST   | `/savings`         | Buat target tabungan baru              |
| PUT    | `/savings/:id`     | Update target tabungan                 |
| DELETE | `/savings/:id`     | Hapus target tabungan                  |
| POST   | `/savings/:id/add` | Tambah uang ke tabungan (`{ amount }`) |

---

## Halaman (Pages)

### `/login` — `Login.jsx`

Halaman publik untuk masuk ke aplikasi.

**State lokal:** `username`, `password`, `error`, `loading`

**Flow:**

1. User isi form → klik "Sign In"
2. Validasi: username & password tidak boleh kosong
3. Panggil `login()` dari `AuthContext`
4. Jika berhasil → navigate ke `/`
5. Jika gagal → tampilkan pesan error dari API response

---

### `/` — `Dashboard.jsx`

Halaman ringkasan keuangan. **Read-only, tidak ada operasi tulis.**

**Data:** Diambil dari `AppContext` → `expenses` dan `savings`

**Kalkulasi yang dilakukan:**

| Kalkulasi            | Logika                                                               |
| -------------------- | -------------------------------------------------------------------- |
| `totalExpenses`      | `expenses.reduce(sum + amount, 0)`                                   |
| `expensesByCategory` | Groupby kategori, jumlahkan amount                                   |
| `categoryData`       | Array `{category, amount, percentage}`, di-sort descending by amount |
| `totalSavingsTarget` | `savings.reduce(sum + targetAmount, 0)`                              |
| `totalSaved`         | `savings.reduce(sum + currentAmount, 0)`                             |
| `savingsProgress`    | `(totalSaved / totalSavingsTarget) * 100`                            |
| `recentExpenses`     | Sort by date desc, ambil 5 teratas                                   |

**Tampilan:**

- 3 stat cards (Total Pengeluaran, Total Tabungan, Target Tabungan)
- Breakdown pengeluaran per kategori dengan progress bar
- Daftar 5 pengeluaran terbaru

---

### `/expenses` — `Expenses.jsx`

Halaman manajemen pengeluaran.

**State lokal:** `showForm` (boolean), `editingExpense` (object | null)

**Flow Add:**

1. Klik "Tambah Pengeluaran" → `setShowForm(true)`, `editingExpense = null`
2. `ExpenseForm` terbuka sebagai modal dalam mode "tambah"

**Flow Edit:**

1. Klik Edit pada baris di `ExpenseList` → `setEditingExpense(expense)`, `setShowForm(true)`
2. `ExpenseForm` terbuka sebagai modal dalam mode "edit" dengan data pre-filled

**Flow Tutup:**

1. `setShowForm(false)`, `editingExpense = null`

---

### `/savings` — `Savings.jsx`

Halaman manajemen target tabungan.

**State lokal:** `showForm` (boolean), `editingSaving` (object | null)

**Logika tampilan:**

- `savings.length === 0` → Tampilkan empty state + tombol CTA
- Savings dipisah menjadi dua seksi:
  - **"Target Aktif"** → filter `status === 'active'`
  - **"Target Selesai"** → filter `status === 'completed'`

---

## Komponen (Components)

### `Header.jsx`

Navbar tetap di atas halaman.

- Mendeteksi route aktif via `useLocation()` untuk highlight nav link
- Menampilkan username dari `AuthContext`
- Tombol Logout: konfirmasi dialog → panggil `logout()` → navigate `/login`

---

### `Modal.jsx`

Komponen modal reusable yang digunakan oleh `ExpenseForm`, `SavingsForm`, dan `SavingsCard`.

**Props:**

| Prop       | Tipe      | Keterangan                             |
| ---------- | --------- | -------------------------------------- |
| `isOpen`   | boolean   | Kontrol show/hide modal                |
| `onClose`  | function  | Handler untuk menutup modal            |
| `title`    | string    | Judul yang ditampilkan di header modal |
| `children` | ReactNode | Konten modal                           |

**Perilaku:** Klik pada backdrop (area luar modal) menutup modal. Klik di dalam modal tidak menutup.

---

### `ExpenseList.jsx`

Tabel daftar pengeluaran dengan fitur filter.

**State lokal:** `filter` (string search), `categoryFilter` (string kategori)

**Filter logic:**

```js
expenses.filter(
  (expense) =>
    expense.title.toLowerCase().includes(filter.toLowerCase()) &&
    (categoryFilter === "All" || expense.category === categoryFilter),
);
```

**Fitur:**

- Search input untuk filter berdasarkan judul
- Filter tombol per kategori (All, Food, Transport, dst.)
- Summary total amount dari hasil filter
- Tombol Edit → memanggil prop `onEdit(expense)`
- Tombol Hapus → konfirmasi dialog → panggil `deleteExpense(id)`

---

### `ExpenseForm.jsx`

Form tambah/edit pengeluaran di dalam Modal.

**Props:**

| Prop      | Tipe           | Keterangan                                    |
| --------- | -------------- | --------------------------------------------- |
| `isOpen`  | boolean        | Kontrol modal                                 |
| `onClose` | function       | Handler tutup                                 |
| `expense` | object \| null | Jika ada → mode edit; jika null → mode tambah |

**State lokal:** `formData`, `errors`, `submitting`

**Kategori:** Food, Transport, Shopping, Entertainment, Bills, Healthcare, Education, Other

**Validasi:**

- `title`: tidak boleh kosong
- `amount`: harus > 0
- `date`: tidak boleh kosong

**Input Currency:** Field `amount` menggunakan `handleCurrencyInput` yang hanya mengizinkan angka. Tampilan menggunakan `formatRupiahInput()` (dengan separator ribuan `.`), tapi value yang disimpan ke state adalah angka murni. Saat submit, dikonversi ke `parseFloat`.

**Flow submit:**

1. Validasi form
2. Jika `expense` ada → `updateExpense(id, data)`
3. Jika `expense` null → `addExpense(data)` (+ trigger auto-deduct)
4. `onClose()`

---

### `SavingsCard.jsx`

Kartu tampilan untuk satu target tabungan.

**Props:** `saving` (object), `onEdit` (function)

**State lokal:** `showAddMoney` (boolean), `amount` (string), `submitting` (boolean)

**Logika status badge:**

| Kondisi                         | Status    | CSS Class   |
| ------------------------------- | --------- | ----------- |
| `saving.status === 'completed'` | Selesai   | `completed` |
| `daysRemaining < 0`             | Terlambat | `overdue`   |
| Default                         | Aktif     | `active`    |

**Fitur Tambah Uang:**

1. Klik "Tambah Uang" → buka modal inline
2. Input jumlah (format Rupiah)
3. Submit → `addMoneyToSaving(saving._id, numAmount)`
4. Tombol "Tambah Uang" di-disable jika `status === 'completed'`

---

### `SavingsForm.jsx`

Form tambah/edit target tabungan di dalam Modal.

**Props:** `isOpen`, `onClose`, `saving` (null = mode tambah)

**Fields:**

| Field           | Validasi            | Default |
| --------------- | ------------------- | ------- |
| `name`          | Tidak boleh kosong  | `''`    |
| `targetAmount`  | Harus > 0           | `''`    |
| `currentAmount` | Tidak boleh negatif | `'0'`   |
| `deadline`      | Tidak boleh kosong  | `''`    |
| `description`   | Opsional            | `''`    |

---

## Utility Functions

**File:** `src/utils/helpers.js`

| Fungsi                       | Input         | Output    | Keterangan                                        |
| ---------------------------- | ------------- | --------- | ------------------------------------------------- |
| `formatCurrency(amount)`     | number        | string    | Format ke IDR: `Rp 1.500.000`                     |
| `formatRupiahInput(value)`   | number/string | string    | Separator ribuan titik: `1500000` → `"1.500.000"` |
| `parseRupiahInput(value)`    | string        | number    | Kebalikan: `"1.500.000"` → `1500000`              |
| `formatDate(date)`           | date string   | string    | Format panjang: `"28 Februari 2026"`              |
| `formatDateInput(date)`      | date          | string    | Format untuk input: `"2026-02-28"`                |
| `getDaysRemaining(deadline)` | date string   | number    | Sisa hari hingga deadline (negatif = terlambat)   |
| `getCategoryColor(category)` | string        | hex color | Warna per kategori untuk UI                       |
| `getCategoryEmoji(category)` | string        | emoji     | Emoji per kategori                                |

### Peta Kategori

| Kategori      | Warna     | Emoji |
| ------------- | --------- | ----- |
| Food          | `#f59e0b` | 🍔    |
| Transport     | `#3b82f6` | 🚗    |
| Shopping      | `#ec4899` | 🛍️    |
| Entertainment | `#8b5cf6` | 🎬    |
| Bills         | `#ef4444` | 💡    |
| Healthcare    | `#10b981` | ⚕️    |
| Education     | `#6366f1` | 📚    |
| Other         | `#64748b` | 📦    |

---

## Alur Data Kunci

### 1. Menambah Pengeluaran Baru

```
User klik "Tambah" di ExpenseForm
      ↓
validate() — cek title, amount, date
      ↓
addExpense(data) [AppContext]
      ↓
  ┌── POST /expenses → simpan ke DB
  │         ↓
  │   setExpenses([newExpense, ...expenses]) — update state
  │
  └── autoDeductFromSavings(amount)
            ↓
        Filter savings aktif, sort by createdAt ASC
            ↓
        Kurangi currentAmount saving pertama
            ↓
        PUT /savings/:id — update ke DB
            ↓
        Update state savings
      ↓
onClose() — tutup modal
```

### 2. Tambah Uang ke Tabungan

```
User isi input di SavingsCard → klik "Tambah"
      ↓
parseRupiahInput(amount) → number
      ↓
addMoneyToSaving(saving._id, numAmount) [AppContext]
      ↓
POST /savings/:id/add { amount }
      ↓
setShowAddMoney(false) — tutup modal inline
```

### 3. Autentikasi Token pada Setiap Request

```
Setiap HTTP request dari Axios
      ↓
Request Interceptor (api.js)
      ↓
Baca token dari localStorage
      ↓
Tambahkan header: Authorization: Bearer <token>
      ↓
Request dikirim ke backend
```

---

## Catatan Developer

- **Data tidak di-refresh otomatis** setelah operasi. State diperbarui secara **optimistic** — hasil response dari API langsung di-merge ke state tanpa re-fetch seluruh list.
- **Auto-deduct tidak reversible** dari frontend. Jika pengguna menghapus expense, saldo tabungan tidak dikembalikan secara otomatis.
- **Token expiry** tidak ditangani secara eksplisit di frontend. Jika token expired, API akan return error dan `verifyToken` saat mount akan memanggil `logout()`.
- **Format Rupiah:** State menyimpan angka murni (number), bukan string berformat. Formatting hanya terjadi di layer tampilan menggunakan helper functions.
