(() => {
  'use strict';

  const appendix = document.getElementById('appendix');
  const rawTerm = appendix && appendix.querySelector('.appendix-term');
  if (!appendix || !rawTerm) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const AUTHOR = 'Ali Zandian <ali@example.com>';
  const HASH = { first: '6cc3bfa', feature: 'cefca69', main: '396ba2e' };
  const EN = document.documentElement.lang === 'en';
  const T = (fa, en) => (EN ? en : fa);
  const faNum = (n) => (EN ? String(n) : String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ------------------------------------------------------------------ */
  /* Scenario (mirrors the appendix session of the spec)                  */
  /* ------------------------------------------------------------------ */

  const branch = (s, name) => s.branches.find((b) => b.name === name);
  const setRef = (s, name, val) => {
    const r = s.refs.find((x) => x[0] === name);
    if (r) r[1] = val; else s.refs.push([name, val]);
  };
  const commit = (s, id, parent, br) => {
    s.commits.push({ id, parent });
    s.bst.push(id);
    branch(s, br).list.push(id);
    const b = branch(s, br);
    setRef(s, br, b.parent ? `${id} · parent: ${b.parent} @${b.fork}` : id);
    s.staging = [];
    s.wa.forEach((f) => { f.badge = 'clean'; });
  };

  const steps = [
    {
      title: T('پوشه‌ی خالی پروژه', 'Empty project folder'),
      body: T('هنوز مخزنی وجود ندارد. با «پخش» کل جلسه‌ی پیوست را ببینید یا قدم‌به‌قدم جلو بروید؛ در هر قدم، بخش‌هایی از ساختارها که تغییر کرده‌اند رنگی می‌شوند.', 'There is no repository yet. Press “Play” to watch the whole appendix session, or step through it one step at a time; at each step, the parts of the structures that changed are highlighted.'),
      apply: () => { },
    },
    {
      cmd: 'git init',
      out: [['out', 'Initialized empty repository in /home/user/project/.mygit']],
      title: T('راه‌اندازی مخزن', 'Setting up the repository'),
      body: T('پوشه‌ی <code>.mygit</code> با زیرپوشه‌های <code>staging</code>، <code>commits</code> و <code>refs/heads</code> ساخته و <code>HEAD</code> روی <code>main</code> تنظیم می‌شود. <code>BranchTree</code> با گره <code>main</code> (لیست خالی) و <code>RefTable</code> مقداردهی می‌شوند؛ هیچ کامیتی ساخته نمی‌شود.', 'The <code>.mygit</code> folder is created with the <code>staging</code>, <code>commits</code> and <code>refs/heads</code> subfolders, and <code>HEAD</code> is set to <code>main</code>. <code>BranchTree</code> (with a <code>main</code> node and an empty list) and <code>RefTable</code> are initialized; no commit is created.'),
      apply: (s) => {
        s.repo = true;
        s.head = 'ref: main';
        s.active = 'main';
        s.branches = [{ name: 'main', parent: null, fork: null, list: [] }];
      },
    },
    {
      cmd: 'git register "Ali Zandian" ali@example.com',
      out: [['out', 'Author set to Ali Zandian <ali@example.com>']],
      title: T('ثبت مشخصات کاربر', 'Registering the user'),
      body: T('نام و ایمیل در فایل <code>config</code> ذخیره می‌شود تا در هر کامیت به‌عنوان <code>author</code> ثبت شود.', 'The name and email are saved in the <code>config</code> file, to be recorded as the <code>author</code> of every commit.'),
      apply: (s) => { s.config = AUTHOR; },
    },
    {
      comment: '# [User creates notes.txt with content: "first line"]',
      title: T('ساخت فایل در سیستم‌عامل', 'Creating a file in the OS'),
      body: T('کاربر فایل را با ویرایشگر سیستم‌عامل در Working Area می‌سازد؛ برنامه هنوز چیزی ثبت نکرده است.', 'The user creates the file in the Working Area with an OS editor; the program has not recorded anything yet.'),
      apply: (s) => { s.wa = [{ path: 'notes.txt', lines: ['first line'], badge: 'untracked' }]; },
    },
    {
      cmd: 'git status',
      out: [['out', 'On branch main'], ['out', 'Untracked:'], ['out', '    notes.txt']],
      title: T('مقایسه‌ی سه‌جانبه', 'Three-way comparison'),
      body: T('<code>status</code> فایل‌های Working Area را با <code>AVLTree</code> ناحیه‌ی staging و آخرین کامیت مقایسه می‌کند. <code>notes.txt</code> در هیچ‌کدام نیست، پس در دسته‌ی Untracked قرار می‌گیرد.', '<code>status</code> compares the Working Area files with the staging area’s <code>AVLTree</code> and the latest commit. <code>notes.txt</code> is in neither, so it is listed as Untracked.'),
      algo: [T('notes.txt : آخرین کامیت ✗ · staging ✗ ⇒ Untracked', 'notes.txt : latest commit ✗ · staging ✗ ⇒ Untracked')],
      focus: ['wa'],
      apply: () => { },
    },
    {
      cmd: 'git add .',
      title: T('افزودن به ناحیه‌ی انتظار', 'Adding to the staging area'),
      body: T('هش محتوای فایل محاسبه و با آخرین کامیت مقایسه می‌شود. کامیتی وجود ندارد، پس فایل در <code>staging/</code> کپی و با نوع <code>ADDED</code> در <code>AVLTree</code> ناحیه‌ی انتظار ثبت می‌شود.', 'The file’s content hash is computed and compared with the latest commit. There is no commit yet, so the file is copied into <code>staging/</code> and recorded as <code>ADDED</code> in the staging area’s <code>AVLTree</code>.'),
      algo: [`SHA-1("blob 10\\0first line") = ${HASH.first}… ⇒ ADDED`],
      apply: (s) => {
        s.staging = [{ path: 'notes.txt', type: 'ADDED', hash: HASH.first }];
        s.wa[0].badge = 'staged';
      },
    },
    {
      cmd: 'git commit -m "add notes"',
      out: [['out', '[main {h}3f2a9c1{/h}] add notes']],
      title: T('اولین کامیت', 'First commit'),
      body: T('پوشه‌ی <code>commits/3f2a9c1/</code> با کپی فیزیکی <code>notes.txt</code> ساخته می‌شود. کامیت در <code>BST</code> سراسری درج و ارجاعش به انتهای لیست دوطرفه‌ی <code>main</code> اضافه می‌شود؛ <code>RefTable</code> و فایل شاخه به‌روز و staging خالی می‌شود.', 'The folder <code>commits/3f2a9c1/</code> is created with a physical copy of <code>notes.txt</code>. The commit is inserted into the global <code>BST</code> and a reference to it is appended to the end of <code>main</code>’s doubly linked list; <code>RefTable</code> and the branch file are updated, and staging is emptied.'),
      apply: (s) => commit(s, '3f2a9c1', null, 'main'),
    },
    {
      cmd: 'git branch feature',
      title: T('ساخت شاخه', 'Creating a branch'),
      body: T('در <code>BranchTree</code> گره <code>feature</code> به‌عنوان فرزند شاخه‌ی فعال با <code>forkCommitId = 3f2a9c1</code> و یک لیست دوطرفه‌ی خالی ساخته می‌شود. فایل <code>HEAD</code> تغییر نمی‌کند.', 'In <code>BranchTree</code>, a <code>feature</code> node is created as a child of the active branch, with <code>forkCommitId = 3f2a9c1</code> and an empty doubly linked list. The <code>HEAD</code> file does not change.'),
      apply: (s) => {
        s.branches.push({ name: 'feature', parent: 'main', fork: '3f2a9c1', list: [] });
        setRef(s, 'feature', '3f2a9c1 · parent: main @3f2a9c1');
      },
    },
    {
      cmd: 'git checkout feature',
      out: [['out', "Switched to branch 'feature'"]],
      title: T('جابه‌جایی به feature', 'Switching to feature'),
      body: T('Working Area و staging تمیزند، پس جابه‌جایی مجاز است. فایل‌های آخرین کامیت شاخه‌ی مقصد بارگذاری و <code>HEAD</code> به <code>ref: feature</code> تغییر می‌کند.', 'The Working Area and staging are clean, so switching is allowed. The files of the target branch’s latest commit are loaded and <code>HEAD</code> changes to <code>ref: feature</code>.'),
      apply: (s) => { s.head = 'ref: feature'; s.active = 'feature'; },
    },
    {
      comment: '# [User edits notes.txt to: "changed in feature"]',
      title: T('ویرایش روی feature', 'Editing on feature'),
      body: T('هش فایل دیگر با نسخه‌ی آخرین کامیت برابر نیست؛ <code>status</code> حالا آن را Modified نشان می‌دهد.', 'The file’s hash no longer matches the latest commit’s version; <code>status</code> now shows it as Modified.'),
      apply: (s) => { s.wa[0].lines = ['changed in feature']; s.wa[0].badge = 'modified'; },
    },
    {
      cmd: 'git add notes.txt',
      title: T('stage تغییر', 'Staging the change'),
      body: T('نسخه‌ی جدید در <code>staging/</code> کپی و با نوع <code>MODIFIED</code> ثبت می‌شود.', 'The new version is copied into <code>staging/</code> and recorded as <code>MODIFIED</code>.'),
      algo: [T(`hash = ${HASH.feature} ≠ ${HASH.first} (آخرین کامیت) ⇒ MODIFIED`, `hash = ${HASH.feature} ≠ ${HASH.first} (latest commit) ⇒ MODIFIED`)],
      apply: (s) => {
        s.staging = [{ path: 'notes.txt', type: 'MODIFIED', hash: HASH.feature }];
        s.wa[0].badge = 'staged';
      },
    },
    {
      cmd: 'git commit -m "edit notes in feature"',
      out: [['out', '[feature {h}a81d0e4{/h}] edit notes in feature']],
      title: T('کامیت روی feature', 'Committing on feature'),
      body: T('کامیت <code>a81d0e4</code> با <code>parent = 3f2a9c1</code> ساخته، در <code>BST</code> درج و به لیست دوطرفه‌ی <code>feature</code> اضافه می‌شود.', 'Commit <code>a81d0e4</code> is created with <code>parent = 3f2a9c1</code>, inserted into the <code>BST</code> and appended to <code>feature</code>’s doubly linked list.'),
      apply: (s) => commit(s, 'a81d0e4', '3f2a9c1', 'feature'),
    },
    {
      cmd: 'git checkout main',
      out: [['out', "Switched to branch 'main'"]],
      title: T('بازگشت به main', 'Back to main'),
      body: T('فایل‌های ردیابی‌شده‌ی کامیت فعلی حذف و فایل‌های آخرین کامیت <code>main</code> بارگذاری می‌شوند؛ <code>notes.txt</code> به «first line» برمی‌گردد.', 'The tracked files of the current commit are removed and the files of <code>main</code>’s latest commit are loaded; <code>notes.txt</code> goes back to “first line”.'),
      apply: (s) => {
        s.head = 'ref: main';
        s.active = 'main';
        s.wa[0].lines = ['first line'];
      },
    },
    {
      comment: '# [User edits notes.txt to: "changed in main"]',
      title: T('ویرایش روی main', 'Editing on main'),
      body: T('همان خط این بار روی <code>main</code> به شکل دیگری تغییر می‌کند.', 'This time, the same line is changed differently on <code>main</code>.'),
      apply: (s) => { s.wa[0].lines = ['changed in main']; s.wa[0].badge = 'modified'; },
    },
    {
      cmd: 'git add notes.txt',
      title: T('stage تغییر', 'Staging the change'),
      body: T('نسخه‌ی جدید با نوع <code>MODIFIED</code> در ناحیه‌ی انتظار ثبت می‌شود.', 'The new version is recorded as <code>MODIFIED</code> in the staging area.'),
      algo: [T(`hash = ${HASH.main} ≠ ${HASH.first} (آخرین کامیت) ⇒ MODIFIED`, `hash = ${HASH.main} ≠ ${HASH.first} (latest commit) ⇒ MODIFIED`)],
      apply: (s) => {
        s.staging = [{ path: 'notes.txt', type: 'MODIFIED', hash: HASH.main }];
        s.wa[0].badge = 'staged';
      },
    },
    {
      cmd: 'git commit -m "edit notes in main"',
      out: [['out', '[main {h}5c7b2f9{/h}] edit notes in main']],
      title: T('واگرایی دو شاخه', 'The two branches diverge'),
      body: T('کامیت <code>5c7b2f9</code> با <code>parent = 3f2a9c1</code> به انتهای لیست <code>main</code> اضافه می‌شود. حالا <code>main</code> و <code>feature</code> هر دو از <code>3f2a9c1</code> جلو رفته‌اند.', 'Commit <code>5c7b2f9</code> with <code>parent = 3f2a9c1</code> is appended to the end of <code>main</code>’s list. Now <code>main</code> and <code>feature</code> have both moved ahead of <code>3f2a9c1</code>.'),
      apply: (s) => commit(s, '5c7b2f9', '3f2a9c1', 'main'),
    },
    {
      cmd: 'git merge feature',
      out: [
        ['err', 'CONFLICT: notes.txt'],
        ['out', 'Merge stopped; resolve conflicts with "git conflict resolve"'],
        ['comment', '# [Contents of notes.txt in Working Area:]'],
        ['cmd', '<<<<<<< ours'],
        ['plain', 'changed in main'],
        ['out', '======='],
        ['plain', 'changed in feature'],
        ['hash', '>>>>>>> theirs'],
      ],
      title: T('ادغام و تعارض', 'Merge and conflict'),
      body: T('اول کامیت پایه با الگوریتم LCA پیدا می‌شود. بعد در مقایسه‌ی سه‌طرفه، <code>notes.txt</code> هم در مبدأ و هم در مقصد نسبت به پایه تغییر کرده و دو نتیجه یکسان نیست، پس تعارض اعلام می‌شود. وضعیت در <code>MERGE_STATE</code> ذخیره و محتوای هر دو نسخه در فایل نوشته می‌شود.', 'First, the base commit is found with the LCA algorithm. Then, in the three-way comparison, <code>notes.txt</code> has changed relative to the base in both the source and the target, and the two results differ, so a conflict is reported. The state is saved in <code>MERGE_STATE</code> and the content of both versions is written into the file.'),
      algo: [
        T('MyHashMap ← اجداد main : { 5c7b2f9, 3f2a9c1 }', 'MyHashMap ← ancestors of main : { 5c7b2f9, 3f2a9c1 }'),
        'walk(feature) : a81d0e4 ✗ → 3f2a9c1 ✓ ⇒ Base = 3f2a9c1',
        `notes.txt : base ${HASH.first} · source ${HASH.feature} · target ${HASH.main} ⇒ CONFLICT`,
      ],
      apply: (s) => {
        s.merge = { source: 'feature', base: '3f2a9c1', tip: 'a81d0e4', files: 'notes.txt' };
        s.wa[0].lines = ['<<<<<<< ours', 'changed in main', '=======', 'changed in feature', '>>>>>>> theirs'];
        s.wa[0].badge = 'conflict';
      },
    },
    {
      cmd: 'git conflict resolve notes.txt --use theirs',
      out: [['out', 'Resolved notes.txt'], ['out', "[main {h}9e14b07{/h}] Merge branch 'feature' into 'main'"]],
      title: T('رفع تعارض و کامیت ادغام', 'Resolving the conflict and the merge commit'),
      body: T('نسخه‌ی <code>theirs</code> جایگزین و خودکار stage می‌شود. چون آخرین فایل متعارض بود، کامیت ادغام تک‌والدی <code>9e14b07</code> با <code>parent = 5c7b2f9</code> و کپی فیزیکی فایل ثبت و <code>MERGE_STATE</code> حذف می‌شود.', 'The <code>theirs</code> version replaces the file and is staged automatically. Since this was the last conflicted file, the single-parent merge commit <code>9e14b07</code> is recorded with <code>parent = 5c7b2f9</code> and a physical copy of the file, and <code>MERGE_STATE</code> is deleted.'),
      algo: [T(`notes.txt ← theirs (${HASH.feature}) · stage خودکار · تعارض دیگری نمانده ⇒ commit`, `notes.txt ← theirs (${HASH.feature}) · auto stage · no conflicts left ⇒ commit`)],
      apply: (s) => {
        s.wa[0].lines = ['changed in feature'];
        s.merge = null;
        commit(s, '9e14b07', '5c7b2f9', 'main');
      },
    },
    {
      cmd: 'git log',
      out: [
        ['out', 'commit {h}9e14b07{/h}  Ali Zandian <ali@example.com>  2026-10-22 18:40'],
        ['out', "    Merge branch 'feature' into 'main'"],
        ['out', 'commit {h}5c7b2f9{/h}  Ali Zandian <ali@example.com>  2026-10-22 18:38'],
        ['out', '    edit notes in main'],
        ['out', 'commit {h}3f2a9c1{/h}  Ali Zandian <ali@example.com>  2026-10-22 18:35'],
        ['out', '    add notes'],
      ],
      title: T('پیمایش تاریخچه', 'Traversing the history'),
      body: T('لیست دوطرفه‌ی <code>main</code> از انتها به ابتدا پیمایش می‌شود. <code>main</code> ریشه‌ی <code>BranchTree</code> است، پس پرشی به شاخه‌ی والد لازم نیست. <code>a81d0e4</code> در خروجی نیست، چون ادغام پایه تک‌والدی است (فرض ۶).', '<code>main</code>’s doubly linked list is traversed from the end to the beginning. <code>main</code> is the root of <code>BranchTree</code>, so no jump to a parent branch is needed. <code>a81d0e4</code> is not in the output, because the basic merge has a single parent (assumption 6).'),
      algo: ['main (Tail → Head) : 9e14b07 → 5c7b2f9 → 3f2a9c1'],
      walk: ['9e14b07', '5c7b2f9', '3f2a9c1'],
      apply: () => { },
    },
  ];

  const empty = {
    repo: false, wa: [], head: null, config: null, merge: null, staging: [],
    refs: [], commits: [], branches: [], bst: [], active: null,
  };
  const states = [];
  steps.forEach((st, i) => {
    const s = clone(i ? states[i - 1] : empty);
    st.apply(s);
    states.push(s);
  });

  /* ------------------------------------------------------------------ */
  /* Markup                                                               */
  /* ------------------------------------------------------------------ */

  const root = document.createElement('section');
  root.className = 'player';
  root.id = 'scenario-player';
  root.setAttribute('aria-label', T('سناریوی تعاملی', 'Interactive scenario'));
  root.tabIndex = -1;
  root.innerHTML = `
    <div class="pl-head">
      <div class="pl-title">
        <span class="pl-live"></span>
        <strong>${T('سناریوی تعاملی', 'Interactive scenario')}</strong>
        <span class="pl-sub">mygit-cli — simulated session</span>
      </div>
      <div class="pl-controls" role="group" aria-label="${T('کنترل پخش', 'Playback controls')}">
        <button type="button" class="pl-btn" data-act="restart" title="${T('از اول', 'Restart')}" aria-label="${T('از اول', 'Restart')}">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"/></svg>
        </button>
        <button type="button" class="pl-btn" data-act="prev" title="${T('قدم قبلی', 'Previous step')}" aria-label="${T('قدم قبلی', 'Previous step')}">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>
        </button>
        <button type="button" class="pl-btn pl-play" data-act="play">
          <svg class="i-play" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>
          <svg class="i-pause" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>
          <span class="pl-play-label">${T('پخش', 'Play')}</span>
        </button>
        <button type="button" class="pl-btn" data-act="next" title="${T('قدم بعدی', 'Next step')}" aria-label="${T('قدم بعدی', 'Next step')}">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>
        </button>
        <button type="button" class="pl-btn pl-speed" data-act="speed" title="${T('سرعت پخش', 'Playback speed')}">1×</button>
      </div>
    </div>
    <div class="pl-track" role="tablist" aria-label="${T('قدم‌ها', 'Steps')}"></div>
    <div class="pl-caption" aria-live="polite">
      <div class="pl-cap-top"><span class="pl-stepno"></span><strong class="pl-cap-title"></strong></div>
      <p class="pl-cap-body"></p>
      <div class="pl-algo"></div>
    </div>
    <div class="pl-grid">
      <div class="pl-term">
        <div class="pl-term-head"><span class="term-dot td-r"></span><span class="term-dot td-y"></span><span class="term-dot td-g"></span><span class="pl-term-title">mygit-cli — interactive session</span></div>
        <div class="pl-term-body"></div>
      </div>
      <div class="pl-card" data-card="wa"><div class="pl-card-h"><span>Working Area</span><small>~/project</small></div><div class="pl-card-b"></div></div>
      <div class="pl-card" data-card="repo"><div class="pl-card-h"><span>.mygit/</span><small>on disk</small></div><div class="pl-card-b"></div></div>
      <div class="pl-card" data-card="refs"><div class="pl-card-h"><span>HEAD · RefTable · Staging</span><small>MyHashMap · AVLTree</small></div><div class="pl-card-b"></div></div>
      <div class="pl-card" data-card="branch"><div class="pl-card-h"><span>BranchTree</span><small>MyLinkedList (doubly)</small></div><div class="pl-card-b"></div></div>
      <div class="pl-card" data-card="bst"><div class="pl-card-h"><span>BST</span><small>commit_id index</small></div><div class="pl-card-b"></div></div>
    </div>
    <p class="pl-note">${T('این شبیه‌سازی فقط برای فهم بهتر سناریوی پیوست ساخته شده و مرجع، متن سند است. شناسه‌های کامیت مثل خود سند کوتاه شده‌اند و هش فایل‌ها، SHA-1 واقعی محتوا با سرآیند <code>blob</code> است. کلیدهای ← و → هم قدم‌ها را جابه‌جا می‌کنند.', 'This simulation is only meant to help you understand the appendix scenario; the specification text is the reference. Commit IDs are shortened as in the specification, and file hashes are the real SHA-1 of the content with the <code>blob</code> header. The ← and → keys also move between steps.')}</p>`;

  appendix.insertBefore(root, rawTerm);

  const details = document.createElement('details');
  details.className = 'raw-session';
  details.innerHTML = T('<summary>متن کامل جلسه (نسخه‌ی ثابت سند)</summary>', '<summary>Full session text (static version from the specification)</summary>');
  rawTerm.parentNode.insertBefore(details, rawTerm);
  details.appendChild(rawTerm);

  const q = (s) => root.querySelector(s);
  const track = q('.pl-track');
  const termBody = q('.pl-term-body');
  const cards = {};
  root.querySelectorAll('.pl-card').forEach((c) => { cards[c.dataset.card] = c; });

  track.innerHTML = steps.map((st, i) => {
    const label = st.cmd || (st.comment ? T('ویرایش فایل', 'File edit') : T('شروع', 'Start'));
    return `<button type="button" class="pl-dot${st.comment ? ' is-edit' : ''}" role="tab" data-i="${i}" aria-label="${T('قدم', 'Step')} ${faNum(i)}: ${esc(label)}"><span class="pl-dot-tip">${esc(label)}</span></button>`;
  }).join('');

  /* ------------------------------------------------------------------ */
  /* Renderers                                                            */
  /* ------------------------------------------------------------------ */

  const colorCmd = (cmd) => esc(cmd)
    .replace(/^(git(?: [a-z-]+)?(?: resolve)?)/, '<span class="tc-cmd">$1</span>')
    .replace(/(&quot;[^&]*&quot;)/g, '<span class="tc-str">$1</span>');

  const lineHtml = ([cls, text]) => {
    const t = esc(text).replace(/\{h\}(.*?)\{\/h\}/g, '<span class="tc-hash">$1</span>');
    if (cls === 'plain') return `<div class="pl-l">${t}</div>`;
    return `<div class="pl-l"><span class="tc-${cls}">${t}</span></div>`;
  };

  function termLinesFor(i) {
    const html = [];
    for (let k = 1; k <= i; k++) {
      const st = steps[k];
      if (st.cmd) html.push(`<div class="pl-l"><span class="tc-prompt">&gt;</span> ${colorCmd(st.cmd)}</div>`);
      if (st.comment) html.push(`<div class="pl-l"><span class="tc-comment">${esc(st.comment)}</span></div>`);
      (st.out || []).forEach((o) => html.push(lineHtml(o)));
    }
    return html;
  }

  const badgeText = {
    untracked: 'Untracked', staged: 'Staged', modified: 'Modified', clean: 'committed', conflict: 'Conflict',
  };

  function renderWA(s, p) {
    if (!s.wa.length) return T('<div class="pl-empty">پوشه خالی است</div>', '<div class="pl-empty">The folder is empty</div>');
    return s.wa.map((f) => {
      const old = p.wa.find((x) => x.path === f.path);
      const cls = !old ? 'pl-add' : (old.lines.join('\n') !== f.lines.join('\n') ? 'pl-mod' : '');
      const body = f.lines.map((l) => {
        let c = '';
        if (/^<{7}/.test(l)) c = 'cf-o';
        else if (/^>{7}/.test(l)) c = 'cf-t';
        else if (/^={7}$/.test(l)) c = 'cf-s';
        return `<div class="pl-fl ${c}">${esc(l)}</div>`;
      }).join('');
      return `<div class="pl-file ${cls}">
        <div class="pl-file-h"><span class="pl-fname">📄 ${esc(f.path)}</span><span class="pl-badge b-${f.badge}">${badgeText[f.badge]}</span></div>
        <div class="pl-file-b">${body}</div></div>`;
    }).join('');
  }

  function repoLines(s) {
    if (!s.repo) return [];
    const L = [];
    L.push({ k: 'HEAD', d: 1, n: 'HEAD', v: s.head });
    L.push({ k: 'config', d: 1, n: 'config', v: s.config || '—' });
    if (s.merge) L.push({ k: 'MERGE_STATE', d: 1, n: 'MERGE_STATE', v: `${s.merge.source} · base ${s.merge.base} · ${s.merge.files}`, warn: true });
    L.push({ k: 'staging/', d: 1, n: 'staging/', dir: true });
    s.staging.forEach((e) => L.push({ k: 'st:' + e.path, d: 2, n: e.path, v: `${e.type} · ${e.hash}` }));
    L.push({ k: 'refs/', d: 1, n: 'refs/heads/', dir: true });
    s.refs.forEach(([n, v]) => L.push({ k: 'ref:' + n, d: 2, n, v }));
    L.push({ k: 'commits/', d: 1, n: 'commits/', dir: true });
    s.commits.forEach((c) => L.push({ k: 'c:' + c.id, d: 2, n: c.id + '/', v: 'files/notes.txt', dir: true }));
    return L;
  }

  function renderRepo(s, p) {
    if (!s.repo) return T('<div class="pl-empty">هنوز <code>.mygit</code> وجود ندارد</div>', '<div class="pl-empty"><code>.mygit</code> does not exist yet</div>');
    const cur = repoLines(s);
    const prev = new Map(repoLines(p).map((l) => [l.k, l]));
    const curKeys = new Set(cur.map((l) => l.k));
    const rows = cur.map((l) => {
      const o = prev.get(l.k);
      const cls = !o ? 'pl-add' : (o.v !== l.v ? 'pl-mod' : '');
      return row(l, cls);
    });
    prev.forEach((l, k) => { if (!curKeys.has(k)) rows.push(row(l, 'pl-del')); });
    return `<div class="pl-tree">${rows.join('')}</div>`;

    function row(l, cls) {
      const pre = l.d === 1 ? '├─ ' : '│  └─ ';
      return `<div class="pl-tr ${cls}${l.warn ? ' is-warn' : ''}"><span class="pl-tp">${pre}</span><span class="${l.dir ? 'tc-dir' : 'tc-file'}">${esc(l.n)}</span>${l.v ? `<span class="pl-tv">${esc(l.v)}</span>` : ''}</div>`;
    }
  }

  function renderRefs(s, p) {
    if (!s.repo) return '<div class="pl-empty">—</div>';
    const headCls = p.head !== s.head ? 'pl-mod' : '';
    const pref = new Map(p.refs);
    const refs = s.refs.length
      ? s.refs.map(([n, v]) => {
        const id = v.split(' ')[0];
        const old = pref.get(n);
        const cls = old === undefined ? 'pl-add' : (old.split(' ')[0] !== id ? 'pl-mod' : '');
        return `<div class="pl-kv ${cls}"><span class="pl-k">"${esc(n)}"</span><span class="pl-arrow">→</span><span class="pl-v">${esc(id)}</span></div>`;
      }).join('')
      : T('<div class="pl-empty sm">{ } خالی</div>', '<div class="pl-empty sm">{ } empty</div>');
    const pst = new Map(p.staging.map((e) => [e.path, e]));
    const stg = s.staging.length
      ? s.staging.map((e) => {
        const o = pst.get(e.path);
        const cls = !o ? 'pl-add' : (o.hash !== e.hash ? 'pl-mod' : '');
        return `<div class="pl-avl ${cls}"><span class="pl-avl-node">${esc(e.path)}</span><span class="pl-type t-${e.type.toLowerCase()}">${e.type}</span><span class="pl-v">${e.hash}</span></div>`;
      }).join('')
      : `<div class="pl-empty sm${p.staging.length ? ' pl-del-soft' : ''}">AVLTree ${T('خالی', 'empty')}</div>`;
    return `
      <div class="pl-sec"><div class="pl-sec-t">HEAD</div><div class="pl-head-v ${headCls}">${esc(s.head)}</div></div>
      <div class="pl-sec"><div class="pl-sec-t">RefTable — MyHashMap&lt;String, String&gt;</div>${refs}</div>
      <div class="pl-sec"><div class="pl-sec-t">Staging — AVLTree (by path)</div>${stg}</div>`;
  }

  function renderBranches(s, p, walk) {
    if (!s.branches.length) return T('<div class="pl-empty">BranchTree خالی</div>', '<div class="pl-empty">BranchTree empty</div>');
    return `<div class="pl-bt">${s.branches.map((b) => {
      const old = p.branches.find((x) => x.name === b.name);
      const cls = old ? '' : 'pl-add';
      const nodes = b.list.length
        ? b.list.map((id, k) => {
          const isNew = !old || !old.list.includes(id);
          const w = walk ? walk.indexOf(id) : -1;
          const walkAttr = w >= 0 && b.name === s.active ? ` data-walk="${w}"` : '';
          return `${k ? '<span class="pl-link">⇄</span>' : ''}<span class="pl-node${isNew ? ' pl-pop' : ''}"${walkAttr}>${id}</span>`;
        }).join('')
        : T('<span class="pl-null">∅ لیست خالی</span>', '<span class="pl-null">∅ empty list</span>');
      return `<div class="pl-br ${cls}${b.parent ? ' is-child' : ''}">
        <div class="pl-br-h">
          <span class="pl-br-name">${b.name === s.active ? '<b class="pl-star">*</b>' : ''}${esc(b.name)}</span>
          ${b.parent ? `<span class="pl-fork">parent: ${esc(b.parent)} · fork @${esc(b.fork)}</span>` : '<span class="pl-fork">root</span>'}
          ${b.name === s.active && s.head && s.head.startsWith('ref:') ? '<span class="pl-headtag">HEAD</span>' : ''}
        </div>
        <div class="pl-dll"><span class="pl-end">head</span>${nodes}<span class="pl-end">tail</span></div>
      </div>`;
    }).join('')}</div>`;
  }

  function bstLayout(keys) {
    const nodes = [];
    keys.forEach((k) => {
      if (!nodes.length) { nodes.push({ k, l: null, r: null, d: 0, path: [] }); return; }
      let cur = 0;
      const path = [];
      for (; ;) {
        const n = nodes[cur];
        path.push({ k: n.k, dir: k < n.k ? 'L' : 'R' });
        const side = k < n.k ? 'l' : 'r';
        if (n[side] === null) {
          n[side] = nodes.length;
          nodes.push({ k, l: null, r: null, d: n.d + 1, path });
          break;
        }
        cur = n[side];
      }
    });
    const order = [...keys].sort();
    nodes.forEach((n) => { n.x = order.indexOf(n.k); });
    return nodes;
  }

  function renderBST(s, p) {
    if (!s.bst.length) return T('<div class="pl-empty">BST خالی</div>', '<div class="pl-empty">BST empty</div>');
    const nodes = bstLayout(s.bst);
    const newKey = s.bst.length > p.bst.length ? s.bst[s.bst.length - 1] : null;
    const newNode = nodes.find((n) => n.k === newKey);
    const onPath = new Set(newNode ? newNode.path.map((x) => x.k) : []);
    const cols = Math.max(4, nodes.length);
    const depth = Math.max(...nodes.map((n) => n.d)) + 1;
    const W = 340;
    const H = Math.max(120, depth * 58 + 18);
    const X = (n) => 40 + (n.x * (W - 80)) / Math.max(1, cols - 1);
    const Y = (n) => 24 + n.d * 58;
    let edges = '';
    let circles = '';
    nodes.forEach((n) => {
      ['l', 'r'].forEach((side) => {
        if (n[side] === null) return;
        const c = nodes[n[side]];
        const hot = c.k === newKey ? ' hot' : '';
        edges += `<line class="pl-e${hot}" x1="${X(n)}" y1="${Y(n)}" x2="${X(c)}" y2="${Y(c)}"/>`;
      });
    });
    nodes.forEach((n) => {
      const cls = n.k === newKey ? 'pl-bn new' : onPath.has(n.k) ? 'pl-bn cmp' : 'pl-bn';
      circles += `<g class="${cls}" transform="translate(${X(n)} ${Y(n)})"><rect x="-34" y="-12" width="68" height="24" rx="12"/><text y="4" text-anchor="middle">${n.k}</text></g>`;
    });
    let note = '';
    if (newNode) {
      note = newNode.path.length
        ? `insert ${newKey} : ${newNode.path.map((x) => `${x.k} (${x.dir === 'L' ? 'left' : 'right'})`).join(' · ')}`
        : `insert ${newKey} : root`;
    }
    return `<svg class="pl-bst" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T(`BST با ${nodes.length} کامیت`, `BST with ${nodes.length} commits`)}">${edges}${circles}</svg>${note ? `<div class="pl-bst-note">${note}</div>` : ''}`;
  }

  /* ------------------------------------------------------------------ */
  /* Playback                                                             */
  /* ------------------------------------------------------------------ */

  let idx = 0;
  let playing = false;
  let speed = 1;
  let token = 0;
  const wait = (ms, t) => new Promise((res) => setTimeout(() => res(t === token), ms / speed));

  function setCaption(i) {
    const st = steps[i];
    q('.pl-stepno').textContent = i ? T(`قدم ${faNum(i)} از ${faNum(steps.length - 1)}`, `Step ${i} of ${steps.length - 1}`) : T('شروع', 'Start');
    q('.pl-cap-title').textContent = st.title;
    q('.pl-cap-body').innerHTML = st.body;
    const algo = q('.pl-algo');
    algo.innerHTML = (st.algo || []).map((a) => `<div class="pl-algo-l">${esc(a)}</div>`).join('');
    const cap = q('.pl-caption');
    cap.classList.remove('flash');
    void cap.offsetWidth;
    cap.classList.add('flash');
  }

  function setPanels(i) {
    const s = states[i];
    const p = i ? states[i - 1] : states[0];
    const st = steps[i];
    cards.wa.querySelector('.pl-card-b').innerHTML = renderWA(s, p);
    cards.repo.querySelector('.pl-card-b').innerHTML = renderRepo(s, p);
    cards.refs.querySelector('.pl-card-b').innerHTML = renderRefs(s, p);
    cards.branch.querySelector('.pl-card-b').innerHTML = renderBranches(s, p, st.walk);
    cards.bst.querySelector('.pl-card-b').innerHTML = renderBST(s, p);
    Object.values(cards).forEach((c) => c.classList.remove('focus'));
    (st.focus || []).forEach((k) => cards[k] && cards[k].classList.add('focus'));
    if (st.walk) {
      cards.branch.querySelectorAll('[data-walk]').forEach((n) => {
        n.style.animationDelay = `${(+n.dataset.walk) * 0.45 / speed}s`;
        n.classList.add('walk');
      });
    }
  }

  function setTrack(i) {
    track.querySelectorAll('.pl-dot').forEach((d, k) => {
      d.classList.toggle('done', k < i);
      d.classList.toggle('active', k === i);
      d.setAttribute('aria-selected', k === i ? 'true' : 'false');
    });
    track.style.setProperty('--p', `${(i / (steps.length - 1)) * 100}%`);
    q('[data-act="prev"]').disabled = i === 0;
    q('[data-act="next"]').disabled = i === steps.length - 1;
  }

  function renderTerm(i, withCaret = true) {
    termBody.innerHTML = termLinesFor(i).join('') + (withCaret ? '<div class="pl-l"><span class="tc-prompt">&gt;</span> <span class="pl-caret"></span></div>' : '');
    termBody.scrollTop = termBody.scrollHeight;
  }

  function show(i) {
    token++;
    idx = i;
    setTrack(i);
    setCaption(i);
    renderTerm(i);
    setPanels(i);
  }

  async function animateTo(i) {
    const t = ++token;
    idx = i;
    setTrack(i);
    setCaption(i);
    const st = steps[i];
    renderTerm(i - 1, false);
    if (reduceMotion) { show(i); return; }
    if (st.cmd) {
      const line = document.createElement('div');
      line.className = 'pl-l';
      line.innerHTML = '<span class="tc-prompt">&gt;</span> <span class="pl-typed tc-cmd"></span><span class="pl-caret"></span>';
      termBody.appendChild(line);
      const typed = line.querySelector('.pl-typed');
      for (const ch of st.cmd) {
        typed.textContent += ch;
        termBody.scrollTop = termBody.scrollHeight;
        if (!(await wait(26, t))) return;
      }
      line.innerHTML = `<span class="tc-prompt">&gt;</span> ${colorCmd(st.cmd)}`;
      if (!(await wait(180, t))) return;
    }
    if (st.comment) {
      termBody.insertAdjacentHTML('beforeend', `<div class="pl-l pl-in"><span class="tc-comment">${esc(st.comment)}</span></div>`);
      if (!(await wait(200, t))) return;
    }
    for (const o of st.out || []) {
      termBody.insertAdjacentHTML('beforeend', lineHtml(o).replace('class="pl-l"', 'class="pl-l pl-in"'));
      termBody.scrollTop = termBody.scrollHeight;
      if (!(await wait(110, t))) return;
    }
    termBody.insertAdjacentHTML('beforeend', '<div class="pl-l"><span class="tc-prompt">&gt;</span> <span class="pl-caret"></span></div>');
    termBody.scrollTop = termBody.scrollHeight;
    setPanels(i);
  }

  function setPlaying(on) {
    playing = on;
    root.classList.toggle('is-playing', on);
    q('.pl-play-label').textContent = on ? T('توقف', 'Pause') : (idx === steps.length - 1 ? T('از اول', 'Restart') : T('پخش', 'Play'));
  }

  async function loop() {
    while (playing) {
      if (idx >= steps.length - 1) { setPlaying(false); break; }
      await animateTo(idx + 1);
      const t = token;
      const dwell = 1500 + (steps[idx].algo ? 900 : 0) + (steps[idx].walk ? 1200 : 0);
      if (!(await wait(dwell, t)) || !playing) break;
    }
    if (idx >= steps.length - 1) setPlaying(false);
  }

  function play() {
    if (playing) { setPlaying(false); token++; show(idx); return; }
    if (idx >= steps.length - 1) show(0);
    setPlaying(true);
    loop();
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act], .pl-dot');
    if (!b) return;
    if (b.classList.contains('pl-dot')) {
      setPlaying(false);
      show(+b.dataset.i);
      return;
    }
    const act = b.dataset.act;
    if (act === 'play') play();
    else if (act === 'next' && idx < steps.length - 1) { setPlaying(false); animateTo(idx + 1); }
    else if (act === 'prev' && idx > 0) { setPlaying(false); show(idx - 1); }
    else if (act === 'restart') { setPlaying(false); show(0); }
    else if (act === 'speed') {
      speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1;
      b.textContent = speed === 0.5 ? '½×' : `${speed}×`;
    }
    if (act !== 'play') q('.pl-play-label').textContent = idx === steps.length - 1 ? T('از اول', 'Restart') : T('پخش', 'Play');
  });

  root.addEventListener('keydown', (e) => {
    if (e.target.closest('summary')) return;
    if (e.key === (EN ? 'ArrowRight' : 'ArrowLeft') && idx < steps.length - 1) { e.preventDefault(); setPlaying(false); animateTo(idx + 1); }
    else if (e.key === (EN ? 'ArrowLeft' : 'ArrowRight') && idx > 0) { e.preventDefault(); setPlaying(false); show(idx - 1); }
    else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); play(); }
  });

  show(0);

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((en) => {
      if (en[0].isIntersecting) {
        root.classList.add('in-view');
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(root);
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-checkout="appendix"]');
    if (!a) return;
    setTimeout(() => {
      root.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (!playing && idx === 0) setTimeout(play, reduceMotion ? 0 : 700);
    }, 50);
  });
})();
