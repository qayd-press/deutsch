(function () {
  "use strict";
  var KEY_DONE = "dvn.done.v1", KEY_PLAN = "dvn.plan.v1", KEY_DAY = "dvn.plan.days.v1";

  function read(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function getDone() { var a = read(KEY_DONE, []); return Array.isArray(a) ? a : []; }
  function isDone(id) { return getDone().indexOf(id) > -1; }
  function setDone(id, on) {
    var a = getDone(), i = a.indexOf(id);
    if (on && i < 0) a.push(id);
    if (!on && i > -1) a.splice(i, 1);
    write(KEY_DONE, a);
    document.querySelectorAll("[data-done-count]").forEach(function (el) {
      var lvl = el.getAttribute("data-done-count");
      var total = LESSONS.filter(function (l) { return l.level === lvl; }).length;
      el.textContent = doneCount(lvl) + " / " + total;
    });
    document.querySelectorAll("[data-bar]").forEach(function (el) {
      var lvl = el.getAttribute("data-bar");
      var total = LESSONS.filter(function (l) { return l.level === lvl; }).length;
      el.style.width = (total ? Math.round(doneCount(lvl) / total * 100) : 0) + "%";
    });
  }
  function doneCount(lvl) {
    var ids = LESSONS.filter(function (l) { return l.level === lvl; }).map(function (l) { return l.id; });
    return getDone().filter(function (i) { return ids.indexOf(i) > -1; }).length;
  }


  function initTheme() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", cur);
      try { localStorage.setItem("dvn.theme", cur); } catch (e) {}
    });
  }

  // ---------- nav ----------
  function initNav() {
    var b = document.querySelector(".burger"), n = document.querySelector(".nav");
    if (b && n) b.addEventListener("click", function () {
      n.classList.toggle("open");
      b.setAttribute("aria-expanded", n.classList.contains("open") ? "true" : "false");
    });
  }

  // ---------- exercises ----------
  function norm(s) {
    return (s || "").toLowerCase().trim()
      .replace(/[äÄ]/g, "ae").replace(/[öÖ]/g, "oe").replace(/[üÜ]/g, "ue").replace(/ß/g, "ss")
      .replace(/[.,!?;:"'’]/g, "").replace(/\s+/g, " ");
  }
  function initExercises() {
    document.querySelectorAll(".ex-item").forEach(function (item) {
      var fb = item.querySelector(".feedback");
      var opts = item.querySelectorAll(".opt");
      if (opts.length) {
        opts.forEach(function (btn) {
          btn.addEventListener("click", function () {
            if (item.getAttribute("data-answered") === "1") return;
            item.setAttribute("data-answered", "1");
            var correct = btn.getAttribute("data-correct") === "1";
            btn.classList.add(correct ? "correct" : "wrong");
            if (!correct) {
              opts.forEach(function (o) { if (o.getAttribute("data-correct") === "1") o.classList.add("correct"); });
            }
            opts.forEach(function (o) { o.disabled = true; });
            if (fb) {
              fb.className = "feedback show " + (correct ? "ok" : "bad");
              fb.innerHTML = (correct ? "<b>صح.</b> " : "<b>مش دقيق.</b> ") + (fb.getAttribute("data-why") || "");
            }
            var lvl = item.getAttribute("data-level");
            if (lvl) { var m = item.getAttribute("data-id"); }
          });
        });
      }
      var input = item.querySelector("input[type=text]");
      var check = item.querySelector(".check-fill");
      if (input && check) {
        var run = function () {
          if (item.getAttribute("data-answered") === "1") return;
          var ok = norm(input.value) === norm(input.getAttribute("data-answer"));
          item.setAttribute("data-answered", "1");
          input.disabled = true;
          input.style.borderColor = ok ? "#2f7a4f" : "#b23b3b";
          input.style.background = ok ? "#e9f5ee" : "#fcecec";
          if (fb) {
            fb.className = "feedback show " + (ok ? "ok" : "bad");
            fb.innerHTML = (ok ? "<b>صح.</b> " : "<b>الإجابة الصح:</b> <span class='de'>" + input.getAttribute("data-answer") + "</span>. ") + (fb.getAttribute("data-why") || "");
          }
        };
        check.addEventListener("click", run);
        input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); run(); } });
      }
      var reveal = item.querySelector(".reveal");
      if (reveal) reveal.addEventListener("click", function () {
        if (fb) {
          fb.className = "feedback show";
          fb.innerHTML = "<b>الحل:</b> <span class='de'>" + (item.getAttribute("data-answer") || "") + "</span> — " + (fb.getAttribute("data-why") || "");
        }
      });
    });
  }

  // ---------- lesson page ----------
  function initLesson() {
    var btn = document.getElementById("mark-done");
    if (!btn) return;
    var id = btn.getAttribute("data-lesson");
    var paint = function () {
      var d = isDone(id);
      btn.textContent = d ? "تم الدرس ✓" : "علّم الدرس كمكتمل";
      btn.classList.toggle("btn-gold", !d);
      var note = document.getElementById("done-note");
      if (note) note.textContent = d ? "الدرس محفوظ في تقدمك على هذا الجهاز." : "لما تخلص الشرح والتمارين، اضغط الزر عشان تتابع تقدمك.";
    };
    btn.addEventListener("click", function () { setDone(id, !isDone(id)); paint(); });
    paint();
    var dots = document.querySelectorAll("[data-lesson-progress]");
    dots.forEach(function (el) { el.textContent = getDone().length + " درس مكتمل من " + LESSONS.length; });
  }

  // ---------- level pages ----------
  function initLevels() {
    document.querySelectorAll("[data-bar]").forEach(function (el) {
      var lvl = el.getAttribute("data-bar");
      var total = LESSONS.filter(function (l) { return l.level === lvl; }).length;
      el.style.width = (total ? Math.round(doneCount(lvl) / total * 100) : 0) + "%";
    });
    document.querySelectorAll("[data-done-count]").forEach(function (el) {
      var lvl = el.getAttribute("data-done-count");
      var total = LESSONS.filter(function (l) { return l.level === lvl; }).length;
      el.textContent = doneCount(lvl) + " / " + total;
    });
    document.querySelectorAll(".lesson-item").forEach(function (el) {
      if (isDone(el.getAttribute("data-lesson"))) el.classList.add("done");
    });
  }

  // ---------- plan builder ----------
  var PHASES = {
    1: [["كامل", "الشرح + الكلمات + الأمثلة + التدريبات"]],
    2: [["الشرح والقاعدة", "اقرأ الشرح والقاعدة، وبعدها الكلمات"], ["التدريبات", "الأمثلة والتدريبات، وراجع الكلمات"]],
    3: [["الشرح والقاعدة", "اقرأ الشرح والقاعدة بس"], ["الكلمات والأمثلة", "احفظ الكلمات واقرأ الأمثلة"], ["التدريبات", "حل التدريبات وراجع"]]
  };
  var GOAL_TASK = {
    alltag: "قول جملتين من الدرس بصوت عالي في موقف حقيقي (سوبرماركت، مواصلات، تعارف).",
    arbeit: "اكتب ٣ جمل شغل من كلمات الدرس (إيميل قصير أو رسالة).",
    pruefung: "جاوب على أسئلة الدرس من غير ما تبص، وبعدين صحّح لنفسك.",
    sprechen: "اتكلم ٣ دقايق بصوت عالي عن الدرس من غير ما تقرأ."
  };
  var GOAL_NAME = { alltag: "الحياة اليومية والسفر", arbeit: "الشغل والدراسة", pruefung: "امتحان/شهادة", sprechen: "محادثة بسرعة" };

  function fmtDate(d) {
    var days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return days[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()];
  }

  function buildSchedule(cfg) {
    var pool = LESSONS.filter(function (l) { return l.level === cfg.level; });
    var per = cfg.minutes >= 45 ? 1 : (cfg.minutes >= 30 ? 2 : 3);
    var phases = PHASES[per];
    var out = [], day = new Date();
    day.setHours(0, 0, 0, 0);
    var added = 0, lessonIndex = 0;
    pool.forEach(function (lesson) {
      phases.forEach(function (ph, pi) {
        out.push({
          key: lesson.id + "-p" + pi,
          lesson: lesson,
          phase: ph[0],
          desc: ph[1],
          goal: GOAL_TASK[cfg.goal],
          date: new Date(day.getTime())
        });
        added++;
        day.setDate(day.getDate() + 1);
        // weekend handling: skip Fridays when 5 days/week
        if (cfg.days === 5) {
          while (day.getDay() === 5) day.setDate(day.getDate() + 1);
        }
        if (cfg.days === 3 && added % 1 === 0) {
          while (day.getDay() === 5 || day.getDay() === 6) day.setDate(day.getDate() + 1);
        }
      });
      lessonIndex++;
    });
    // weekly review after every 4 lessons
    return out;
  }

  function renderPlan(cfg) {
    var host = document.getElementById("plan-out");
    if (!host) return;
    var days = buildSchedule(cfg);
    var weeks = [], cur = null;
    days.forEach(function (d, i) {
      var wi = Math.floor(i / cfg.days);
      if (!cur || cur.i !== wi) { cur = { i: wi, items: [] }; weeks.push(cur); }
      cur.items.push(d);
    });
    var checked = read(KEY_DAY, {});
    var totalLessons = LESSONS.filter(function (l) { return l.level === cfg.level; }).length;
    var html = '<div class="plan-summary">' +
      '<div class="stat"><b>' + totalLessons + '</b><span>درس في المستوى</span></div>' +
      '<div class="stat"><b>' + days.length + '</b><span>يوم دراسة</span></div>' +
      '<div class="stat"><b>' + weeks.length + '</b><span>أسبوع</span></div>' +
      '<div class="stat"><b>' + cfg.minutes + '</b><span>دقيقة/يوم</span></div>' +
      '</div>';
    html += '<p class="muted small">الخطة لهدف «' + GOAL_NAME[cfg.goal] + '» بمستوى <b>' + cfg.level.toUpperCase() + '</b>. كل يوم فيه مهمة واحدة واضحة، والدرس نفسه بيتفتح من اللينك.</p>';
    weeks.forEach(function (w) {
      html += '<div class="week"><div class="week-head"><h3>الأسبوع ' + (w.i + 1) + '</h3><span>' + fmtDate(w.items[0].date) + ' — ' + fmtDate(w.items[w.items.length - 1].date) + '</span></div>';
      w.items.forEach(function (d) {
        var isDoneDay = !!checked[d.key];
        html += '<div class="day' + (isDoneDay ? ' done' : '') + '" data-day="' + d.key + '">' +
          '<input type="checkbox" ' + (isDoneDay ? "checked" : "") + ' aria-label="تم">' +
          '<div class="day-body"><b>الدرس ' + d.lesson.n + ': ' + d.lesson.title_ar + ' — ' + d.phase + '</b>' +
          '<span>' + d.desc + ' · ' + fmtDate(d.date) + '</span>' +
          '<span>مهمة اليوم: ' + d.goal + '</span>' +
          '<a href="' + d.lesson.url + '">افتح الدرس ←</a></div></div>';
      });
      html += '</div>';
    });
    html += '<div class="tip"><b>ملاحظة:</b> الخطة محفوظة على الجهاز ده. لما تعلّم يوم كـ«تم»، التقدم بيتحفظ وترجع تكمل من نفس المكان. لو فاتك يوم، متعيدش من الأول — كمّل من اليوم اللي بعده.</div>';
    host.innerHTML = html;
    host.querySelectorAll('.day input[type=checkbox]').forEach(function (cb) {
      cb.addEventListener("change", function () {
        var row = cb.closest(".day");
        var key = row.getAttribute("data-day");
        var map = read(KEY_DAY, {});
        if (cb.checked) map[key] = 1; else delete map[key];
        write(KEY_DAY, map);
        row.classList.toggle("done", cb.checked);
      });
    });
  }

  function initPlan() {
    var form = document.getElementById("plan-form");
    if (!form) return;
    var stored = read(KEY_PLAN, null);
    var params = new URLSearchParams(location.search);
    var levelFromUrl = params.get("level");
    if (stored) {
      form.querySelectorAll('input[type=radio]').forEach(function (r) {
        if (r.value === String(stored[r.name])) r.checked = true;
      });
    }
    if (levelFromUrl) {
      var r = form.querySelector('input[name=level][value="' + levelFromUrl + '"]');
      if (r) r.checked = true;
    }
    var cfg = function () {
      var fd = new FormData(form);
      return { level: fd.get("level") || "a1", goal: fd.get("goal") || "alltag", minutes: parseInt(fd.get("minutes") || "30", 10), days: parseInt(fd.get("days") || "5", 10) };
    };
    var refresh = function () {
      var c = cfg();
      write(KEY_PLAN, c);
      renderPlan(c);
    };
    form.addEventListener("change", refresh);
    form.addEventListener("submit", function (e) { e.preventDefault(); refresh(); });
    refresh();
    var jump = document.getElementById("jump");
    if (jump) jump.addEventListener("click", function () {
      var out = document.getElementById("plan-out");
      if (out) out.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // ---------- placement test ----------
  var TEST = [
    { q: "«أنا من مصر» بالألماني:", o: ["Ich komme aus Ägypten.", "Ich bin in Ägypten.", "Ich wohne aus Ägypten."], a: 0 },
    { q: "___ Buch ist neu.", o: ["der", "die", "das"], a: 2 },
    { q: "Ich habe ___ Zeit.", o: ["kein", "keine", "nicht"], a: 1 },
    { q: "Ich ___ gestern einen Film gesehen.", o: ["habe", "bin", "war"], a: 0 },
    { q: "Ich helfe ___ Mann.", o: ["der", "den", "dem"], a: 2 },
    { q: "Ich stehe um sieben Uhr ___.", o: ["auf", "an", "ein"], a: 0 },
    { q: "Das Haus ___ nächstes Jahr gebaut.", o: ["wird", "werden", "ist"], a: 0 },
    { q: "Der Film, ___ wir gesehen haben, war gut.", o: ["der", "den", "das"], a: 1 },
    { q: "Wenn ich Zeit ___, würde ich mehr reisen.", o: ["habe", "hätte", "hatte"], a: 1 },
    { q: "Nachdem ich gegessen ___, ging ich spazieren.", o: ["habe", "hatte", "bin"], a: 1 },
    { q: "Ich freue mich ___ den Urlaub.", o: ["auf", "an", "über"], a: 0 },
    { q: "___ ich klein war, wohnte ich in Gizeh.", o: ["Als", "Wenn", "Wann"], a: 0 }
  ];
  function initTest() {
    var host = document.getElementById("test-form");
    if (!host) return;
    var html = "";
    TEST.forEach(function (t, i) {
      html += '<div class="test-q" data-i="' + i + '"><p class="ex-q"><span class="n">' + (i + 1) + '</span><span dir="auto">' + t.q + '</span></p><div class="opts">';
      t.o.forEach(function (o, j) {
        html += '<button type="button" class="opt" data-j="' + j + '"><span class="mark">✓</span><span class="de">' + o + '</span></button>';
      });
      html += '</div></div>';
    });
    host.innerHTML = html;
    var answers = {};
    host.querySelectorAll(".test-q").forEach(function (q) {
      var i = parseInt(q.getAttribute("data-i"), 10);
      q.querySelectorAll(".opt").forEach(function (b) {
        b.addEventListener("click", function () {
          if (answers[i] !== undefined) return;
          var j = parseInt(b.getAttribute("data-j"), 10);
          answers[i] = j;
          if (j === TEST[i].a) b.classList.add("correct");
          else { b.classList.add("wrong"); q.querySelectorAll(".opt")[TEST[i].a].classList.add("correct"); }
          q.querySelectorAll(".opt").forEach(function (x) { x.disabled = true; });
          if (Object.keys(answers).length === TEST.length) finish(answers);
        });
      });
    });
    function finish(a) {
      var score = 0;
      TEST.forEach(function (t, i) { if (a[i] === t.a) score++; });
      var level = score >= 9 ? "b1" : (score >= 5 ? "a2" : "a1");
      var name = { a1: "A1 — ابدأ من الصفر", a2: "A2 — عندك أساسيات", b1: "B1 — مستواك متوسط" }[level];
      var res = document.getElementById("test-result");
      res.innerHTML = '<h3>نتيجتك: ' + score + ' من ' + TEST.length + '</h3>' +
        '<p class="score">' + level.toUpperCase() + '</p>' +
        '<p>مستواك المقترح: <b>' + name + '</b>. ابدأ من أول درس في المستوى ده، ولو حسّيت إنه سهل عليك، ارجع للمستوى اللي قبله راجع بسرعة وبعدين كمّل.</p>' +
        '<div class="btn-row"><a class="btn btn-gold" href="plan.html?level=' + level + '">اعمل خطتك على المستوى ده</a>' +
        '<a class="btn btn-ghost" href="' + level + '.html">شوف دروس ' + level.toUpperCase() + '</a></div>';
      res.classList.add("show");
      res.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  // ---------- dictionary ----------
  function initDict() {
    var input = document.getElementById("dict-q");
    if (!input) return;
    var body = document.getElementById("dict-body"), count = document.getElementById("dict-count");
    var rows = WORDS;
    function paint(q) {
      var nq = norm(q);
      var list = q ? rows.filter(function (w) {
        return norm(w.de).indexOf(nq) > -1 || (w.ar || "").indexOf(q.trim()) > -1 || norm(w.pron || "").indexOf(nq) > -1;
      }) : rows;
      count.textContent = list.length + " كلمة" + (q ? " فيها «" + q + "»" : " في القاموس");
      body.innerHTML = list.slice(0, 300).map(function (w) {
        return '<tr><td class="de">' + w.de + '</td><td class="pron">' + (w.pron || "") + '</td><td>' + w.ar + '</td>' +
          '<td class="src"><a href="' + w.url + '">' + w.level.toUpperCase() + ' · درس ' + w.n + '</a></td></tr>';
      }).join("");
      if (!list.length) body.innerHTML = '<tr><td colspan="4" class="muted">مفيش كلمة بالشكل ده. جرّب جزء من الكلمة بالألماني أو بالعربي.</td></tr>';
    }
    input.addEventListener("input", function () { paint(input.value); });
    paint("");
  }

  // ---------- unit test ----------
  function initQuiz() {
    if (!window.QUIZ || !window.QUIZ.length) return;
    var host = document.getElementById("quiz-form");
    if (!host) return;
    var Q = window.QUIZ, answers = {}, total = Q.length;
    var html = "";
    Q.forEach(function (q, i) {
      html += '<div class="test-q" data-i="' + i + '"><p class="ex-q"><span class="n">' + (i + 1) + '</span><span dir="auto">' + q.q + '</span></p>';
      if (q.type === "mc") {
        html += '<div class="opts">';
        q.options.forEach(function (o, j) {
          html += '<button type="button" class="opt" data-j="' + j + '"><span class="mark">✓</span><span class="de">' + o + '</span></button>';
        });
        html += '</div>';
      } else {
        html += '<div class="fill-row"><input type="text" placeholder="اكتب الإجابة بالألماني" aria-label="إجابتك"><button type="button" class="btn btn-sm check-quiz">تأكيد</button></div>';
      }
      html += '<div class="feedback" data-why="' + (q.why || "") + '"></div></div>';
    });
    host.innerHTML = html;
    var done = 0, correct = 0;
    function progress() {
      var el = document.getElementById("quiz-progress");
      if (el) el.textContent = "أجبت على " + done + " من " + total;
      if (done === total) finish();
    }
    function finish() {
      var pass = correct >= Math.ceil(total * 0.7);
      var res = document.getElementById("quiz-result");
      res.innerHTML = '<h3>نتيجتك: ' + correct + ' من ' + total + '</h3>' +
        '<p>' + (pass ? "تمام، إنت جاهز تكمل للمستوى اللي بعده. راجع الدروس اللي غلطت فيها بس." : "لسه محتاج مراجعة. ارجع للدروس اللي غلطت فيها، وحل تدريباتها تاني، وبعدين أعيد الاختبار.") + '</p>' +
        '<div class="btn-row"><a class="btn btn-ghost" href="' + (window.QUIZ_BACK || "index.html") + '">رجوع للدروس</a>' +
        '<a class="btn btn-gold" href="plan.html">حدّث خطتك</a></div>';
      res.classList.add("show");
      res.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    host.querySelectorAll(".test-q").forEach(function (box) {
      var i = parseInt(box.getAttribute("data-i"), 10), q = Q[i], fb = box.querySelector(".feedback");
      var opts = box.querySelectorAll(".opt");
      opts.forEach(function (b) {
        b.addEventListener("click", function () {
          if (answers[i] !== undefined) return;
          var j = parseInt(b.getAttribute("data-j"), 10);
          answers[i] = j; done++;
          if (j === q.answer) { b.classList.add("correct"); correct++; }
          else { b.classList.add("wrong"); opts[q.answer].classList.add("correct"); }
          opts.forEach(function (x) { x.disabled = true; });
          fb.className = "feedback show " + (j === q.answer ? "ok" : "bad");
          fb.innerHTML = (j === q.answer ? "<b>صح.</b> " : "<b>مش دقيق.</b> ") + (q.why || "");
          progress();
        });
      });
      var input = box.querySelector("input[type=text]"), btn = box.querySelector(".check-quiz");
      if (input && btn) {
        var run = function () {
          if (answers[i] !== undefined) return;
          var ok = norm(input.value) === norm(q.answer);
          answers[i] = 1; done++;
          if (ok) correct++;
          input.disabled = true; btn.disabled = true;
          input.style.borderColor = ok ? "#2f7a4f" : "#b23b3b";
          input.style.background = ok ? "#e9f5ee" : "#fcecec";
          fb.className = "feedback show " + (ok ? "ok" : "bad");
          fb.innerHTML = (ok ? "<b>صح.</b> " : "<b>الإجابة الصح:</b> <span class='de'>" + q.answer + "</span>. ") + (q.why || "");
          progress();
        };
        btn.addEventListener("click", run);
        input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); run(); } });
      }
    });
    progress();
  }


  /* ---------- videos (lazy YouTube, data from videos.json) ---------- */
  function bdiTitle(text){
    var esc = String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return esc.replace(/[A-Za-zÄÖÜäöüß][A-Za-z0-9ÄÖÜäöüß\-\/\.]*/g, function (m) {
      return '<bdi dir="ltr">' + m + "</bdi>";
    });
  }

  function videoCard(v){
    var id = String(v.youtube || "").replace(/[^A-Za-z0-9_-]/g, "");
    if (!id) return null;
    var title = v.title || "فيديو الدرس";

    var fig = document.createElement("figure");
    fig.className = "video-card";
    fig.setAttribute("data-video", id);

    var frame = document.createElement("button");
    frame.type = "button";
    frame.className = "video-frame";
    frame.setAttribute("aria-label", "شغّل الفيديو: " + title);

    var img = document.createElement("img");
    img.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    img.alt = "";
    img.width = 480;
    img.height = 270;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", function () { img.style.display = "none"; });

    var play = document.createElement("span");
    play.className = "video-play";
    play.innerHTML = '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>';

    frame.appendChild(img);
    frame.appendChild(play);
    frame.addEventListener("click", function () {
      var box = document.createElement("div");
      box.className = "video-frame";
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      f.title = title;
      f.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
      f.setAttribute("allowfullscreen", "");
      f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      box.appendChild(f);
      frame.parentNode.replaceChild(box, frame);
    });

    var cap = document.createElement("figcaption");
    cap.className = "video-cap";
    var meta = document.createElement("span");
    meta.className = "video-meta";
    var t = document.createElement("span");
    t.className = "video-title";
    t.innerHTML = bdiTitle(title);
    meta.appendChild(t);

    var link = document.createElement("a");
    link.className = "video-link";
    link.href = "https://www.youtube.com/watch?v=" + id;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "شوف الدرس على يوتيوب";

    cap.appendChild(meta);
    cap.appendChild(link);
    fig.appendChild(frame);
    fig.appendChild(cap);
    return fig;
  }

  function initVideos(){
    var lessonBtn = document.querySelector("#mark-done[data-lesson]");
    if (!lessonBtn) return;
    var lessonId = lessonBtn.getAttribute("data-lesson");

    fetch("videos.json", { credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var now = Date.now();
        var mine = (data && data.videos ? data.videos : []).filter(function (v) {
          if (!v || !v.youtube || v.lesson !== lessonId) return false;
          if (v.live_at && Date.parse(v.live_at) > now) return false;
          return true;
        });
        if (!mine.length) return;
        var anchor = document.querySelector(".goal");
        if (!anchor || !anchor.parentNode) return;
        var block = document.createElement("div");
        block.className = "video-block";
        mine.forEach(function (v) { var c = videoCard(v); if (c) block.appendChild(c); });
        if (block.children.length) anchor.parentNode.insertBefore(block, anchor.nextSibling);
      })
      .catch(function () {});
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme(); initNav(); initExercises(); initLesson(); initLevels(); initPlan(); initTest(); initDict(); initQuiz(); initVideos();
  });
})();

