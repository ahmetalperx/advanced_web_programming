# Advanced Web Programming (*Napredno web programiranje*)

[![Course](https://img.shields.io/badge/Course-Advanced%20Web%20Programming-blue.svg)](https://www.ferit.unios.hr/)
[![Institution](https://img.shields.io/badge/Institution-FERIT%20Osijek-red.svg)](https://www.ferit.unios.hr/)
[![University](https://img.shields.io/badge/University-UNIOS-teal.svg)](https://www.unios.hr/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB.svg?logo=python&logoColor=white)](https://www.python.org/)
[![Bottle](https://img.shields.io/badge/Backend-Bottle%20%2B%20Waitress-222222.svg)](https://bottlepy.org/)
[![TailwindCSS](https://img.shields.io/badge/CSS-Tailwind-06B6D4.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PHP](https://img.shields.io/badge/PHP-8.3.x-777BB4.svg?logo=php&logoColor=white)](https://www.php.net/)
[![Laravel](https://img.shields.io/badge/Laravel-12.x-FF2D20.svg?logo=laravel&logoColor=white)](https://laravel.com/)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1.svg?logo=mysql&logoColor=white)](https://www.mysql.com/)

This repository contains the **Final Course Project** and the complete **Laboratory Exercise** solutions, execution logs, and output verifications submitted by Erasmus+ exchange student **Ahmet Alper Erdoğan** for the **Advanced Web Programming (*Napredno web programiranje*)** course at **FERIT Osijek** (Josip Juraj Strossmayer University of Osijek).

---

## 🏛️ Course & Student Information

* **Institution:** Faculty of Electrical Engineering, Computer Science and Information Technology Osijek ([FERIT](https://www.ferit.unios.hr/))
* **University:** Josip Juraj Strossmayer University of Osijek (*UNIOS*)
* **Course:** Advanced Web Programming (*Napredno web programiranje*)
* **Course Professor:** **prof. dr. sc. Ivica Lukić** ([`ivica.lukic@ferit.hr`](mailto:ivica.lukic@ferit.hr))
* **Teaching Assistants:**
  * **Dina Šabanović** ([`dina.sabanovic@ferit.hr`](mailto:dina.sabanovic@ferit.hr))
  * **Tea Krčmar, univ. mag. ing. comp.** ([`tea.krcmar@ferit.hr`](mailto:tea.krcmar@ferit.hr))
* **Student:** **Ahmet Alper Erdoğan** (Erasmus+ Exchange Student)
* **Contact E-mail:** [`ahmetalpererdogan@gmail.com`](mailto:ahmetalpererdogan@gmail.com)
* **GitHub Repository:** [ahmetalperx/advanced_web_programming](https://github.com/ahmetalperx/advanced_web_programming)

---

## 🎬 Final Course Project: Movies & Series Watchlist

* **Location:** [`project/`](project/)
* **Status:** Approved by prof. dr. sc. Ivica Lukić (16 Oct 2026) & Completed
* **Stack:** Python (`Bottle` + `Waitress` + `httpx`), JSON file persistence, HTML/SimpleTemplate, `Tailwind CSS`, Vanilla JavaScript

### Key Features
* **Home Directory (`/`):** Animated diagonal poster collage backdrop built from unique watchlist posters, live user search (`/` focus shortcut, `Enter` quick navigation, `Escape` clear), and active-user highlight.
* **User Profiles (`/<username>`):** Responsive 2–6 column poster grid with IMDb, rating, runtime, release year, and YouTube trailer embed inside a full-screen detail overlay (keyboard arrows, previous/next, random picker).
* **Intersection Comparison:** Logged-in users viewing another profile can toggle the intersection filter to show only titles shared between both lists.
* **Interactive Edit Mode:**
  * Pointer & touch 2D FLIP drag-and-drop card reordering with auto-scroll.
  * Live TMDB search, duplicate title detection/replacement prompt, multi-poster selector modal, and metadata refresh.
  * Optimistic concurrency control (`db_version` + `409 Conflict`) and cross-tab `localStorage` synchronization to prevent silent overwrites across open tabs.
* **Security & Performance:** Signed HTTP cookies, sliding-window per-user and global rate limiting, in-memory TTL API caching, atomic temp-file writes (`os.fsync` + `os.replace`), and strict URL sanitization.

### Project Structure & Quick Run

```text
project/
├── backend/
│   └── main.py          # Bottle REST API + Waitress server
├── database/
│   └── database.json    # Sample dataset (4 demo accounts)
├── frontend/
│   ├── index.html       # Home directory template
│   ├── user.html        # Profile & overlay template
│   └── script.js        # Client-side UI & interaction logic
├── requirements.txt
└── README.md
```

```powershell
cd project
pip install -r requirements.txt   # or: pip install bottle httpx waitress
python backend/main.py
```

* Open `http://127.0.0.1:7860` in your browser.
* **Demo Accounts:** `alice` / `alice`, `bob` / `bob`, `charlie` / `charlie`, `demo` / `demo` (empty starter list).
* *(Optional)* Set `TMDB_API_KEY`, `OMDB_API_KEY`, and `COOKIE_SECRET` environment variables for live TMDB search and OMDb metadata lookups (IMDb ratings also fall back cleanly to Cinemeta when `OMDB_API_KEY` is unset).

---

## 📁 Course Obligations & Official Resources

According to the consultative course requirements, obligations comprise solving **3 Laboratory Exercises** followed by an independent **Final Project**:

* 📄 **Laboratory Exercises Specification:** [3 Laboratory Exercises (Google Drive)](https://drive.google.com/file/d/13oNo3z0Bn2QuC5-9ek_jQVM88ROEMUNx/view)
* 📂 **Reference Examples Folder:** [Examples Drive Repository](https://drive.google.com/open?id=1z3IXwFWSjsvIC5-VUWoniDm6_Y9m9u3h)
* 📚 **Recommended Course Literature & Books:** [Online Books (Google Drive)](https://drive.google.com/open?id=1xcnWNNsogNkjBT3gy-_QhJyXq0V5pf_0)
* 📖 **Object-Oriented PHP References:**
  * [TutorialsPoint - PHP Object Oriented](https://www.tutorialspoint.com/php/php_object_oriented.htm)
  * [W3Schools - PHP OOP Fundamentals](https://www.w3schools.com/php/php_oop_what_is.asp)
  * [PHP Tutorial - Object-Oriented PHP Guide](https://www.phptutorial.net/php-oop/)
* 🚀 **Laravel Documentation & Tutorials:**
  * [Laravel Official Documentation (Installation & Architecture)](https://laravel.com/docs/12.x/installation)
  * [MageComp - CRUD Operations in Laravel](https://magecomp.com/blog/crud-operation-laravel-8/)
  * [ItSolutionStuff - Laravel CRUD Application Tutorial](https://www.itsolutionstuff.com/post/laravel-9-crud-application-tutorial-exampleexample.html?utm_content=cmp-true)
  * [AppDividend - Laravel CRUD Step-by-Step](https://appdividend.com/2022/01/26/laravel-8-crud/)

---

## 📚 Laboratory Exercises Summary

| Exercise | Module / Focus | Description | Technologies |
| :--- | :--- | :--- | :--- |
| **Exercise 1** | OOP Web Scraper & DB | Web scraper fetching graduate theses from FERIT endpoints and persisting them via OOP interface to MySQL. | PHP 8.3 OOP, cURL, MySQL (PDO) |
| **Exercise 2 (Task 1)** | Database Backup & Zip | Dynamic CLI backup tool generating formatted SQL dumps and compressing into `.zip`. | PHP CLI, PDO, ZipArchive |
| **Exercise 2 (Task 2)** | XML Parsing & Profiles | XML dataset parser (`LV2.xml`) rendering responsive profile cards with SVG fallback. | SimpleXML, HTML5, CSS3 Glassmorphism |
| **Exercise 2 (Task 3)** | Cryptography Vault | Secure document upload and decryption vault using AES-256-CBC. | OpenSSL, AES-256-CBC, Multipart Upload |
| **Exercise 3** | Laravel Project Platform | Full-featured collaborative project management application with role permissions & multi-language localization. | Laravel 12.x, Blade, Tailwind CSS, MySQL |

---

## 🔍 Detailed Exercise Breakdown

### 📘 Exercise 1: OOP Thesis Scraper & Persistence
* **Location:** [`exercise_1/task_1/index.php`](exercise_1/task_1/index.php)
* **Features:**
  * Defines and implements `iRadio` interface (`create($data)`, `save()`, `read()`).
  * Connects to `https://stup.ferit.hr/zavrsni-radovi/page/$number/` (pages 2 to 6) using cURL.
  * Parses thesis title, content snippet, link, and identification number.
  * Saves parsed records into the MySQL `thesis` database (`graduate_theses` table) with fluent method chaining (`$thesis -> create($data) -> save()`).
  * Retrieves and displays all persisted records with structured verification status.

#### 🖥️ Scraper Execution Console Output
```text
// ---------------------------------------------------------------------------------------------- //
[ INFO ] | database 'thesis' and table 'graduate_theses' created
// ---------------------------------------------------------------------------------------------- //
[ URL ] | https://stup.ferit.hr/zavrsni-radovi/page/2
[ THESIS 1 ] | Abbrevio – web aplikacija za skraćenice | 76381967583
[ THESIS 2 ] | Aplikacija za spajanje pasa i budućih vlasnika | 47726994562
[ THESIS 3 ] | Web aplikacija za vođenje podataka o udomljenim psima u azilu | 47726994562
[ THESIS 4 ] | Web aplikacija kao platforma za postavljanje i korištenje kvizova | 52685771113
[ THESIS 5 ] | Izrada web oglasnika za usluge obavljanja poslova u kućanstvu | 52685771113
[ THESIS 6 ] | Izrada Shopify web trgovine namijenjene proizvođaču poljoprivrednih proizvoda | 52685771113
...
```

---

### 📗 Exercise 2: Advanced Data Manipulation, Parsing & Security

#### Task 1: Dynamic Database Backup & Compression
* **Location:** [`exercise_2/task_1/index.php`](exercise_2/task_1/index.php)
* **Features:**
  * Accepts any database name dynamically as a command-line argument (`$argv[1]`).
  * Introspects table structures via `SHOW TABLES` and column metadata via `SHOW COLUMNS`.
  * Exports formatted SQL `INSERT INTO ... VALUES (...)` statements to `.txt`.
  * Automatically creates a compressed `.zip` archive using PHP's native `ZipArchive`.

#### 🖥️ CLI Backup Console Output
```text
// ---------------------------------------------------------------------------------------------- //
[ INFO ] | thesis_backup.txt file created
[ INFO ] | thesis_backup.zip file created
// ---------------------------------------------------------------------------------------------- //
```

#### Task 2: XML Data Extraction & Responsive Profile Cards
* **Location:** [`exercise_2/task_2/index.php`](exercise_2/task_2/index.php)
* **Features:**
  * Parses `LV2.xml` containing 100 person records (ID, first name, last name, email, gender, picture URL, resume).
  * Displays modern glassmorphism profile cards.
  * Incorporates an inline dynamic SVG initials avatar fallback in case remote avatar links fail.

<p align="center">
  <img src="exercise_2/task_2/output.png" alt="XML Data Extraction and Responsive Cards" width="100%">
</p>

#### Task 3: Secure Document Encryption & Decryption Vault
* **Location:** [`exercise_2/task_3/index.php`](exercise_2/task_3/index.php)
* **Features:**
  * Allows uploading documents or images (PDF, JPEG, PNG).
  * Encrypts files using modern OpenSSL (`AES-256-CBC` cipher with secure IV generation), serving as a modern and secure replacement for deprecated Mcrypt in PHP 8.3+.
  * Stores strictly encrypted payloads (`.enc`) on the server.
  * Lists uploaded documents and provides on-the-fly decryption and download links.

<p align="center">
  <img src="exercise_2/task_3/output_1.png" alt="Document Upload Vault" width="49%">
  <img src="exercise_2/task_3/output_2.png" alt="Decrypted Downloads Vault" width="49%">
</p>

---

### 📙 Exercise 3: Collaborative Project Management System (Laravel)

* **Location:** [`exercise_3/projects/`](exercise_3/projects/)
* **Architecture:** Minimalist, clean Laravel application without extraneous framework bloat.

#### Task 1: Project Management & Permissions
* **Authentication:** User registration (`/register`), login (`/login`), and logout (`/logout`) using clean controller actions.
* **Database Models & Migrations:**
  * `projects` table: `name`, `description`, `price`, `done_jobs`, `start_date`, `end_date`, `manager_id`.
  * `project_user` pivot table supporting many-to-many team member assignments.
* **Two-Section Profile Dashboard:**
  1. **Projects Managed by Me:** Displays all projects opened and managed by the authenticated user.
  2. **Projects Where I Am a Team Member:** Displays all projects where the authenticated user is assigned as a collaborator.
* **Strict Role-Based Permission Control:**
  * **Project Manager:** Full access to edit all project fields and team members.
  * **Team Members:** Strictly restricted to updating only the completed jobs (`done_jobs`) attribute; all other fields are locked with `disabled`/`readonly` attributes and backend validation safeguards.

#### Task 2: Multi-Language Localization
* **Languages Supported:**
  * 🇬🇧 **English (EN)**
  * 🇵🇱 **Polish (PL)**
  * 🇹🇷 **Turkish (TR)** (added extension)
* **Session-Based Switcher:** Immediate one-click language switching via [`LanguageController`](exercise_3/projects/app/Http/Controllers/LanguageController.php) and custom global [`SetLocale`](exercise_3/projects/app/Http/Middleware/SetLocale.php) middleware.
* **Full Dictionary Coverage:** Complete UI strings, buttons, badges, descriptions, flash notices, and form validation error messages are fully localized in [`lang/en.json`](exercise_3/projects/lang/en.json), [`lang/pl.json`](exercise_3/projects/lang/pl.json), and [`lang/tr.json`](exercise_3/projects/lang/tr.json).

#### 📸 Visual Walkthrough & Execution Screenshots

##### 1. Two-Tier Collaborative Dashboard (Managed vs. Team Member Projects)
* 🇬🇧 **English (EN):**
<p align="center">
  <img src="exercise_3/output_2_en.png" alt="Collaborative Dashboard - English" width="100%">
</p>

* 🇵🇱 **Polish (PL) & 🇹🇷 Turkish (TR) Localized Dashboards:**
<p align="center">
  <img src="exercise_3/output_2_pl.png" alt="Collaborative Dashboard - Polish" width="49%">
  <img src="exercise_3/output_2_tr.png" alt="Collaborative Dashboard - Turkish" width="49%">
</p>

##### 2. Multi-Language Interface (English, Polish, Turkish)
Full dictionary and interface localization tested across three languages:
<p align="center">
  <img src="exercise_3/output_1_en.png" alt="English Interface" width="32%">
  <img src="exercise_3/output_1_pl.png" alt="Polish Interface" width="32%">
  <img src="exercise_3/output_1_tr.png" alt="Turkish Interface" width="32%">
</p>

##### 3. Role-Based Permission Control (Editing Restricted for Team Members)
Form inputs locked with `disabled`/`readonly` attributes for team members, allowing only `done_jobs` updates:

* 🇬🇧 **English (EN):**
<p align="center">
  <img src="exercise_3/output_3_en.png" alt="Role-Based Edit Restrictions - English" width="100%">
</p>

* 🇵🇱 **Polish (PL) & 🇹🇷 Turkish (TR) Localized Edit Forms:**
<p align="center">
  <img src="exercise_3/output_3_pl.png" alt="Role-Based Edit Restrictions - Polish" width="49%">
  <img src="exercise_3/output_3_tr.png" alt="Role-Based Edit Restrictions - Turkish" width="49%">
</p>

##### 4. Project Creation & Localized Validation

* 🇬🇧 **English (EN):**
<p align="center">
  <img src="exercise_3/output_4_en.png" alt="Project Creation Form - English" width="100%">
</p>

* 🇵🇱 **Polish (PL) & 🇹🇷 Turkish (TR) Localized Creation Forms:**
<p align="center">
  <img src="exercise_3/output_4_pl.png" alt="Project Creation Form - Polish" width="49%">
  <img src="exercise_3/output_4_tr.png" alt="Project Creation Form - Turkish" width="49%">
</p>

---

#### 👥 Seeded Teaching Staff & Demo Accounts
All accounts are pre-seeded with the password: `password123`

| Name | Role | Email | Seeded Project |
| :--- | :--- | :--- | :--- |
| **Ahmet Alper Erdoğan** | Student / Manager | `alper@ferit.hr` | *FERIT Student Portal & Project Platform* (Manager) |
| **prof. dr. sc. Ivica Lukić** | Course Professor | `ivica.lukic@ferit.hr` | *Napredno Web Programiranje (Course Management)* (Manager) |
| **Dina Šabanović** | Teaching Assistant | `dina.sabanovic@ferit.hr` | *Collaborative Academic Platform* (Manager) |
| **Tea Krčmar, univ. mag. ing. comp.** | Junior Researcher | `tea.krcmar@ferit.hr` | Team Member on collaborative projects |

---

## 🚀 Local Setup & Installation (Laboratory Exercises)

### Prerequisites
* **PHP:** `8.3.x` with `pdo_mysql`, `curl`, `openssl`, `zip`, `mbstring` extensions enabled.
* **Web Server:** Laragon WAMP / Apache / Nginx.
* **Database:** MySQL 5.7+ / 8.0+.
* **Composer:** 2.x+.

### 1. Database Configuration
Ensure MySQL is running on `127.0.0.1:3306` with user `root` (no password). Create databases if needed:
```sql
CREATE DATABASE thesis CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE projects_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Running Exercise 1 & 2
```powershell
# Run Exercise 1 Thesis Scraper
php exercise_1/task_1/index.php

# Run Exercise 2 Task 1 (Database Backup to .txt and .zip)
php exercise_2/task_1/index.php thesis

# Run Exercise 2 Task 2 & Task 3 (via local web server or Laragon)
# Accessible via: http://localhost/advanced_web_programming/exercise_2/task_2/index.php
# Accessible via: http://localhost/advanced_web_programming/exercise_2/task_3/index.php
```

### 3. Running Exercise 3 (Laravel)
```powershell
cd exercise_3/projects

# Copy environment configuration
cp .env.example .env

# Install dependencies (if needed)
composer install

# Generate application encryption key
php artisan key:generate

# Run database migrations and seed official teaching staff
php artisan migrate --seed

# Launch local development server
php artisan serve
```

Visit [`http://localhost:8000`](http://localhost:8000) in your web browser.

---

## 📬 Contact & Inquiries

* **Student:** Ahmet Alper Erdoğan ([`ahmetalpererdogan@gmail.com`](mailto:ahmetalpererdogan@gmail.com))
* **Faculty:** Faculty of Electrical Engineering, Computer Science and Information Technology Osijek (FERIT)
* **University:** Josip Juraj Strossmayer University of Osijek, Croatia
