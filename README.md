<p align="center">
  <img src="site/og-image-en.png" alt="mygit — Git Project, Data Structures, University of Isfahan" width="820">
</p>

<p align="center">
  <b>English</b> · <a href="#fa">فارسی</a>
</p>

<a name="en"></a>

# mygit — Git Project

**Design and implementation of a version control system from scratch, built on custom data structures**

Phase 2 project of the Data Structures course — Faculty of Computer Engineering, University of Isfahan — Fall 2026 (1405 SH)<br>
Course instructor: Dr. Fatemi

🌐 **Project website:** [alizn7.github.io/mygit-vcs-spec/en](https://alizn7.github.io/mygit-vcs-spec/en/)

The specification was written in Persian. The English edition is a full translation of it.

| | English | Persian (original) |
|---|---|---|
| 📖 Full specification (web version) | [en/](https://alizn7.github.io/mygit-vcs-spec/en/) | [alizn7.github.io/mygit-vcs-spec](https://alizn7.github.io/mygit-vcs-spec/) |
| 📄 Download PDF | [project-git-spec-en.pdf](https://alizn7.github.io/mygit-vcs-spec/project-git-spec-en.pdf) | [project-git-spec.pdf](https://alizn7.github.io/mygit-vcs-spec/project-git-spec.pdf) |
| 🖨️ Printable A4 version | [spec-en.html](https://alizn7.github.io/mygit-vcs-spec/spec-en.html) | [spec.html](https://alizn7.github.io/mygit-vcs-spec/spec.html) |
| 🎙️ Voice commit tool | [mygit-voice.zip](https://alizn7.github.io/mygit-vcs-spec/tools/mygit-voice.zip) | |

---

## What is the project about?

Each student builds a simplified version of Git.
The program is called `mygit` and keeps all repository data in a `.mygit` folder.
It runs as an interactive command-line program. Commands are typed with the `git` prefix, just like in real Git:

- **Setup:** `init`, `register`
- **Tracking changes:** `add`, `rm`, `ls-files`, `status`, `commit`, `restore`
- **History:** `log`, `show`, `search`
- **Branching and merging:** `branch`, `checkout`, `merge`, `conflict resolve`, `revert`
- **Remote repository:** `remote`, `clone`, `push`, `pull`, `pull-request`

The main goal is to work with data structures inside a real system.
Students may not use the language's built-in data structures.
They implement every structure themselves, and each one has a specific role in the system:

| Data structure | Role in mygit |
|---|---|
| `MyArrayList` | Dynamic lists (conflicted files, `status` and `ls-files` output, sorted input of the Hasher) |
| `MyHashMap` | Branch reference table (`RefTable`) and visited commits in the LCA algorithm |
| `MyLinkedList` (doubly linked) | Commit chain of each branch, traversed by `log` |
| `BranchTree` | Parent–child relationships between branches |
| Binary search tree (`BST`) | Global index of all commits by their SHA-1 ID |
| `AVLTree` | File list of each commit and the staging area, keyed by file path |
| `MyPriorityQueue` (max-heap) | Ranking `search` results by keyword frequency |

## Design highlights

- **Smart snapshots:** Unchanged files are not stored again. The new commit only points to the commit that holds the file's last physical copy.
- **Merge with the lowest common ancestor (LCA):** Conflicts are found with a three-way comparison. The user resolves each one with a dedicated command (`git conflict resolve`).
- **Squash merge:** A merge creates a single-parent commit. The history stays simple and easy to follow.
- **Layered architecture:** The program has six modules: View, Service, Storage, Core, DataStructures and Algorithms. Each layer may only depend on the layers it is allowed to use.
- **Local remote repository:** `push`, `pull`, `clone` and pull requests work between folders. The base project needs no network.
- **Error handling:** Every error has a clear message, and the program never crashes.

## Bonus features

Each feature is optional. Full details are in Chapter 8 of the specification.

1. Server and network API (`push`, `pull`, `clone` and pull requests over the network)
2. Merge and pull requests with full history (two-parent merge commits)
3. Time machine: `reset` and `undo`
4. Prefix search with a trie
5. Advanced hashing: Merkle tree or rolling hash
6. Diff engine with the LCS algorithm (`git diff`)
7. Notification bot for Telegram or Bale
8. AI assistant: automatic commit messages, error explanations and voice commits
9. File management in the console and a file tree
10. Tree view of branches

---

## 🎙️ Voice commit tool (for students)

This tool is for bonus feature 8 (`git commit --voice`).
The user talks with an AI, and together they choose a commit message.
The tool handles the audio, the graphical page and the connection to the model.
You only run the tool from your program and read its output.
You don't need to change the tool's code, and it is not graded.
The tool's page is in Persian.

The other two parts of bonus feature 8 (`git commit --auto` and `git explain`) use the Groq API. They are explained in section 8-2 of the specification.

### 1. Download

Download the package and extract it:
[mygit-voice.zip](https://alizn7.github.io/mygit-vcs-spec/tools/mygit-voice.zip)

The package contains these files:

| File | Purpose |
|---|---|
| `mygit-voice.py` | The tool itself |
| `run-demo.bat` | Quick test on Windows |
| `run-demo.command` | Quick test on macOS |
| `run-demo.sh` | Quick test on Linux |
| `example-request.txt` | Sample file of staged changes |
| `README.md` | Full guide |

### 2. Requirements

- Python 3.8 or later. No packages need to be installed.
- Chrome or Edge, and a microphone. Headphones are recommended.
- A Gemini API key from [aistudio.google.com](https://aistudio.google.com) (the Get API key section).

Put the key in the `GEMINI_API_KEY` environment variable.
If it is not set, the tool asks for the key on its own page.

```
# Windows (PowerShell) — then open a new terminal
setx GEMINI_API_KEY "your-key"
# Linux / macOS — add this line to ~/.bashrc or ~/.zshrc
export GEMINI_API_KEY="your-key"
```

### 3. Try the tool

Try the tool once before writing any code.

- Windows: double-click `run-demo.bat`.
- macOS: double-click `run-demo.command`.
- Linux: run `./run-demo.sh`.

The tool opens in the browser with a few sample changes.
Click «شروع گفتگو» (Start conversation) and talk.
The suggested message appears on the page, and you can edit it.
Click «ثبت کامیت» (Commit) or say «تأیید» ("confirm" in Persian) to submit the message. It is then printed in the terminal.

### 4. Connect it to your program

Your program does these three things:

1. It writes the staged changes to `.mygit/VOICE_REQUEST.txt`. This is the same text that is built for `git commit --auto`. See `example-request.txt` for the format.
2. It runs the tool. Read the tool's path from the `MYGIT_VOICE` environment variable.
   ```
   python mygit-voice.py .mygit/VOICE_REQUEST.txt
   ```
   On Linux and macOS, use `python3` instead of `python`.
3. It waits for the tool to finish and checks the exit code:

| Exit code | Meaning | What your program does |
|---|---|---|
| `0` | The user confirmed the message | All of stdout is the message. Commit it the same way as `git commit -m`. |
| `1` | The user cancelled or closed the page | No commit is made. |
| `2` | Error | The error text is in stderr. Show it to the user. |

At the end, delete `VOICE_REQUEST.txt`.
Section 8-2 of the specification shows how to run an external program in Java, Python, C#, C++ and Node.

### 5. Test your program without a microphone

When `MYGIT_VOICE_DRY_RUN` is set, the tool does not open the browser and answers immediately.
This is useful for testing your own code.

```
# Linux / macOS
MYGIT_VOICE_DRY_RUN="feat: add notes" python3 mygit-voice.py .mygit/VOICE_REQUEST.txt   # exit 0
MYGIT_VOICE_DRY_RUN=cancel python3 mygit-voice.py .mygit/VOICE_REQUEST.txt              # exit 1
# Windows (PowerShell)
$env:MYGIT_VOICE_DRY_RUN="feat: add notes"
```

### Troubleshooting

- **The browser did not open:** Open the address printed in the terminal yourself.
- **Model not found:** Change the model name on the tool's page. The new name will be announced in the course channel.
- **Usage limit reached or connection lost:** Type the message yourself in the message box (the left panel) and submit it.

---

## About this repository

This repository is the web edition of the project specification.
The source document is a single A4 HTML file. The web version and the PDF are both built from it.

**Site features:**

- A design based on a commit graph. Chapters appear as commits on a branch, and a HEAD marker moves as you scroll.
- An interactive player for the appendix scenario. It runs a complete mygit session step by step and shows the data structures (BST, linked list, …) changing on screen.
- A mobile-friendly layout, a printable A4 version and a PDF file.
- Two languages: the original Persian edition (right-to-left) and a full English translation (left-to-right), with a language switch in the top bar.

**Tech stack:**

- HTML, CSS and JavaScript, with no framework
- Build script in Python (standard library only)
- Automatic deployment to GitHub Pages with GitHub Actions
- Voice tool built with the Gemini Live API (WebSocket) and the Web Audio API

**Build and deploy:**

1. Edit the document text only in `site/spec.html` (Persian) and `site/spec-en.html` (English). Keep the two files in step.
2. Run `python3 site/build.py` to preview the site locally. It builds `index.html`, `en/index.html`, `assets/site-ltr.css` (a mirrored copy of `site.css` for left-to-right text) and `tools/mygit-voice.zip`. GitHub Actions also runs it on every deployment.
3. After changing a document, export a new PDF and replace `site/project-git-spec.pdf` or `site/project-git-spec-en.pdf`.
4. Push to `main`. The site is built and deployed automatically.

```
site/
  spec.html                 source document, Persian (A4)
  spec-en.html              source document, English (A4)
  template.html             web edition template, Persian
  template-en.html          web edition template, English
  build.py                  builds both web editions and the tool zip
  cssflip.py                mirrors the RTL stylesheet for the English edition
  index.html                Persian web edition (built output)
  en/index.html             English web edition (built output)
  assets/                   styles, scripts and the scenario player
  tools/mygit-voice/        source of the voice commit tool
  tools/mygit-voice.zip     tool package (built output)
  project-git-spec.pdf      PDF version, Persian
  project-git-spec-en.pdf   PDF version, English
.github/workflows/          automatic deployment to GitHub Pages
```

---

## Authors

Project design, specification, web edition and voice commit tool:

- **Ali Zandian** — [@alizn7](https://github.com/alizn7)
- **Amirhossein Karimi Zarchi**

Teaching assistants of the Data Structures course, University of Isfahan — Fall 2026

<br>

---

<a name="fa"></a>

<div dir="rtl">

<p align="center">
  <a href="#en">English</a> · <b>فارسی</b>
</p>

<p align="center">
  <img src="site/og-image.png" alt="پروژه گیت — ساختمان داده، دانشگاه اصفهان" width="820">
</p>

# پروژه گیت (mygit)

**طراحی و پیاده‌سازی یک سیستم کنترل نسخه از صفر، با ساختارهای داده‌ی اختصاصی**

پروژه‌ی فاز دوم درس ساختمان داده — دانشکده مهندسی کامپیوتر، دانشگاه اصفهان — پاییز ۱۴۰۵<br>
استاد درس: دکتر فاطمی

🌐 **سایت پروژه:** [alizn7.github.io/mygit-vcs-spec](https://alizn7.github.io/mygit-vcs-spec/)

نسخه‌ی انگلیسی سند، ترجمه‌ی کامل همین سند فارسی است.

| | فارسی | انگلیسی |
|---|---|---|
| 📖 سند کامل (نسخه وب) | [alizn7.github.io/mygit-vcs-spec](https://alizn7.github.io/mygit-vcs-spec/) | [en/](https://alizn7.github.io/mygit-vcs-spec/en/) |
| 📄 دانلود PDF | [project-git-spec.pdf](https://alizn7.github.io/mygit-vcs-spec/project-git-spec.pdf) | [project-git-spec-en.pdf](https://alizn7.github.io/mygit-vcs-spec/project-git-spec-en.pdf) |
| 🖨️ نسخه A4 قابل چاپ | [spec.html](https://alizn7.github.io/mygit-vcs-spec/spec.html) | [spec-en.html](https://alizn7.github.io/mygit-vcs-spec/spec-en.html) |
| 🎙️ ابزار کامیت صوتی | [mygit-voice.zip](https://alizn7.github.io/mygit-vcs-spec/tools/mygit-voice.zip) | |

---

## پروژه درباره‌ی چیست؟

در این پروژه هر دانشجو یک نسخه‌ی ساده‌شده از Git می‌سازد.
اسم برنامه `mygit` است و همه‌ی اطلاعات مخزن را در پوشه‌ی <code dir="ltr">.mygit</code> نگه می‌دارد.
برنامه در خط فرمان و به‌صورت تعاملی اجرا می‌شود. دستورها مثل Git واقعی با پیشوند `git` وارد می‌شوند:

- **راه‌اندازی:** `init`، `register`
- **رهگیری تغییرات:** `add`، `rm`، `ls-files`، `status`، `commit`، `restore`
- **تاریخچه:** `log`، `show`، `search`
- **شاخه‌بندی و ادغام:** `branch`، `checkout`، `merge`، `conflict resolve`، `revert`
- **مخزن ریموت:** `remote`، `clone`، `push`، `pull`، `pull-request`

هدف اصلی، کار با ساختارهای داده در یک سیستم واقعی است.
دانشجو اجازه ندارد از ساختارهای آماده‌ی زبان استفاده کند.
همه‌ی ساختارها را خودش پیاده‌سازی می‌کند و هر کدام جای مشخصی در سیستم دارد:

| ساختار داده | کاربرد در mygit |
|---|---|
| `MyArrayList` | لیست‌های پویا (فایل‌های متعارض، خروجی `status` و `ls-files`، ورودی مرتب‌شده‌ی Hasher) |
| `MyHashMap` | جدول ارجاع شاخه‌ها (`RefTable`) و ثبت کامیت‌های دیده‌شده در الگوریتم LCA |
| `MyLinkedList` (دوطرفه) | زنجیره‌ی کامیت‌های هر شاخه، برای پیمایش در `log` |
| `BranchTree` | رابطه‌ی پدر و فرزندی شاخه‌ها |
| درخت جستجوی دودویی (`BST`) | شاخص سراسری همه‌ی کامیت‌ها با شناسه‌ی SHA-1 |
| `AVLTree` | فهرست فایل‌های هر کامیت و ناحیه‌ی Staging، بر اساس مسیر فایل |
| `MyPriorityQueue` (Max-Heap) | رتبه‌بندی نتایج `search` بر اساس تعداد تکرار کلمه |

## نکته‌های طراحی

- **اسنپ‌شات هوشمند:** فایل‌هایی که تغییر نکرده‌اند دوباره ذخیره نمی‌شوند. کامیت جدید فقط به کامیتی اشاره می‌کند که آخرین کپی فیزیکی فایل در آن است.
- **ادغام با پایین‌ترین جد مشترک (LCA):** تعارض‌ها با مقایسه‌ی سه‌طرفه پیدا می‌شوند. کاربر هر تعارض را با یک دستور مشخص (`git conflict resolve`) حل می‌کند.
- **Squash Merge:** ادغام یک کامیت تک‌والدی می‌سازد. تاریخچه ساده و قابل دنبال کردن می‌ماند.
- **معماری لایه‌ای:** برنامه شش ماژول دارد: View، Service، Storage، Core، DataStructures و Algorithms. هر لایه فقط به لایه‌های مجاز خودش وابسته است.
- **مخزن ریموت محلی:** `push`، `pull`، `clone` و درخواست ادغام (Pull Request) بین پوشه‌ها کار می‌کنند. برای پایه‌ی پروژه شبکه لازم نیست.
- **مدیریت خطا:** هر خطا پیام روشن دارد و برنامه هیچ‌وقت کرش نمی‌کند.

## بخش‌های امتیازی

پیاده‌سازی هر بخش اختیاری است. جزئیات کامل هر بخش در فصل ۸ سند آمده است.

1. بستر سرور و API شبکه (`push`، `pull`، `clone` و درخواست ادغام روی شبکه)
2. ادغام و Pull Request با تاریخچه‌ی کامل (کامیت ادغام دووالدی)
3. ماشین زمان: `reset` و `undo`
4. جستجوی پیشوندی با درخت Trie
5. هشینگ پیشرفته: درخت مرکل یا Rolling Hash
6. موتور تفاضل با الگوریتم LCS (`git diff`)
7. ربات اطلاع‌رسانی تلگرام یا بله
8. دستیار هوشمند: پیام کامیت خودکار، توضیح خطا و کامیت صوتی
9. مدیریت فایل در کنسول و نمایش درخت فایل
10. نمایش درختی شاخه‌ها

---

## 🎙️ ابزار کامیت صوتی (برای دانشجوها)

این ابزار مربوط به امتیازی ۸ است (`git commit --voice`).
با آن کاربر با هوش مصنوعی حرف می‌زند و با هم یک پیام کامیت انتخاب می‌کنند.
صدا، صفحه‌ی گرافیکی و اتصال به مدل را خود ابزار انجام می‌دهد.
شما فقط ابزار را از برنامه‌تان اجرا می‌کنید و خروجی آن را می‌خوانید.
تغییر کد ابزار لازم نیست و جزو نمره نیست.

دو قابلیت دیگر امتیازی ۸ (`git commit --auto` و `git explain`) با Groq کار می‌کنند. توضیح آن‌ها در بخش ۸-۲ سند آمده است.

### ۱. دانلود

فایل را دانلود و از حالت فشرده خارج کنید:
[mygit-voice.zip](https://alizn7.github.io/mygit-vcs-spec/tools/mygit-voice.zip)

داخل بسته این فایل‌ها هست:

| فایل | کار |
|---|---|
| `mygit-voice.py` | خود ابزار |
| `run-demo.bat` | تست سریع در ویندوز |
| `run-demo.command` | تست سریع در مک |
| `run-demo.sh` | تست سریع در لینوکس |
| `example-request.txt` | نمونه‌ی فایل تغییرات staged |
| `README.md` | راهنمای کامل |

### ۲. پیش‌نیاز

- Python 3.8 یا بالاتر. نصب کتابخانه لازم نیست.
- مرورگر Chrome یا Edge و میکروفون. هدفون توصیه می‌شود.
- کلید Gemini از [aistudio.google.com](https://aistudio.google.com) (بخش Get API key).

کلید را در متغیر محیطی `GEMINI_API_KEY` بگذارید.
اگر نگذارید، ابزار کلید را در صفحه‌ی خودش می‌پرسد.

<div dir="ltr">

```
# Windows (PowerShell) — then open a new terminal
setx GEMINI_API_KEY "your-key"
# Linux / macOS — add this line to ~/.bashrc or ~/.zshrc
export GEMINI_API_KEY="your-key"
```

</div>

### ۳. تست ابزار

قبل از نوشتن کد، ابزار را یک بار امتحان کنید.

- ویندوز: روی `run-demo.bat` دابل‌کلیک کنید.
- مک: روی `run-demo.command` دابل‌کلیک کنید.
- لینوکس: <code dir="ltr">./run-demo.sh</code> را اجرا کنید.

ابزار با چند تغییر نمونه در مرورگر باز می‌شود.
روی «شروع گفتگو» بزنید و صحبت کنید.
پیام پیشنهادی روی صفحه می‌آید و قابل ویرایش است.
با دکمه‌ی «ثبت کامیت» یا با گفتن «تأیید» پیام ثبت می‌شود و در ترمینال چاپ می‌شود.

### ۴. اتصال به برنامه‌ی شما

برنامه‌ی شما این سه کار را انجام می‌دهد:

1. متن تغییرات staged را در <code dir="ltr">.mygit/VOICE_REQUEST.txt</code> می‌نویسد. این همان متنی است که برای `git commit --auto` ساخته می‌شود. قالب آن در `example-request.txt` آمده است.
2. ابزار را با دستور زیر اجرا می‌کند. مسیر ابزار را از متغیر محیطی `MYGIT_VOICE` بخوانید.
3. منتظر پایان اجرا می‌ماند و کد خروج را بررسی می‌کند.

<div dir="ltr">

```
python mygit-voice.py .mygit/VOICE_REQUEST.txt
```

</div>

در لینوکس و مک به جای `python` از `python3` استفاده کنید.

| کد خروج | معنی | کار برنامه |
|---|---|---|
| `0` | کاربر پیام را تأیید کرد | کل stdout همان پیام است. کامیت را مثل `git commit -m` ثبت کنید. |
| `1` | کاربر لغو کرد یا صفحه را بست | کامیتی ثبت نمی‌شود. |
| `2` | خطا | متن خطا در stderr است. آن را به کاربر نشان دهید. |

در پایان، فایل `VOICE_REQUEST.txt` را حذف کنید.
نحوه‌ی اجرای برنامه‌ی خارجی در Java، Python، C#، C++ و Node در بخش ۸-۲ سند آمده است.

### ۵. تست برنامه بدون میکروفون

با متغیر `MYGIT_VOICE_DRY_RUN` ابزار مرورگر را باز نمی‌کند و فوراً جواب می‌دهد.
این برای تست کد خودتان مفید است.

<div dir="ltr">

```
# Linux / macOS
MYGIT_VOICE_DRY_RUN="feat: add notes" python3 mygit-voice.py .mygit/VOICE_REQUEST.txt   # exit 0
MYGIT_VOICE_DRY_RUN=cancel python3 mygit-voice.py .mygit/VOICE_REQUEST.txt              # exit 1
# Windows (PowerShell)
$env:MYGIT_VOICE_DRY_RUN="feat: add notes"
```

</div>

### اگر مشکلی پیش آمد

- **مرورگر باز نشد:** نشانی چاپ‌شده در ترمینال را دستی باز کنید.
- **مدل پیدا نشد:** نام مدل را در خود صفحه عوض کنید. نام جدید در کانال درس اعلام می‌شود.
- **سقف استفاده پر شد یا اتصال قطع شد:** پیام را در کادر پیام (ستون سمت چپ) دستی بنویسید و ثبت کنید.

---

## درباره‌ی این ریپازیتوری

این ریپازیتوری نسخه‌ی وب سند پروژه است.
سند اصلی یک فایل HTML در قطع A4 است. نسخه‌ی وب و PDF هر دو از روی همان ساخته می‌شوند.

**ویژگی‌های سایت:**

- طراحی بر اساس گراف کامیت. فصل‌ها مثل کامیت‌های یک شاخه نمایش داده می‌شوند و نشانگر HEAD با اسکرول جابه‌جا می‌شود.
- پخش‌کننده‌ی تعاملی سناریوی پیوست. هر قدم از یک جلسه‌ی کامل کار با mygit اجرا می‌شود و تغییر ساختارهای داده (BST، لیست پیوندی، ...) روی صفحه دیده می‌شود.
- نمایش مناسب در موبایل، نسخه‌ی A4 قابل چاپ و فایل PDF.
- دو زبان: نسخه‌ی اصلی فارسی (راست‌به‌چپ) و ترجمه‌ی کامل انگلیسی (چپ‌به‌راست)، با دکمه‌ی تغییر زبان در نوار بالا.

**فناوری‌ها:**

- HTML، CSS و JavaScript بدون فریم‌ورک
- اسکریپت ساخت با پایتون (فقط کتابخانه‌ی استاندارد)
- انتشار خودکار روی GitHub Pages با GitHub Actions
- ابزار صوتی با Gemini Live API (WebSocket) و Web Audio API

**ساخت و انتشار:**

1. متن سند را فقط در `site/spec.html` (فارسی) و `site/spec-en.html` (انگلیسی) ویرایش کنید. این دو فایل را با هم هماهنگ نگه دارید.
2. برای پیش‌نمایش محلی، `python3 site/build.py` را اجرا کنید. این دستور `index.html`، `en/index.html`، `assets/site-ltr.css` (نسخه‌ی آینه‌شده‌ی `site.css` برای متن چپ‌به‌راست) و `tools/mygit-voice.zip` را می‌سازد. GitHub Actions هم در هر انتشار همین دستور را اجرا می‌کند.
3. بعد از تغییر هر سند، PDF جدید بگیرید و جای `site/project-git-spec.pdf` یا `site/project-git-spec-en.pdf` بگذارید.
4. با push روی `main`، سایت خودکار ساخته و منتشر می‌شود.

<div dir="ltr">

```
site/
  spec.html                 source document, Persian (A4)
  spec-en.html              source document, English (A4)
  template.html             web edition template, Persian
  template-en.html          web edition template, English
  build.py                  builds both web editions and the tool zip
  cssflip.py                mirrors the RTL stylesheet for the English edition
  index.html                Persian web edition (built output)
  en/index.html             English web edition (built output)
  assets/                   styles, scripts and the scenario player
  tools/mygit-voice/        source of the voice commit tool
  tools/mygit-voice.zip     tool package (built output)
  project-git-spec.pdf      PDF version, Persian
  project-git-spec-en.pdf   PDF version, English
.github/workflows/          automatic deployment to GitHub Pages
```

</div>

---

## طراحان

طراحی پروژه، نگارش سند، نسخه‌ی وب و ابزار کامیت صوتی:
- **علی زندیان** (Ali Zandian) — [@alizn7](https://github.com/alizn7)
- **امیرحسین کریمی زارچی** (Amirhossein Karimi Zarchi) — [@ahk1384](https://github.com/ahk1384)


دستیاران آموزشی درس ساختمان داده، دانشگاه اصفهان — پاییز ۱۴۰۵

</div>