/* Analytics (GoatCounter) - invisible to visitors, no cookies. */
(function () {
  try {
    if (window.__gcloaded) return;
    window.__gcloaded = 1;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://qayd.goatcounter.com/count');
    document.head.appendChild(s);
  } catch (e) {}
})();

/* Quick reference links inside lesson pages (lesson <-> reference page, both ways). */
(function () {
  var MAP = {
    "a1-03": [["zahlen.html", "الأرقام بالألماني من ٠ لـ ١٠٠ — جدول كامل بالنطق"]],
    "a1-06": [["der-die-das.html", "der die das: أشهر الأسماء بأداتها — جدول كامل بالنطق"]],
    "a1-07": [["pronomen.html", "الضمائر وتصريف sein / haben / werden — جداول كاملة"]],
    "a1-11": [["uhrzeit.html", "الساعة بالألماني بثلاث طرق"], ["tage-monate.html", "أيام الأسبوع والشهور بالألماني"]]
  };
  function add() {
    var btn = document.querySelector("#mark-done[data-lesson]");
    if (!btn) return;
    var id = btn.getAttribute("data-lesson");
    var items = MAP[id];
    if (!items || document.querySelector(".qref-box")) return;
    var goal = document.querySelector(".goal");
    if (!goal || !goal.parentNode) return;
    var box = document.createElement("div");
    box.className = "grammar-box qref-box";
    var ul = document.createElement("ul");
    for (var i = 0; i < items.length; i++) {
      var li = document.createElement("li");
      li.innerHTML = 'مرجع سريع: <a href="' + items[i][0] + '">' + items[i][1] + "</a>";
      ul.appendChild(li);
    }
    box.appendChild(ul);
    goal.parentNode.insertBefore(box, goal.nextSibling);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add);
  else add();
})();

(function () {
  var CH = 'https://www.youtube.com/@Ta3allamAlmaniya?sub_confirmation=1';
  var FREE = ['a1-01', 'a1-03'];
  var file = (location.pathname.split('/').pop() || '').replace('.html', '');
  var isLesson = /^(a[12]|b1)-\d\d$/.test(file);
  if (!isLesson || FREE.indexOf(file) !== -1) return;

  var main = document.querySelector('.lesson-main');
  if (!main) return;

  function subBar(text) {
    var d = document.createElement('div');
    d.className = 'sub-bar';
    d.innerHTML = '<p>' + text + '</p><a class="sub-btn" href="' + CH + '" target="_blank" rel="noopener">' +
      '<svg viewBox="0 0 24 24"><path d="M23 12s0-3.9-.5-5.7c-.3-1-1-1.8-2-2C18.7 3.8 12 3.8 12 3.8s-6.7 0-8.5.5c-1 .2-1.7 1-2 2C1 8.1 1 12 1 12s0 3.9.5 5.7c.3 1 1 1.8 2 2 1.8.5 8.5.5 8.5.5s6.7 0 8.5-.5c1-.2 1.7-1 2-2C23 15.9 23 12 23 12zM9.8 15.5v-7l6 3.5-6 3.5z"/></svg>' +
      'اشترك في القناة</a>';
    return d;
  }

  var head = document.querySelector('.lesson-head');
  if (head && head.parentNode) head.parentNode.insertBefore(subBar('الشرح المكتوب هنا بداية الدرس — الدرس كامل بالفيديو على القناة.'), head.nextSibling);

  var kids = Array.prototype.slice.call(main.children);
  var keepTo = -1;
  for (var i = 0; i < kids.length; i++) {
    var t = (kids[i].textContent || '').trim();
    if (kids[i].tagName === 'H2' && /الكلمات/.test(t)) { keepTo = i + 1; break; }
  }
  if (keepTo < 0) keepTo = Math.min(3, kids.length - 1);

  var rest = kids.slice(keepTo + 1);
  if (!rest.length) return;

  var box = document.createElement('div');
  box.className = 'gate-locked';
  main.appendChild(box);
  rest.forEach(function (el) { box.appendChild(el); });

  var panel = document.createElement('div');
  panel.className = 'gate-panel';
  panel.innerHTML = '<span class="gate-badge">🔒 باقي الدرس مقفول</span>' +
    '<h3>كمّل الدرس على القناة</h3>' +
    '<p>الشرح كامل، الأمثلة بالنطق، والتدريبات المصحّحة — كلها في فيديو الدرس على يوتيوب. مجاني بالكامل.</p>' +
    '<a class="sub-btn" href="' + CH + '" target="_blank" rel="noopener">' +
    '<svg viewBox="0 0 24 24"><path d="M23 12s0-3.9-.5-5.7c-.3-1-1-1.8-2-2C18.7 3.8 12 3.8 12 3.8s-6.7 0-8.5.5c-1 .2-1.7 1-2 2C1 8.1 1 12 1 12s0 3.9.5 5.7c.3 1 1 1.8 2 2 1.8.5 8.5.5 8.5.5s6.7 0 8.5-.5c1-.2 1.7-1 2-2C23 15.9 23 12 23 12zM9.8 15.5v-7l6 3.5-6 3.5z"/></svg>' +
    'اشترك وكمّل الدرس</a>';
  box.parentNode.insertBefore(panel, box.nextSibling);

  var last = main.lastElementChild;
  if (last) main.appendChild(subBar('لو الدرس عجبك، اشترك وفعّل الجرس — درس جديد كل يوم.'));
})();
