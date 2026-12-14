/**
 * Study Desk: a homework planner that lives in your own Google Sheet and Google Calendar.
 *
 * What it does
 *  1. AUTO-SORT: your Assignments tab sorts itself every time you edit it (due date, then
 *     importance, then class, then time).
 *  2. SMART CALENDAR: plans homework blocks on a separate "Study Desk" calendar, around your own
 *     events, so no night gets too heavy. Re-plans whenever the sheet or your calendar changes.
 *  3. THIS WEEK strip: hours of homework, estimated bedtime and sleep for the next 7 days.
 *  4. EMAILS: a short plan for tonight every morning, and a week-ahead preview on Sunday evening.
 *  5. FOCUS TIMER: in the sheet (Study Desk menu > Focus timer) and on the website.
 *  6. SMART DEFAULTS: blank importance is filled in from the type, blank time is learned from how
 *     long that kind of work really took you.
 *  7. THE WEBSITE: a dashboard with tonight's plan, a focus timer, a scheduler, practice tracker,
 *     music, Desmos, a whiteboard, study methods, and a color picker so it looks how you like.
 *
 * First time: run setUp once (Study Desk menu > Set up, or pick setUp above and press Run).
 * Everything you might want to change is in CONFIG right below.
 */

// ======================================================================
// CONFIG: change anything here, then run setUp again.
// ======================================================================
var CONFIG = {
  // Your classes, in the order you want ties broken. Colors are for the website and the calendar.
  // calendarColor must be one of: PALE_BLUE, PALE_GREEN, MAUVE, PALE_RED, YELLOW, ORANGE, CYAN,
  // GRAY, BLUE, GREEN, RED.
  CLASSES: [
    { name: 'Math',     color: '#cfe7e4', border: '#4f9e95', calendarColor: 'CYAN' },
    { name: 'English',  color: '#efdced', border: '#a46a9c', calendarColor: 'MAUVE' },
    { name: 'History',  color: '#f9e09e', border: '#c9962a', calendarColor: 'YELLOW' },
    { name: 'Science',  color: '#dde9cf', border: '#6d9459', calendarColor: 'PALE_GREEN' },
    { name: 'Language', color: '#d9e3f4', border: '#5d7fb8', calendarColor: 'PALE_BLUE' },
    { name: 'Elective', color: '#f5dde1', border: '#c46f80', calendarColor: 'PALE_RED' },
    { name: 'Study',    color: '#e6e6ea', border: '#8e8e98', calendarColor: 'GRAY' },
    { name: 'Clubs',    color: '#f3e5c9', border: '#b8913f', calendarColor: 'ORANGE' }
  ],

  // Kinds of work. importance fills in a blank Importance; minutes is the starting time guess
  // until the sheet learns your real times. Exams, quizzes and finals get spaced review blocks.
  TYPES: {
    'Homework':     { importance: 'Medium', minutes: 45 },
    'Reading':      { importance: 'Low',    minutes: 30 },
    'Quiz':         { importance: 'Medium', minutes: 30 },
    'Exam':         { importance: 'High',   minutes: 90 },
    'Final':        { importance: 'High',   minutes: 120 },
    'Paper':        { importance: 'High',   minutes: 90 },
    'Essay Prep':   { importance: 'Medium', minutes: 60 },
    'Project':      { importance: 'High',   minutes: 90 },
    'Lab Report':   { importance: 'High',   minutes: 120 },
    'Prelab':       { importance: 'Medium', minutes: 30 },
    'Presentation': { importance: 'High',   minutes: 60 },
    'Application':  { importance: 'High',   minutes: 60 },
    'Test Prep':    { importance: 'Low',    minutes: 60 }   // daily practice for a big test (SAT, ACT...); first to go on a full night
  },

  // Time zone for the planner. Leave blank to use the script's time zone
  // (Apps Script editor > Project Settings > Time zone).
  TIME_ZONE: '',

  // Earliest homework start for each weekday (1 = Monday ... 7 = Sunday), 24-hour clock.
  DAY_START: { 1: '16:30', 2: '16:30', 3: '16:30', 4: '16:30', 5: '16:30', 6: '10:00', 7: '10:00' },
  // Most homework minutes to plan on each weekday.
  DAY_CAP_MINUTES: { 1: 150, 2: 150, 3: 150, 4: 150, 5: 150, 6: 180, 7: 300 },
  WORK_END: '23:00',          // normal latest end for homework
  OVERFLOW_END: '24:00',      // an overloaded night can run this late, never later
  MORNING_START: '05:30',     // an overloaded night spills into the next school morning instead
  MORNING_END: '07:00',
  WAKE_TIME: '06:30',
  EARLIEST_BEDTIME: '22:00',
  SETTLE_MINUTES: 30,         // free time after you get home from something, before homework
  WIND_DOWN_MINUTES: 30,      // gap between your last block and lights out
  BREAK_MINUTES: 10,          // break between homework blocks
  LEAD_DAYS: 6,               // start work up to this many nights before it's due
  HORIZON_DAYS: 21,           // how far ahead to plan
  DEFAULT_DUE_TIME: '08:00',  // a blank due time means due at the start of school
  LATE_DUE_TIME: '20:00',     // due at or after this time = you can still work on it that evening

  // Days with no school are planned like weekends. Dates as 'YYYY-MM-DD'.
  DAYS_OFF: [],               // e.g. ['2027-01-18', '2027-02-15']
  BREAKS: [],                 // e.g. [['2026-12-21', '2027-01-04']]

  // The calendar the planner writes to. It's created for you. Your own calendars are never edited,
  // except study-type events (see MOVE_MY_STUDY_EVENTS).
  CALENDAR_NAME: 'Study Desk',
  CALENDAR_COLOR: '#3f6fb5',
  EXTRA_BUSY_CALENDARS: [],   // names of subscribed calendars to also plan around, e.g. ['School']
  REMINDER_MINUTES: 10,       // popup reminder before each homework block
  // If one of your own study events (named like "SAT practice", "study", "review"...) overlaps
  // something else, slide it to the next free slot. Set to false to never touch your own events.
  MOVE_MY_STUDY_EVENTS: true,

  // Emails (sent to you only).
  DAILY_EMAIL: true,
  DAILY_EMAIL_HOUR: 7,        // 7 AM
  WEEKLY_EMAIL: true,         // Sunday evening
  WEEKLY_EMAIL_HOUR: 19,

  REFRESH_MINUTES: 15,        // how often to re-plan in the background (1, 5, 10, 15 or 30)

  // Grades tab: classes with a grade under this get planned one importance level higher.
  GRADE_BUMP_BELOW: 90,

  // Website
  SHOW_GYM: true,             // the workout tracker card
  GYM_GOAL: 2,                // workouts per week to keep the streak
  GYM_WORD: 'gym',            // calendar events starting with this word count as a workout
  EXTRAS_LABEL: 'Extras',     // the second view on the website (applications, test prep, side projects)
  // Optional extra lock for the website. Leave blank if you deploy it as "Only myself" (recommended).
  // If you deploy it to "Anyone with a Google account", set this to a long random string and open
  // the site with ?k=YOUR_KEY at the end of the link.
  WEB_KEY: ''
};

// ======================================================================
// Sheet layout (setUp builds these tabs; you don't need to make them yourself)
// ======================================================================
var SHEET_NAME  = 'Assignments';
var EXTRA_SHEET = 'Extras';          // non-school work, planned the same way
var WEEK_SHEET  = 'This Week';
var GRADES_SHEET = 'Grades';
var DEADLINES_SHEET = 'Deadlines';
var FOLLOWUP_SHEET = 'Follow-ups';
var HEADERS = ['STATUS', 'DUE DATE', 'DUE TIME', 'CLASS', 'TYPE', 'ASSIGNMENT', 'TO DO', 'IMPORTANCE', 'EST. MIN', 'MIN DONE', 'MIN LEFT'];
var STATUSES = ['Not Started', 'In Progress', 'Complete', 'Submitted'];
var HEADER_ROW = 1;
var FIRST_ROW  = 2;
var LAST_ROW   = 501;
var FIRST_COL  = 1;
var LAST_COL   = 11;
var COL = { status: 1, date: 2, time: 3, cls: 4, type: 5, name: 6, todo: 7, importance: 8, estTime: 9, actual: 10, left: 11 };
// MIN LEFT is a formula: EST. MIN - MIN DONE. Type a number over it and EST. MIN updates to match.
var LEFT_R1C1 = '=IF(R[0]C[-2]="","",MAX(R[0]C[-2]-R[0]C[-1],0))';
var STRIP_ROW = 3, STRIP_COL = 2, STRIP_DAYS = 7;

/** The tracker spreadsheet: the sheet this script is attached to. */
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function trackerSheets_() {
  var ss = ss_();
  return [SHEET_NAME, EXTRA_SHEET].map(function (n) { return ss.getSheetByName(n); }).filter(function (s) { return s; });
}
function isTracker_(sheet) { var n = sheet.getName(); return n === SHEET_NAME || n === EXTRA_SHEET; }

// ---------- values the rest of the code uses, built from CONFIG ----------
var TZ = CONFIG.TIME_ZONE || Session.getScriptTimeZone();
var PLANNER_TAG = 'studyDeskPlanner';
var IMPORTANCE_RANK = { 'High': 1, 'Medium': 2, 'Low': 3 };
var CLASS_RANK = {};
CONFIG.CLASSES.forEach(function (c, i) { CLASS_RANK[c.name] = i + 1; });
var DEFAULT_IMPORTANCE = {}, DEFAULT_TYPE_MINUTES = {};
Object.keys(CONFIG.TYPES).forEach(function (t) {
  DEFAULT_IMPORTANCE[t] = CONFIG.TYPES[t].importance;
  DEFAULT_TYPE_MINUTES[t] = CONFIG.TYPES[t].minutes;
});
var PRACTICE_TYPE = 'Test Prep';
var DEFAULT_MINUTES = 30;          // used when EST. MIN is blank and nothing is known about the type
var MIN_SAMPLES = 1;               // finished assignments of a kind before your own average is trusted
var MIN_CHUNK = 15;                // smallest block worth scheduling
var MAX_WORK_MINUTES = 180;        // per night before it counts as overloaded
var LATE_GRACE_DAYS = 2;           // late work is spread over the next couple of nights
var REVIEW_TYPES = { 'Exam': 1, 'Final': 1 };
var TEST_TYPES = { 'Exam': 1, 'Quiz': 1, 'Final': 1, 'Review': 1 };
var REVIEW_OFFSETS = [[7, 30], [3, 30], [1, 45]];   // [days before the test, minutes]

// ---------- grades (optional Grades tab: class in A, grade % in B) ----------
var GRADES_ = null;
function grades_() {
  if (GRADES_) return GRADES_;
  GRADES_ = {};
  try {
    var sh = ss_().getSheetByName(GRADES_SHEET);
    if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, Math.min(sh.getLastRow() - 1, 40), 2).getValues().forEach(function (r) {
      var c = String(r[0]).trim(), g = Number(r[1]);
      if (c && r[1] !== '' && !isNaN(g)) GRADES_[c] = g;
    });
  } catch (e) {}
  return GRADES_;
}
function classRank_(c) {
  var g = grades_(), names = Object.keys(g).sort(function (x, y) { return g[x] - g[y]; });
  var i = names.indexOf(c);
  return i >= 0 ? i + 1 : names.length + (CLASS_RANK[c] || CONFIG.CLASSES.length + 1);
}
function gradeImp_(imp, c) {
  var g = grades_()[c];
  return (g !== undefined && g < CONFIG.GRADE_BUMP_BELOW) ? Math.max(1, imp - 1) : imp;
}

// ======================================================================
// Menu & setup
// ======================================================================
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Study Desk')
    .addItem('Sort now', 'sortAssignments')
    .addItem('Re-plan my calendar now', 'syncCalendar')
    .addItem('Focus timer', 'openFocusTimer')
    .addItem('Fill blank importance & time', 'fillAllBlanks')
    .addItem('Email me today\'s plan', 'sendDailyDigest')
    .addItem('Open the website', 'showWebLink')
    .addSeparator()
    .addItem('Set up (run once)', 'setUp')
    .addToUi();
}

/** Every few minutes: fill blanks, sort, re-plan. */
function refreshAll() {
  fillAllBlanks();
  syncCalendar();
}

/** Builds the tabs (if they're missing) and installs the automatic triggers. Safe to run again. */
function setUp() {
  var ss = ss_();
  buildTabs_(ss);
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('handleEdit').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('refreshAll').timeBased().everyMinutes(CONFIG.REFRESH_MINUTES).create();
  if (CONFIG.DAILY_EMAIL) ScriptApp.newTrigger('sendDailyDigest').timeBased().atHour(CONFIG.DAILY_EMAIL_HOUR).everyDays(1).inTimezone(TZ).create();
  if (CONFIG.WEEKLY_EMAIL) ScriptApp.newTrigger('sendWeeklyPreview').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(CONFIG.WEEKLY_EMAIL_HOUR).inTimezone(TZ).create();
  try {   // re-plan whenever your own calendar changes
    ScriptApp.newTrigger('syncCalendar').forUserCalendar(Session.getEffectiveUser().getEmail()).onEventUpdated().create();
  } catch (e) {}
  fillAllBlanks();
  syncCalendar();
  ss.toast('Auto-sort, the smart calendar, the week strip and your emails are on.', 'Study Desk', 8);
}

function buildTabs_(ss) {
  var classes = CONFIG.CLASSES.map(function (c) { return c.name; });
  var types = Object.keys(CONFIG.TYPES);
  [SHEET_NAME, EXTRA_SHEET].forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (sh) return;
    sh = ss.insertSheet(name);
    sh.getRange(HEADER_ROW, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(HEADER_ROW);
    var n = LAST_ROW - FIRST_ROW + 1;
    var rule = function (list) { return SpreadsheetApp.newDataValidation().requireValueInList(list, true).setAllowInvalid(true).build(); };
    sh.getRange(FIRST_ROW, COL.status, n, 1).setDataValidation(rule(STATUSES));
    sh.getRange(FIRST_ROW, COL.date, n, 1).setNumberFormat('ddd m/d');
    sh.getRange(FIRST_ROW, COL.time, n, 1).setNumberFormat('h:mm am/pm');
    sh.getRange(FIRST_ROW, COL.cls, n, 1).setDataValidation(rule(name === EXTRA_SHEET ? classes.concat(['Applications', 'Test Prep', 'Other']) : classes));
    sh.getRange(FIRST_ROW, COL.type, n, 1).setDataValidation(rule(types));
    sh.getRange(FIRST_ROW, COL.todo, n, 1).insertCheckboxes();
    sh.getRange(FIRST_ROW, COL.importance, n, 1).setDataValidation(rule(['High', 'Medium', 'Low']));
    sh.getRange(FIRST_ROW, COL.left, n, 1).setFormulaR1C1(LEFT_R1C1);
    sh.setColumnWidth(COL.name, 280);
    sh.getRange(FIRST_ROW, COL.status, 1, 1).setNote('Add one assignment per row. Tick TO DO to have it planned. Leave IMPORTANCE and EST. MIN blank and they fill in by themselves.');
  });
  if (!ss.getSheetByName(WEEK_SHEET)) {
    var w = ss.insertSheet(WEEK_SHEET);
    w.getRange(1, 1).setValue('THIS WEEK').setFontWeight('bold');
    w.getRange(STRIP_ROW, 1, 5, 1).setValues([['Day'], ['Homework (h)'], ['Lights out'], ['Sleep (h)'], ['Note']]).setFontWeight('bold');
  }
  if (!ss.getSheetByName(GRADES_SHEET)) {
    var g = ss.insertSheet(GRADES_SHEET);
    g.getRange(1, 1, 1, 2).setValues([['CLASS', 'GRADE %']]).setFontWeight('bold');
    g.getRange(2, 1, classes.length, 1).setValues(classes.map(function (c) { return [c]; }));
    g.getRange(1, 4).setValue('Optional. Lowest grade gets planned first, and classes under ' + CONFIG.GRADE_BUMP_BELOW + '% get a bit more priority.');
  }
  if (!ss.getSheetByName(DEADLINES_SHEET)) {
    var d = ss.insertSheet(DEADLINES_SHEET);
    d.getRange(1, 1, 1, 4).setValues([['WHAT', 'DUE DATE', 'NOTES', 'STEPS LEFT']]).setFontWeight('bold');
    d.getRange(2, 2, 100, 1).setNumberFormat('mmm d, yyyy');
    d.getRange(1, 6).setValue('Optional. Big deadlines (applications, scholarships, programs) show on the website with a countdown.');
  }
  if (!ss.getSheetByName(FOLLOWUP_SHEET)) {
    var f = ss.insertSheet(FOLLOWUP_SHEET);
    f.getRange(1, 1, 1, 6).setValues([['NAME', 'WHO THEY ARE', 'HOW TO REACH', 'NOTES', 'NEXT DATE', 'NEXT STEP']]).setFontWeight('bold');
    f.getRange(2, 5, 100, 1).setNumberFormat('mmm d, yyyy');
    f.getRange(1, 8).setValue('Optional. Teachers, mentors, coaches: who to reach out to next shows on the website.');
  }
}

function showWebLink() {
  var url = webUrl_();
  var html = url
    ? '<p style="font-family:sans-serif">Your Study Desk: <a href="' + url + '" target="_blank">open it</a>. Bookmark the page it opens.</p>'
    : '<p style="font-family:sans-serif">Deploy the website first: Extensions &gt; Apps Script &gt; Deploy &gt; New deployment &gt; Web app. The README has the steps.</p>';
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(360).setHeight(110), 'Study Desk');
}
function webUrl_() {
  var url = '';
  try { url = ScriptApp.getService().getUrl() || ''; } catch (e) {}
  if (url && CONFIG.WEB_KEY) url += '?k=' + encodeURIComponent(CONFIG.WEB_KEY);
  return url;
}

// ======================================================================
// 1. Auto-sort
// ======================================================================
function handleEdit(e) {
  if (!e || !e.range) return;
  var sheet = e.range.getSheet();
  if (!isTracker_(sheet)) return;
  var row = e.range.getRow(), col = e.range.getColumn();
  if (row < FIRST_ROW || row > LAST_ROW || col < FIRST_COL || col > COL.left) return;

  // Typed a number into MIN LEFT: total becomes done + left, and MIN LEFT goes back to its formula.
  if (col === COL.left && e.range.getNumRows() === 1) {
    var typed = Number(e.value);
    if (e.value !== undefined && e.value !== '' && !isNaN(typed)) {
      var doneSoFar = Number(sheet.getRange(row, COL.actual).getValue()) || 0;
      sheet.getRange(row, COL.estTime).setValue(doneSoFar + typed);
    }
    sheet.getRange(row, COL.left).setFormulaR1C1(LEFT_R1C1);
  }

  // Marked Complete by hand: take it off the to-do list too.
  if (col === COL.status && e.range.getNumRows() === 1 && String(e.value).trim() === 'Complete') {
    sheet.getRange(row, COL.todo).setValue(false);
  }

  // A new row with a name and a date goes on the to-do list by default.
  var r0 = sheet.getRange(row, 1, 1, LAST_COL).getValues()[0];
  if (r0[COL.name - 1] !== '' && r0[COL.status - 1] === '') {
    sheet.getRange(row, COL.status).setValue('Not Started');
    sheet.getRange(row, COL.todo).setValue(true);
  }

  // Fill a blank Importance / Est. Time as soon as the row has a Type.
  fillRowBlanks_(sheet, row);

  // Don't move a row while it's still being typed in.
  var r = sheet.getRange(row, 1, 1, LAST_COL).getValues()[0];
  if (r[COL.status - 1] === '' || r[COL.date - 1] === '' || r[COL.name - 1] === '') return;

  sortAssignments();
  syncCalendar();
}

// ======================================================================
// Smart defaults: importance by Type, time learned from your own minutes
// ======================================================================
function allRows_(sheet) {
  return sheet.getRange(FIRST_ROW, 1, LAST_ROW - FIRST_ROW + 1, LAST_COL).getValues();
}

/** Average minutes for this class+type, else this type, else the starting guess. */
function learnedMinutes_(rows, cls, type) {
  function avg(filter) {
    var sum = 0, n = 0;
    rows.forEach(function (d) {
      var a = Number(d[COL.actual - 1]);
      var finished = /^(Submitted|Complete)$/.test(String(d[COL.status - 1]).trim());   // only learn from finished work
      if (finished && d[COL.actual - 1] !== '' && a > 0 && filter(d)) { sum += a; n++; }
    });
    return n >= MIN_SAMPLES ? Math.round(sum / n / 5) * 5 : null;
  }
  return avg(function (d) { return d[COL.cls - 1] === cls && d[COL.type - 1] === type; }) ||
         avg(function (d) { return d[COL.type - 1] === type; }) ||
         DEFAULT_TYPE_MINUTES[type] || DEFAULT_MINUTES;
}

function fillRowBlanks_(sheet, row, rows) {
  var r = sheet.getRange(row, 1, 1, LAST_COL).getValues()[0];
  var type = String(r[COL.type - 1]).trim();
  if (!type || r[COL.name - 1] === '' || String(r[COL.status - 1]).trim() === 'Submitted') return;
  if (r[COL.importance - 1] === '' && DEFAULT_IMPORTANCE[type]) {
    sheet.getRange(row, COL.importance).setValue(DEFAULT_IMPORTANCE[type]);
  }
  if (r[COL.estTime - 1] === '') {
    sheet.getRange(row, COL.estTime).setValue(learnedMinutes_(rows || allRows_(sheet), String(r[COL.cls - 1]).trim(), type));
  }
}

/** Fills blank Importance / Est. Time on every assignment that isn't Submitted. */
function fillAllBlanks() {
  trackerSheets_().forEach(function (sheet) {
    var rows = allRows_(sheet);
    rows.forEach(function (d, i) {
      if (d[COL.name - 1] !== '' && String(d[COL.status - 1]).trim() !== 'Submitted' &&
          (d[COL.importance - 1] === '' || d[COL.estTime - 1] === '')) {
        fillRowBlanks_(sheet, FIRST_ROW + i, rows);
      }
    });
  });
  sortAssignments();
}

/** Finds an assignment on either tracker tab: { sheet, row } or null. */
function findRow_(name, dueMillis) {
  var sheets = trackerSheets_();
  for (var s = 0; s < sheets.length; s++) {
    var rows = allRows_(sheets[s]);
    for (var i = 0; i < rows.length; i++) {
      var d = rows[i];
      var sameDate = (d[COL.date - 1] instanceof Date) ? d[COL.date - 1].getTime() === dueMillis : !dueMillis;
      if (String(d[COL.name - 1]) === name && sameDate) return { sheet: sheets[s], row: FIRST_ROW + i };
    }
  }
  return null;
}

/** Called by the focus timer: adds the minutes you worked to that assignment's MIN DONE. */
function logMinutes(name, dueMillis, minutes) {
  if (!(minutes > 0)) return 'Nothing to log yet.';
  var hit = findRow_(name, dueMillis);
  if (!hit) return 'Couldn\'t find that assignment. It may have been renamed.';
  var cell = hit.sheet.getRange(hit.row, COL.actual);
  var total = (Number(cell.getValue()) || 0) + Math.round(minutes);
  cell.setValue(total);
  var cls = String(hit.sheet.getRange(hit.row, COL.cls).getValue()).trim();
  try { logFocus_(Math.round(minutes), name, cls); } catch (e) {}
  try { recordDone_(name, cls, Math.round(minutes), false); } catch (e) { Logger.log('recordDone: ' + e); }
  return 'Logged ' + Math.round(minutes) + ' min (' + total + ' total).';
}

/** Called by Done: logs time, marks Complete, re-sorts and re-plans. */
function markDone(name, dueMillis, minutes) {
  var msg = minutes > 0 ? logMinutes(name, dueMillis, minutes) + ' ' : '';
  var hit = findRow_(name, dueMillis);
  if (!hit) return msg + 'Couldn\'t find that assignment. It may have been renamed.';
  hit.sheet.getRange(hit.row, COL.status).setValue('Complete');      // done, but you may still need to turn it in
  hit.sheet.getRange(hit.row, COL.todo).setValue(false);            // off the to-do list
  if (!(minutes > 0)) { try { recordDone_(name, String(hit.sheet.getRange(hit.row, COL.cls).getValue()).trim(), 0, true); } catch (e) {} }
  try { sortAssignments(); syncCalendar(); } catch (e) { Logger.log('markDone follow-up: ' + e); }
  return msg + 'Marked Complete. Nice work! Change it to Submitted once you turn it in.';
}

function sortAssignments() {
  var lock = LockService.getDocumentLock() || LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;
  try {
    trackerSheets_().forEach(sortSheet_);
  } finally {
    lock.releaseLock();
  }
}

function sortSheet_(sheet) {
  var n = LAST_ROW - FIRST_ROW + 1;
  var data = sheet.getRange(FIRST_ROW, 1, n, COL.actual).getValues();
  var rows = data.map(function (d, j) {
    var k;
    if (d[COL.date - 1] === '' && d[COL.name - 1] === '' && d[COL.status - 1] === '') {
      k = 2.5e12;                                          // empty rows stay in the middle
    } else {
      var checked = d[COL.todo - 1] === true;
      var st = String(d[COL.status - 1]).trim();
      var group = st === 'Submitted' ? 3 : (st === 'Complete' ? 1 : (checked ? 0 : 2));   // to-do, done-not-turned-in, other, submitted
      var date = d[COL.date - 1];
      var day  = (date instanceof Date) ? Math.floor(date.getTime() / 86400000) + 25569 : 99999;
      var imp  = IMPORTANCE_RANK[d[COL.importance - 1]] || 4;
      var cls  = Math.min(9, classRank_(String(d[COL.cls - 1]).trim()));
      var est  = Number(d[COL.estTime - 1]);
      est = (d[COL.estTime - 1] === '' || isNaN(est)) ? 9999 : Math.min(est, 9999);
      k = group * 1e12 + day * 1e6 + imp * 1e5 + cls * 1e4 + est;
    }
    return { d: d, k: k + j / 1000, j: j };                // j keeps ties in their current order
  });
  rows.sort(function (a, b) { return a.k - b.k; });
  var moved = rows.some(function (r, i) { return r.j !== i; });
  if (moved) sheet.getRange(FIRST_ROW, 1, n, COL.actual).setValues(rows.map(function (r) { return r.d; }));
  sheet.getRange(FIRST_ROW, COL.left, n, 1).setFormulaR1C1(LEFT_R1C1);
}

/** Active assignments in sorted order (on the to-do list, not finished, with a date). */
function getActiveAssignments_() {
  var out = [];
  trackerSheets_().forEach(function (sheet) {
    var tab = sheet.getName() === EXTRA_SHEET ? 'extras' : 'school';
    sheet.getRange(FIRST_ROW, 1, LAST_ROW - FIRST_ROW + 1, LAST_COL).getValues().forEach(function (d) {
      if (d[COL.todo - 1] !== true) return;
      if (/^(Submitted|Complete)$/.test(String(d[COL.status - 1]).trim())) return;   // finished work never gets scheduled
      if (!(d[COL.date - 1] instanceof Date) || d[COL.name - 1] === '') return;
      var mins = Number(d[COL.estTime - 1]);
      var total = (d[COL.estTime - 1] === '' || isNaN(mins) || mins <= 0) ? DEFAULT_MINUTES : mins;
      var done = Number(d[COL.actual - 1]) || 0;     // minutes already worked (typed in, or logged by the timer)
      var left = done > 0 ? Math.max(total - done, MIN_CHUNK) : total;
      out.push({
        status: d[COL.status - 1], date: d[COL.date - 1], time: d[COL.time - 1],
        cls: String(d[COL.cls - 1]), type: d[COL.type - 1], name: String(d[COL.name - 1]),
        importance: d[COL.importance - 1] || '—', tab: tab,
        minutes: left
      });
    });
  });
  return out;
}

function dueLabel_(a) {
  var tz = ssTz_();
  var s = Utilities.formatDate(a.date, tz, 'EEE M/d');
  if (a.time instanceof Date) s += ' at ' + Utilities.formatDate(a.time, tz, 'h:mm a');
  return s;
}
// ======================================================================
// 2. Smart calendar
// ======================================================================
function hm_(t) { var p = String(t).split(':'); return Number(p[0]) * 60 + Number(p[1]); }
function dayKey_(d) { return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); }
// Dates/times typed in the sheet must be read in the sheet's own time zone.
var SS_TZ_ = null;
function ssTz_() { return SS_TZ_ || (SS_TZ_ = ss_().getSpreadsheetTimeZone()); }
function sheetDayKey_(d) { return Utilities.formatDate(d, ssTz_(), 'yyyy-MM-dd'); }
function at_(key, minutes) {
  return new Date(Utilities.parseDate(key + ' 00:00', TZ, 'yyyy-MM-dd HH:mm').getTime() + minutes * 60000);
}
function addDays_(key, n) { return dayKey_(new Date(at_(key, 720).getTime() + n * 86400000)); }
function dow_(key) { return Number(Utilities.formatDate(at_(key, 720), TZ, 'u')); }
// Days off (CONFIG.DAYS_OFF and CONFIG.BREAKS) are planned like Sundays.
function schoolDow_(key) {
  if (CONFIG.DAYS_OFF.indexOf(key) >= 0) return 7;
  for (var i = 0; i < CONFIG.BREAKS.length; i++) if (key >= CONFIG.BREAKS[i][0] && key <= CONFIG.BREAKS[i][1]) return 7;
  return dow_(key);
}
function minutesOf_(t) { return (t instanceof Date) ? hm_(Utilities.formatDate(t, ssTz_(), 'HH:mm')) : null; }
function ceil15_(ms) { return Math.ceil(ms / 900000) * 900000; }
function fmtTime_(ms) { return Utilities.formatDate(new Date(ms), TZ, 'h:mm a'); }

function eventColor_(cls) {
  var E = CalendarApp.EventColor;
  var name = String(cls).trim(), hit = null;
  CONFIG.CLASSES.forEach(function (c) { if (c.name === name) hit = c; });
  return (hit && E[hit.calendarColor]) || E.GRAY;
}

function getCalendar_() {
  var cals = CalendarApp.getCalendarsByName(CONFIG.CALENDAR_NAME);
  if (cals.length) return cals[0];
  return CalendarApp.createCalendar(CONFIG.CALENDAR_NAME, { color: CONFIG.CALENDAR_COLOR, timeZone: TZ });
}

/** Your own timed events (not all-day, not declined, not marked Free) = busy time. */
function busyIntervals_(plannerId, from, to) {
  var cals = CalendarApp.getAllOwnedCalendars();
  CONFIG.EXTRA_BUSY_CALENDARS.forEach(function (n) { cals = cals.concat(CalendarApp.getCalendarsByName(n)); });
  var seen = {}, out = [];
  cals.forEach(function (c) {
    var id = c.getId();
    if (id === plannerId || seen[id]) return;
    seen[id] = true;
    c.getEvents(from, to).forEach(function (ev) {
      if (ev.isAllDayEvent()) return;
      try { if (ev.getMyStatus() === CalendarApp.GuestStatus.NO) return; } catch (e) {}
      try { if (String(ev.getTransparency()) === 'TRANSPARENT') return; } catch (e) {}
      out.push([ev.getStartTime().getTime(), ev.getEndTime().getTime(), ev.getTitle()]);
    });
  });
  return addSettleBuffers_(out);
}

/** After you get home from something (any event or back-to-back run of events ending after 3 PM),
 *  keep CONFIG.SETTLE_MINUTES free to change, eat and reset before homework. Skipped when the run
 *  already ends with a shower (gym days). */
function addSettleBuffers_(busy) {
  var evs = busy.slice().sort(function (a, b) { return a[0] - b[0]; });
  var extra = [], i = 0;
  while (i < evs.length) {
    var end = evs[i][1], last = evs[i], j = i + 1;
    while (j < evs.length && evs[j][0] <= end + 15 * 60000) {   // events within 15 min chain together
      if (evs[j][1] >= end) { end = evs[j][1]; last = evs[j]; }
      j++;
    }
    var endMin = hm_(Utilities.formatDate(new Date(end), TZ, 'HH:mm'));
    if (endMin >= hm_('15:00') && !/shower/i.test(String(last[2] || ''))) {
      if (CONFIG.SETTLE_MINUTES > 0) extra.push([end, end + CONFIG.SETTLE_MINUTES * 60000]);
    }
    i = j;
  }
  return busy.map(function (b) { return [b[0], b[1], b[2]]; }).concat(extra);
}

function subtract_(intervals, busy) {
  var out = intervals;
  busy.forEach(function (b) {
    var next = [];
    out.forEach(function (f) {
      if (b[1] <= f[0] || b[0] >= f[1]) { next.push(f); return; }
      if (b[0] > f[0]) next.push([f[0], b[0]]);
      if (b[1] < f[1]) next.push([b[1], f[1]]);
    });
    out = next;
  });
  return out.sort(function (x, y) { return x[0] - y[0]; });
}

function freeMinutesWithin_(free, a, b) {
  var sum = 0;
  free.forEach(function (f) { var s = Math.max(f[0], a), e = Math.min(f[1], b); if (e > s) sum += e - s; });
  return Math.floor(sum / 60000);
}

/** Works out the whole plan: which night each task goes on, the exact blocks, bedtimes. */
function buildPlan_(cal) {
  var nowMs = Date.now();
  var todayKey = dayKey_(new Date(nowMs));

  var tasks = getActiveAssignments_().map(function (a) {
    var dueKey = sheetDayKey_(a.date);
    var dueMin = minutesOf_(a.time);
    if (dueMin === null) dueMin = hm_(CONFIG.DEFAULT_DUE_TIME);
    return {
      a: a, key: a.name + '|' + dueKey, dueKey: dueKey, dueMs: at_(dueKey, dueMin).getTime(),
      lastKey: dueMin >= hm_(CONFIG.LATE_DUE_TIME) ? dueKey : addDays_(dueKey, -1),
      minutes: a.minutes, total: a.minutes,
      imp: gradeImp_(IMPORTANCE_RANK[a.importance] || 4, a.cls.trim()), cls: classRank_(a.cls.trim())
    };
  });

  // Spaced review: every Exam/Final gets short review blocks a week, 3 days and 1 day out.
  var reviews = [];
  tasks.forEach(function (t) {
    if (!REVIEW_TYPES[String(t.a.type).trim()]) return;
    REVIEW_OFFSETS.forEach(function (o) {
      var k = addDays_(t.dueKey, -o[0]);
      if (k < todayKey) return;
      if (t.minutes - o[1] < MIN_CHUNK) return;        // reviews come out of the study time you set, never on top of it
      t.minutes -= o[1];
      var nm = 'Review: ' + t.a.name + ' (' + (o[0] === 1 ? 'day before' : o[0] + ' days out') + ')';
      reviews.push({ a: { name: nm, cls: t.a.cls, type: 'Review', importance: t.a.importance, minutes: o[1], tab: t.a.tab,
                          date: t.a.date, time: t.a.time, status: 'Not Started' },
                     key: nm + '|' + k, dueKey: k, lastKey: k, dueMs: at_(k, hm_('23:59')).getTime(), minutes: o[1], total: o[1], imp: t.imp, cls: t.cls,
                     windowEnd: t.lastKey, parent: t });
    });
  });
  tasks = tasks.concat(reviews);

  // Days to plan: today through the latest work night (at least a week, at most the horizon).
  var keys = [todayKey], lastNeeded = todayKey;
  tasks.forEach(function (t) { if (t.lastKey > lastNeeded) lastNeeded = t.lastKey; });
  while (keys.length < CONFIG.HORIZON_DAYS && (keys[keys.length - 1] < lastNeeded || keys.length < STRIP_DAYS)) {
    keys.push(addDays_(keys[keys.length - 1], 1));
  }
  // Work for deadlines past the horizon waits until it comes into range (otherwise it piles onto the last day).
  tasks = tasks.filter(function (t) { return t.lastKey <= keys[keys.length - 1]; });
  var from = at_(todayKey, 0), to = at_(keys[keys.length - 1], hm_(CONFIG.OVERFLOW_END));

  var busy = busyIntervals_(cal.getId(), from, to);
  // If you put an assignment on your own calendar yourself (event title contains its name), it's already scheduled.
  tasks = tasks.filter(function (t) {
    var nm = String(t.a.name).toLowerCase().trim();
    if (nm.length < 4) return true;
    return !busy.some(function (x) { return x[2] && x[1] > nowMs && String(x[2]).toLowerCase().indexOf(nm) >= 0; });
  });

  // If you've pressed Start on something, that block is locked in from when you started.
  // Otherwise nothing is "happening now": the plan just starts at the next quarter hour and keeps sliding.
  var fixed = null, session = getSession_();
  if (session) {
    tasks.forEach(function (t) { if (!fixed && t.key === session.task) fixed = t; });
    if (fixed) {
      fixed.fixedStart = Math.min(session.start, nowMs);
      fixed.fixedEnd = Math.max(nowMs + 5 * 60000, fixed.fixedStart + Math.round(fixed.minutes) * 60000);
      tasks = tasks.filter(function (t) { return t !== fixed; });
      // Never let what you're working on push something due tonight past its deadline: if needed, the
      // current block ends early and the rest of it is re-planned after the urgent work.
      var urgent = tasks.filter(function (t) { return t.lastKey <= todayKey && t.dueMs > nowMs && t.dueMs < fixed.dueMs && t.minutes >= 5; })
                        .sort(function (x, y) { return x.dueMs - y.dueMs; });
      var cap = Infinity, need = 0, base = ceil15_(nowMs);
      urgent.forEach(function (t) {
        need += Math.round(t.minutes) + CONFIG.BREAK_MINUTES;
        var free = subtract_([[base, t.dueMs]], busy), left = need * 60000, latest = -Infinity;
        for (var q = free.length - 1; q >= 0 && left > 0; q--) {
          var len = free[q][1] - free[q][0];
          if (len >= left) { latest = free[q][1] - left; left = 0; } else left -= len;
        }
        cap = Math.min(cap, latest);
      });
      if (cap < fixed.fixedEnd) {
        var plannedEnd = fixed.fixedEnd;
        fixed.fixedEnd = Math.max(nowMs, Math.min(plannedEnd, cap));
        var rest = Math.round((fixed.fixedStart + Math.round(fixed.minutes) * 60000 - fixed.fixedEnd) / 60000);   // only time the estimate says is still left
        if (rest >= 5) {
          var copy = {}; for (var p in fixed) copy[p] = fixed[p];
          delete copy.fixedStart; delete copy.fixedEnd; copy.minutes = rest;
          tasks.push(copy);
        }
      }
      if (fixed.fixedEnd - fixed.fixedStart >= 60000) busy.push([fixed.fixedStart, fixed.fixedEnd]);
      else fixed = null;
    }
  }
  var existing = cal.getEvents(new Date(nowMs - 6 * 3600000), new Date(to.getTime() + 86400000))
    .filter(function (ev) { return ev.getTag(PLANNER_TAG) === '1'; });

  // Always plan fresh from right now. Time already worked comes from MIN DONE SO FAR, not from old blocks.
  tasks = tasks.filter(function (t) { return t.minutes >= 5; });
  // Late work still gets scheduled (it all has to get done), but studying for a test, quiz or exam
  // after you've already taken it is pointless, so those (and their review blocks) are dropped.
  tasks = tasks.filter(function (t) { return !(t.lastKey < todayKey && TEST_TYPES[String(t.a.type).trim()]); });
  // Late work still gets done, but it never jumps ahead of work that's still on time.
  tasks.forEach(function (t) {
    if (t.lastKey < todayKey) {
      t.late = true; t.lastKey = addDays_(todayKey, LATE_GRACE_DAYS); t.dueMs = at_(t.lastKey, hm_('23:59')).getTime();
    }
  });
  // Finals mode: work on the Extras tab and test prep wait until finals are over, and each night has more room to study.
  var FIN = finalsUntil_();
  if (FIN) {
    var finAfter = addDays_(FIN, 1), finShift = Math.round((at_(finAfter, 720).getTime() - at_(todayKey, 720).getTime()) / 86400000);
    tasks = tasks.filter(function (t) { return String(t.a.type).trim() !== PRACTICE_TYPE; });
    tasks.forEach(function (t) {
      if (t.a.tab !== 'extras') return;
      t.notBefore = finAfter;
      if (t.lastKey <= FIN) { t.lastKey = addDays_(t.lastKey, finShift); t.dueMs = at_(t.lastKey, hm_('23:59')).getTime(); }
    });
  }

  var days = keys.map(function (k, i) {
    var s = at_(k, hm_(CONFIG.DAY_START[schoolDow_(k)] || '16:30')).getTime();
    if (i === 0 && nowMs > s) s = ceil15_(nowMs);
    var normalEnd = at_(k, hm_(CONFIG.WORK_END)).getTime(), hardEnd = at_(k, hm_(CONFIG.OVERFLOW_END)).getTime();
    var free = s < hardEnd ? subtract_([[s, hardEnd]], busy) : [];
    return { key: k, start: s, hardEnd: hardEnd, free: free,
             cap: Math.min(FIN && k <= FIN ? (schoolDow_(k) >= 6 ? 480 : 240) : (CONFIG.DAY_CAP_MINUTES[schoolDow_(k)] || MAX_WORK_MINUTES),
                           freeMinutesWithin_(free, s, normalEnd)),
             used: 0, items: [], chunks: [], overloaded: false, catchUp: false };
  });

  // Stay ahead: most urgent first, each placed on the EARLIEST night with room, aiming to finish
  // at least a day before it's due. Work isn't pulled more than LEAD_DAYS early (daily practice and
  // test reviews stay on their own day).
  var index = {};
  keys.forEach(function (k, i) { index[k] = i; });
  function dayIndex(k) { return k < keys[0] ? 0 : (index[k] !== undefined ? index[k] : keys.length - 1); }
  function give(d, t, m) {                                        // one block per task per night
    days[d].used += m; if (t.overdue) days[d].catchUp = true;
    for (var q = 0; q < days[d].items.length; q++) {
      var it = days[d].items[q];
      if (it.t === t) { it.minutes += m; return; }
      // A test's review and its regular study time on the same night become one block.
      if (t.parent && it.t === t.parent) { it.minutes += m; return; }
      if (it.t.parent === t) { it.t = t; it.minutes += m; return; }
    }
    days[d].items.push({ t: t, minutes: m });
  }

  tasks.sort(function (x, y) { return x.lastKey < y.lastKey ? -1 : (x.lastKey > y.lastKey ? 1 : x.imp - y.imp); });
  tasks.forEach(function (t) {
    var li = dayIndex(t.lastKey), left = Math.round(t.minutes), d, ty0 = String(t.a.type).trim();
    t.overdue = t.lastKey < keys[0];
    var pinned = ty0 === 'Review' || ty0 === PRACTICE_TYPE;
    var ei = pinned ? li : Math.max(0, li - CONFIG.LEAD_DAYS);           // earliest night to start it
    if (t.notBefore) ei = Math.max(ei, Math.min(dayIndex(t.notBefore), li));   // finals mode: extras wait
    var goal = pinned ? li : Math.max(ei, li - 1);                // try to be done the night before
    for (d = ei; d <= goal && left > 0; d++) {                    // whole task, earliest night it fits
      if (days[d].cap - days[d].used >= left) { give(d, t, left); left = 0; }
    }
    for (d = ei; d <= goal && left > 0; d++) {                    // otherwise split, earliest first
      var room = days[d].cap - days[d].used;
      if (room >= MIN_CHUNK) { var g = Math.min(room, left); give(d, t, g); left -= g; }
    }
    for (d = goal + 1; d <= li && left > 0; d++) {                // last resort: the night it's due
      var room2 = days[d].cap - days[d].used;
      if (room2 >= Math.min(left, MIN_CHUNK)) { var g2 = Math.min(room2, left); give(d, t, g2); left -= g2; }
    }
    var ty = String(t.a.type).trim();
    if (left > 0 && ty === 'Review' && t.windowEnd) {             // no room for a review that night: slide it later (still before the test)
      for (d = li + 1; d <= Math.min(dayIndex(t.windowEnd), days.length - 1) && left > 0; d++) {
        var room3 = days[d].cap - days[d].used;
        if (room3 >= Math.min(left, MIN_CHUNK)) { var g3 = Math.min(room3, left); give(d, t, g3); left -= g3; }
      }
    }
    if (left > 0 && ty === PRACTICE_TYPE) return;                 // daily test prep is last priority: skip it on a full night
    if (left > 0) {                                               // still too much: overloaded night
      var best = ei;
      for (d = ei; d <= li; d++) if (days[d].cap - days[d].used > days[best].cap - days[best].used) best = d;
      give(best, t, left);
      days[best].overloaded = true;
    }
  });

  // Test prep gets cut on any day with more than 3 hours of other work.
  days.forEach(function (day) {
    var other = 0;
    day.items.forEach(function (it) { if (String(it.t.a.type).trim() !== PRACTICE_TYPE) other += it.minutes; });
    if (other > 180) day.items = day.items.filter(function (it) {
      if (String(it.t.a.type).trim() !== PRACTICE_TYPE) return true;
      day.used -= it.minutes; return false;
    });
  });

  // Lay out each night around your events, with short breaks.
  days.forEach(function (day) {
    // Anything due tonight goes first, earliest deadline first; then hardest to easiest.
    day.items.sort(function (x, y) {
      function rank(t) {                       // due tonight > must finish tonight > review blocks > ahead-of-time work
        if (String(t.a.type) === 'Review') return 2;
        if (t.a.tab === 'extras') return 4;                        // school first, then extras
        return t.dueMs <= day.hardEnd ? 0 : (t.lastKey <= day.key ? 1 : 3);
      }
      var xd = rank(x.t), yd = rank(y.t);
      return (xd - yd) || (xd <= 1 ? x.t.dueMs - y.t.dueMs : 0) ||
             (x.t.imp - y.t.imp) || (y.t.total - x.t.total) || (x.t.cls - y.t.cls);
    });
    var free = day.free.map(function (f) { return [f[0], f[1]]; }), fi = 0;
    // If tonight runs out of room, the rest goes to tomorrow morning before school instead of past midnight.
    var nk = addDays_(day.key, 1), wkday = schoolDow_(nk) <= 5;
    subtract_([[at_(nk, hm_(wkday ? CONFIG.MORNING_START : '07:00')).getTime(), at_(nk, hm_(wkday ? CONFIG.MORNING_END : '09:00')).getTime()]], busy)
      .forEach(function (f) { if (f[1] - f[0] >= 30 * 60000) free.push([f[0], f[1], 'am']); });
    day.items.forEach(function (it) {
      var left = it.minutes * 60000;
      while (left > 0) {
        while (fi < free.length && (free[fi][1] - free[fi][0] < Math.min(left, 30 * 60000) ||    // no 15-min slivers squeezed between events
               (free[fi][2] && free[fi][1] > it.t.dueMs))) fi++;                                // morning slot only for work due later
        var s, e, am = false;
        if (fi < free.length) { s = free[fi][0]; e = Math.min(free[fi][1], s + left); free[fi][0] = e; am = !!free[fi][2]; }
        else {
          s = day.start; day.chunks.forEach(function (c) { if (!c.am) s = Math.max(s, c.end); });
          e = s + left; day.overloaded = true;
        }
        day.chunks.push({ t: it.t, start: s, end: e, am: am });
        left -= (e - s);
      }
      if (fi < free.length) free[fi][0] = Math.min(free[fi][1], free[fi][0] + CONFIG.BREAK_MINUTES * 60000);
    });

    if (fixed && day.key === keys[0]) day.chunks.unshift({ t: fixed, start: fixed.fixedStart, end: fixed.fixedEnd });
    day.workMin = 0;
    var lastEnd = 0;
    var amFirst = 0;
    day.chunks.forEach(function (c) {
      day.workMin += (c.end - c.start) / 60000;
      if (c.am) amFirst = amFirst ? Math.min(amFirst, c.start) : c.start; else lastEnd = Math.max(lastEnd, c.end);
    });
    busy.forEach(function (b) { if (b[1] > day.start && b[0] < day.hardEnd) lastEnd = Math.max(lastEnd, Math.min(b[1], day.hardEnd)); });
    day.bed = Math.max(at_(day.key, hm_(CONFIG.EARLIEST_BEDTIME)).getTime(),
                       lastEnd ? ceil15_(lastEnd + CONFIG.WIND_DOWN_MINUTES * 60000) : 0);
    day.sleepH = ((amFirst ? amFirst - 15 * 60000 : at_(addDays_(day.key, 1), hm_(CONFIG.WAKE_TIME)).getTime()) - day.bed) / 3600000;
    day.note = day.overloaded ? '\u26a0 overloaded' : (day.catchUp ? 'catch-up' :
               (day.workMin === 0 ? 'free' : (day.workMin >= 150 ? 'heavy' : '')));
  });

  return { days: days, existing: existing, nowMs: nowMs };
}

// If one of your own study-type events (SAT practice, study, review, prep...) lands on top of something
// else on your calendar, slide it to the next open slot: later that day if it fits, otherwise a later day.
// Fixed things (school, practice, parties, the gym, drives) never move. Off when CONFIG.MOVE_MY_STUDY_EVENTS is false.
function resolveConflicts_(plannerCal) {
  var MOVABLE = /\b(SAT|ACT|PSAT|study|studying|review|prep|homework|hw|khan|bluebook)\b/i;
  var GAP = 15 * 60000, nowMs = Date.now(), evs = [];
  CalendarApp.getAllOwnedCalendars().forEach(function (c) {
    if (c.getId() === plannerCal.getId()) return;
    c.getEvents(new Date(nowMs), new Date(nowMs + 8 * 86400000)).forEach(function (ev) {
      if (ev.isAllDayEvent() || ev.getTag(PLANNER_TAG) === '1' || ev.getTag('apDone') === '1') return;
      var t = ev.getTitle();
      evs.push({ ev: ev, s: ev.getStartTime().getTime(), e: ev.getEndTime().getTime(), title: t,
                 move: MOVABLE.test(t) && !/^drive /i.test(t) });
    });
  });
  var placed = evs.filter(function (x) { return !x.move; }).map(function (x) { return [x.s, x.e]; });
  function hits(s, e, pad) {
    for (var i = 0; i < placed.length; i++) if (s < placed[i][1] + pad && e > placed[i][0] - pad) return true;
    return false;
  }
  evs.filter(function (x) { return x.move; }).sort(function (a, b) { return a.s - b.s; }).forEach(function (x) {
    if (x.s <= nowMs || !hits(x.s, x.e, 0)) { placed.push([x.s, x.e]); return; }
    var len = x.e - x.s, key = dayKey_(new Date(x.s));
    for (var d = 0; d < 7; d++) {
      var k = addDays_(key, d), dow = Number(Utilities.formatDate(at_(k, 720), TZ, 'u'));
      var t = Math.ceil(Math.max(at_(k, hm_(CONFIG.DAY_START[schoolDow_(k)] || '16:30')).getTime(), d === 0 ? x.s : 0, nowMs) / 900000) * 900000;
      var lastEnd = at_(k, hm_(CONFIG.OVERFLOW_END)).getTime();
      for (; t + len <= lastEnd; t += 900000) {
        if (!hits(t, t + len, GAP)) {
          x.ev.setTime(new Date(t), new Date(t + len));
          console.log('Moved "' + x.title + '" to ' + new Date(t));
          placed.push([t, t + len]);
          return;
        }
      }
    }
    placed.push([x.s, x.e]);                                       // nowhere better; leave it
  });
}

function syncCalendar() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    var cal = getCalendar_();
    if (CONFIG.MOVE_MY_STUDY_EVENTS) { try { resolveConflicts_(cal); } catch (e) { console.log('resolveConflicts_: ' + e); } }
    var plan = buildPlan_(cal);
    try { writeWeekStrip_(plan); } catch (e) {}                  // the week strip stays right even if Google slows down event writes
    var url = ss_().getUrl();
    var desired = [];

    plan.days.forEach(function (day) {
      var count = {}, seq = {};
      day.chunks.forEach(function (c) { count[c.t.key] = (count[c.t.key] || 0) + 1; });
      day.chunks.forEach(function (c) {
        var a = c.t.a, k = c.t.key;
        seq[k] = (seq[k] || 0) + 1;
        desired.push({
          key: k + '#' + day.key + '#' + seq[k], task: k, kind: 'work',
          title: a.cls + ' \u00b7 ' + a.name + (count[k] > 1 ? ' (' + seq[k] + '/' + count[k] + ')' : ''),
          start: c.start, end: c.end, color: eventColor_(a.cls),
          desc: 'Due ' + dueLabel_(a) + '\nImportance: ' + a.importance + '\nEst. time: ' +
                Math.round(c.t.total) + ' min\nType: ' + a.type + '\n\n' + url
        });
      });
      if (day.workMin > 0) {
        desired.push({
          key: 'bed#' + day.key, task: '', kind: 'bed',
          title: '\ud83c\udf19 Lights out ~' + fmtTime_(day.bed) + ' (' + day.sleepH.toFixed(1) + ' h sleep)',
          start: day.bed, end: day.bed + 15 * 60000, color: CalendarApp.EventColor.BLUE,
          desc: 'Estimated from tonight\'s homework and your events.\n\n' + url
        });
      }
    });

    var byKey = {}, want = {};
    desired.forEach(function (d) { want[d.key] = 1; });
    plan.existing.forEach(function (ev) {
      var st = ev.getStartTime().getTime(), k0 = ev.getTag('apKey');
      if (k0 && want[k0]) {                                      // still in the plan (e.g. the block you're working on): update it
        if (byKey[k0]) ev.deleteEvent(); else byKey[k0] = ev;    // and clear out any duplicates
        return;
      }
      if (st < plan.nowMs) {                                     // planned blocks that have passed are cleared:
        if (ev.getTag('apKind') !== 'bed') ev.deleteEvent();     // what you actually did lives in the gray ✓ records
        return;
      }
      var k = ev.getTag('apKey');
      if (!k || byKey[k]) { ev.deleteEvent(); return; }
      byKey[k] = ev;
    });
    var created = 0;   // pace creation so Calendar doesn't throttle; leftovers get made on the next run
    desired.forEach(function (d) {
      var ev = byKey[d.key];
      if (ev) {
        delete byKey[d.key];
        if (ev.getStartTime().getTime() !== d.start || ev.getEndTime().getTime() !== d.end) {
          ev.setTime(new Date(d.start), new Date(d.end));
        }
        if (ev.getTitle() !== d.title) ev.setTitle(d.title);
        if (ev.getDescription() !== d.desc) ev.setDescription(d.desc);
      } else {
        if (created >= 40) return;
        created++; Utilities.sleep(400);
        ev = cal.createEvent(d.title, new Date(d.start), new Date(d.end), { description: d.desc });
        ev.setTag(PLANNER_TAG, '1');
        ev.setTag('apKey', d.key);
        ev.setTag('apTask', d.task);
        ev.setTag('apKind', d.kind);
        ev.removeAllReminders();
        ev.addPopupReminder(d.kind === 'work' ? CONFIG.REMINDER_MINUTES : 15);
        try { ev.setColor(d.color); } catch (e) {}
      }
    });
    for (var k in byKey) { byKey[k].deleteEvent(); Utilities.sleep(200); }
    // Optional "if you have time" blocks disappear once their time is up.
    cal.getEvents(new Date(plan.nowMs - 2 * 86400000), new Date(plan.nowMs)).forEach(function (ev) {
      if (ev.getTag('apOptional') === '1' && ev.getEndTime().getTime() <= plan.nowMs) ev.deleteEvent();
    });

    writeWeekStrip_(plan);
    try { setKV_('lastPlan', Date.now()); } catch (e) {}
  } finally {
    lock.releaseLock();
  }
}

/** Rebuilds the planner calendar from the plan, editing events in place where possible. */
// (syncCalendar is above.)

/** The THIS WEEK strip on the This Week tab. */
function writeWeekStrip_(plan) {
  var sh = ss_().getSheetByName(WEEK_SHEET);
  if (!sh) return;
  var rows = [[], [], [], [], []];
  for (var i = 0; i < STRIP_DAYS; i++) {
    var d = plan.days[i];
    rows[0].push(Utilities.formatDate(at_(d.key, 720), TZ, 'EEE M/d'));
    rows[1].push(Math.round(d.workMin / 6) / 10);
    rows[2].push(d.workMin ? fmtTime_(d.bed) : '\u2014');
    rows[3].push(d.workMin ? Math.round(d.sleepH * 10) / 10 : '');
    rows[4].push(d.note);
  }
  sh.getRange(STRIP_ROW, STRIP_COL, 5, STRIP_DAYS).setValues(rows);
}

// ======================================================================
// 3. Daily digest
// ======================================================================
function sendDailyDigest() {
  var plan = buildPlan_(getCalendar_());
  var tonight = plan.days[0];
  var todayKey = tonight.key, tomorrowKey = addDays_(todayKey, 1);
  var dueToday = [], dueTomorrow = [];
  getActiveAssignments_().forEach(function (a) {
    var d = sheetDayKey_(a.date);
    if (d <= todayKey) dueToday.push(a); else if (d === tomorrowKey) dueTomorrow.push(a);
  });
  if (!dueToday.length && !dueTomorrow.length && !tonight.chunks.length) return;

  function list(items) {
    return items.map(function (a) {
      return '<li><b>' + a.cls + '</b> \u00b7 ' + a.name + ' <span style="color:#7a7f8a">(' +
             dueLabel_(a) + ', ' + a.importance + ', ~' + a.minutes + ' min)</span></li>';
    }).join('');
  }
  var plan_html = tonight.chunks.map(function (c) {
    return '<li><b>' + fmtTime_(c.start) + '\u2013' + fmtTime_(c.end) + '</b> &nbsp;' + c.t.a.cls + ' \u00b7 ' + c.t.a.name + '</li>';
  }).join('');
  var week = plan.days.slice(0, STRIP_DAYS).map(function (d) {
    return '<td style="padding:4px 8px;text-align:center"><b>' + Utilities.formatDate(at_(d.key, 720), TZ, 'EEE') +
           '</b><br>' + (Math.round(d.workMin / 6) / 10) + ' h' + (d.overloaded ? '<br><span style="color:#b3261e">\u26a0</span>' : '') + '</td>';
  }).join('');

  var A = emailAccent_();
  var html = '<div style="font-family:Georgia,serif;color:#2b2e36">' +
    '<h2 style="color:' + A + ';margin:0 0 8px">Tonight\'s plan</h2>' +
    (plan_html ? '<ul>' + plan_html + '</ul><p>\ud83c\udf19 Lights out around <b>' + fmtTime_(tonight.bed) + '</b> (' +
                 tonight.sleepH.toFixed(1) + ' h of sleep).' + (tonight.overloaded ? ' <b style="color:#b3261e">Heavy night.</b>' : '') + '</p>'
               : '<p>No homework blocks tonight.</p>') +
    (dueToday.length ? '<h3 style="color:' + A + '">Due today</h3><ul>' + list(dueToday) + '</ul>' : '') +
    (dueTomorrow.length ? '<h3 style="color:' + A + '">Due tomorrow</h3><ul>' + list(dueTomorrow) + '</ul>' : '') +
    '<h3 style="color:' + A + '">This week</h3><table><tr>' + week + '</tr></table>' +
    '<p>' + (webUrl_() ? '<a href="' + webUrl_() + '">Open Study Desk</a> · ' : '') + '<a href="' + ss_().getUrl() + '">Open the tracker</a></p></div>';

  MailApp.sendEmail({
    to: Session.getEffectiveUser().getEmail(),
    subject: 'Tonight: ' + (Math.round(tonight.workMin / 6) / 10) + ' h of homework, lights out ~' + fmtTime_(tonight.bed),
    htmlBody: html
  });
}

/** Sunday-evening email: the whole week ahead, heavy nights flagged, and what's due each day. */
function sendWeeklyPreview() {
  var plan = buildPlan_(getCalendar_()), A = emailAccent_();
  var due = {};
  getActiveAssignments_().forEach(function (a) { var k = sheetDayKey_(a.date); (due[k] = due[k] || []).push(a); });
  var total = 0, heavy = [];
  var rows = plan.days.slice(1, 8).map(function (d) {
    var h = Math.round(d.workMin / 6) / 10; total += h;
    var name = Utilities.formatDate(at_(d.key, 720), TZ, 'EEEE M/d');
    if (d.overloaded || d.workMin > 180) heavy.push(Utilities.formatDate(at_(d.key, 720), TZ, 'EEE'));
    var work = d.chunks.map(function (c) {
      return '<li>' + fmtTime_(c.start) + '–' + fmtTime_(c.end) + ' &nbsp;' + c.t.a.cls + ' · ' + c.t.a.name + '</li>';
    }).join('');
    var dl = (due[d.key] || []).map(function (a) { return '<li><b>' + a.cls + '</b> · ' + a.name + ' <span style="color:#7a7f8a">(' + dueLabel_(a) + ')</span></li>'; }).join('');
    return '<div style="border-left:4px solid ' + (d.overloaded || d.workMin > 180 ? '#b3261e' : '#d8d4cc') + ';padding:6px 12px;margin:10px 0">' +
      '<b style="color:' + A + ';font-size:16px">' + name + '</b> &nbsp;<span style="color:#7a7f8a">' + h + ' h of homework' +
      (d.workMin ? ', lights out ~' + fmtTime_(d.bed) : '') + (d.overloaded ? ' · <b style="color:#b3261e">overloaded</b>' : '') + '</span>' +
      (dl ? '<div style="margin-top:4px">Due: <ul style="margin:2px 0">' + dl + '</ul></div>' : '') +
      (work ? '<div>Plan: <ul style="margin:2px 0">' + work + '</ul></div>' : '<div style="color:#7a7f8a">Free night ♡</div>') + '</div>';
  }).join('');
  var html = '<div style="font-family:Georgia,serif;color:#2b2e36;max-width:640px">' +
    '<h2 style="color:' + A + ';margin:0 0 4px">Your week ahead</h2>' +
    '<p style="margin:0 0 10px">' + (Math.round(total * 10) / 10) + ' hours of homework planned.' +
    (heavy.length ? ' Heaviest: <b>' + heavy.join(', ') + '</b>. Anything you can get done tonight makes those lighter.' : ' No overloaded nights.') + '</p>' +
    rows + '<p>' + (webUrl_() ? '<a href="' + webUrl_() + '">Open Study Desk</a> · ' : '') + '<a href="' + ss_().getUrl() + '">Open the tracker</a></p></div>';
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(),
                      subject: 'Week ahead: ' + (Math.round(total * 10) / 10) + ' h of homework' + (heavy.length ? ' (heavy: ' + heavy.join(', ') + ')' : ''),
                      htmlBody: html });
}

// ======================================================================
// 4. Focus timer
// ======================================================================
function openFocusTimer() {
  var sheet = SpreadsheetApp.getActiveSheet();
  var row = sheet.getActiveRange().getRow();
  var label = 'Focus session', minutes = 25, name = '', due = 0;
  if (isTracker_(sheet) && row >= FIRST_ROW) {
    var r = sheet.getRange(row, 1, 1, LAST_COL).getValues()[0];
    if (r[COL.name - 1] !== '') {
      label = r[COL.cls - 1] + ' \u00b7 ' + r[COL.name - 1];
      name = String(r[COL.name - 1]);
      due = (r[COL.date - 1] instanceof Date) ? r[COL.date - 1].getTime() : 0;
      var m = Number(r[COL.estTime - 1]);
      if (m > 0) minutes = m;
    }
  }
  var t = HtmlService.createTemplate(TIMER_HTML);
  t.label = label; t.minutes = minutes; t.name = name; t.due = due; t.accent = emailAccent_();
  SpreadsheetApp.getUi().showSidebar(t.evaluate().setTitle('Focus timer'));
}

var TIMER_HTML =
'<div style="font-family:Georgia,serif;color:#2b2622;padding:12px;text-align:center">' +
'<div style="font-size:13px;color:<?= accent ?>;font-weight:bold;margin-bottom:12px"><?= label ?></div>' +
'<div id="clock" style="font-size:52px;font-family:Lato,Arial,sans-serif;margin:10px 0">--:--</div>' +
'<input id="mins" type="number" min="1" value="<?= minutes ?>" style="width:60px;text-align:center"> min' +
'<div style="margin-top:14px">' +
'<button onclick="start()" style="background:<?= accent ?>;color:#fff;border:0;padding:8px 14px;border-radius:4px">Start</button> ' +
'<button onclick="pause()" style="background:#c9c2b6;border:0;padding:8px 14px;border-radius:4px">Pause</button> ' +
'<button onclick="reset()" style="background:#fff;border:1px solid #c9c2b6;padding:7px 13px;border-radius:4px">Reset</button></div>' +
'<? if (name) { ?><div style="margin-top:12px"><button onclick="logIt()" style="background:#a8741a;color:#fff;border:0;padding:8px 14px;border-radius:4px">Log my time</button> ' +
'<button onclick="doneIt()" style="background:#4f7a4a;color:#fff;border:0;padding:8px 14px;border-radius:4px">Done \u2713</button></div>' +
'<div id="msg" style="font-size:12px;color:<?= accent ?>;margin-top:8px"></div><? } ?>' +
'<p style="font-size:11px;color:#8a857c;margin-top:16px">Keep this sidebar open while you work. Log my time saves your minutes to MIN DONE (that is how estimates get smarter). Done saves them and marks the assignment Complete.</p></div>' +
'<script>var left=0,timer=null,worked=0,NAME=<?!= JSON.stringify(name) ?>,DUE=<?!= due ?>;' +
'function logIt(){pause();var m=Math.round(worked/60);document.getElementById("msg").textContent="Saving...";' +
'google.script.run.withSuccessHandler(function(t){document.getElementById("msg").textContent=t;worked=0;}).logMinutes(NAME,DUE,m);}' +
'function doneIt(){pause();var m=Math.round(worked/60);document.getElementById("msg").textContent="Saving...";' +
'google.script.run.withSuccessHandler(function(t){document.getElementById("msg").textContent=t;worked=0;}).markDone(NAME,DUE,m);}' +
'function show(){var m=Math.floor(left/60),s=left%60;document.getElementById("clock").textContent=m+":"+(s<10?"0":"")+s;}' +
'function reset(){pause();left=Math.round(document.getElementById("mins").value*60);show();}' +
'function pause(){clearInterval(timer);timer=null;}' +
'function start(){if(timer)return;if(left<=0)reset();timer=setInterval(function(){left--;worked++;show();' +
'if(left<=0){pause();document.getElementById("clock").textContent="Done!";' +
'try{var c=new AudioContext(),o=c.createOscillator();o.connect(c.destination);o.start();setTimeout(function(){o.stop()},700);}catch(e){}}},1000);}' +
'reset();</script>';

// ======================================================================
// 5. The Study Desk website (web app). Reads the same sheet and calendar; nothing is copied.
// ======================================================================
function doGet(e) {
  if (CONFIG.WEB_KEY && (!e || !e.parameter || e.parameter.k !== CONFIG.WEB_KEY)) {
    return HtmlService.createHtmlOutput('<div style="font:15px system-ui;padding:40px;color:#444">Not found.</div>').setTitle('Study Desk');
  }
  return HtmlService.createHtmlOutputFromFile('Dashboard')
    .setTitle('Study Desk')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Everything the page shows, in one call. */
function getDashboard() {
  var now = new Date(), nowMs = now.getTime();

  var tasks = [], tabOf = {};
  trackerSheets_().forEach(function (sh) {
    var tab = sh.getName() === EXTRA_SHEET ? 'extras' : 'school';
    var data = sh.getRange(FIRST_ROW, 1, LAST_ROW - FIRST_ROW + 1, COL.actual).getValues();
    data.forEach(function (d) {
      if (d[COL.todo - 1] !== true || !(d[COL.date - 1] instanceof Date) || d[COL.name - 1] === '') return;
      var st = String(d[COL.status - 1]).trim();
      if (st === 'Submitted' || st === 'Complete') return;
      var est = Number(d[COL.estTime - 1]) || DEFAULT_MINUTES, done = Number(d[COL.actual - 1]) || 0;
      var t = {
        name: String(d[COL.name - 1]), cls: String(d[COL.cls - 1]).trim(), type: String(d[COL.type - 1]),
        status: st, imp: String(d[COL.importance - 1] || ''), due: d[COL.date - 1].getTime(),
        dueKey: sheetDayKey_(d[COL.date - 1]), dueLabel: dueLabel_({ date: d[COL.date - 1], time: d[COL.time - 1] }),
        est: est, done: done, left: Math.max(est - done, 0), tab: tab
      };
      tabOf[t.name + '|' + t.dueKey] = tab;
      tasks.push(t);
    });
  });
  tasks.sort(function (a, b) { return a.dueKey < b.dueKey ? -1 : a.dueKey > b.dueKey ? 1 : (IMPORTANCE_RANK[a.imp] || 4) - (IMPORTANCE_RANK[b.imp] || 4); });

  // Tonight + tomorrow: planner blocks and your own events, side by side.
  var from = new Date(nowMs - 3 * 3600000), to = new Date(nowMs + 40 * 3600000);
  var events = [];
  var plannerCal = getCalendar_();
  plannerCal.getEvents(from, to).forEach(function (ev) {
    if (ev.getTag(PLANNER_TAG) !== '1') return;
    var task = ev.getTag('apTask') || '', base = task.replace(/^Review: (.*) \((?:day before|\d+ days out)\)\|.*$/, '$1');
    var tab = tabOf[task];
    if (!tab) for (var k in tabOf) if (k.indexOf(base + '|') === 0) { tab = tabOf[k]; break; }
    events.push({ title: ev.getTitle(), start: ev.getStartTime().getTime(), end: ev.getEndTime().getTime(),
                  kind: ev.getTag('apKind') || 'work', task: task, tab: tab || 'school', mine: false });
  });
  CalendarApp.getAllOwnedCalendars().forEach(function (c) {
    if (c.getId() === plannerCal.getId()) return;
    c.getEvents(from, to).forEach(function (ev) {
      if (ev.isAllDayEvent()) return;
      var title = ev.getTitle(), low = title.toLowerCase(), match = null;
      tasks.forEach(function (t) { if (!match && t.name.length >= 4 && low.indexOf(t.name.toLowerCase()) >= 0) match = t; });
      events.push({ title: title, start: ev.getStartTime().getTime(), end: ev.getEndTime().getTime(),
                    kind: match ? 'work' : 'event', task: match ? match.name + '|' + match.dueKey : '', tab: match ? match.tab : 'school', mine: !match });
    });
  });
  events.sort(function (a, b) { return a.start - b.start; });

  var ss = ss_();
  var strip = [];
  var week = ss.getSheetByName(WEEK_SHEET);
  if (week) {
    var v = week.getRange(STRIP_ROW, STRIP_COL, 5, STRIP_DAYS).getDisplayValues();
    for (var i = 0; i < STRIP_DAYS; i++) strip.push({ day: v[0][i], hours: v[1][i], bed: v[2][i], sleep: v[3][i], note: v[4][i] });
  }
  return { now: nowMs, tasks: tasks, events: events, strip: strip, deadlines: deadlines_(), sheetUrl: ss.getUrl(),
           followUpsUrl: tabUrl_(FOLLOWUP_SHEET), deadlinesUrl: tabUrl_(DEADLINES_SHEET),
           focus: focusStats_(), session: getSession_(), gym: CONFIG.SHOW_GYM ? gymStats_() : null,
           finals: { until: finalsUntil_() }, followUps: followUps_(),
           reset: { week: weekKey_(), done: JSON.parse(getKV_('reset-' + weekKey_()) || '[]') },
           settings: settings_() };
}

/** Things the page needs to know about your setup (classes, colors, names). */
function settings_() {
  var theme = null;
  try { theme = JSON.parse(getKV_('theme') || 'null'); } catch (e) {}
  return {
    name: getKV_('name') || '', about: getKV_('about') || '', theme: theme,
    classes: CONFIG.CLASSES, practiceType: PRACTICE_TYPE, extrasLabel: CONFIG.EXTRAS_LABEL,
    settleMinutes: CONFIG.SETTLE_MINUTES, gymGoal: CONFIG.GYM_GOAL
  };
}
function saveSettings_(o) {
  o = o || {};
  if ('name' in o) setKV_('name', String(o.name || '').slice(0, 40));
  if ('about' in o) setKV_('about', String(o.about || '').slice(0, 200));
  if ('theme' in o) setKV_('theme', o.theme ? JSON.stringify(o.theme) : '');
  return settings_();
}
/** Main color of your chosen theme, used in the emails and the sheet's timer. */
function emailAccent_() {
  try { var t = JSON.parse(getKV_('theme') || 'null'); if (t && /^#[0-9a-f]{6}$/i.test(t.accent)) return t.accent; } catch (e) {}
  return '#24446b';
}
function tabUrl_(name) {
  var ss = ss_(), sh = ss.getSheetByName(name);
  return sh ? ss.getUrl().replace(/\/edit.*$/, '/edit') + '#gid=' + sh.getSheetId() : ss.getUrl();
}

/** Website buttons. Each re-plans the calendar so it stays in sync. */
function webLogMinutes(name, due, minutes) {
  LAST_SESSION_ = getSession_(); endSession_();
  var msg = logMinutes(name, due, minutes);
  syncCalendar();
  return msg;
}
function webMarkDone(name, due, minutes) {
  LAST_SESSION_ = getSession_(); endSession_();
  return markDone(name, due, minutes || 0);
}

// ======================================================================
// 6. Study tools behind the website: practice log, focus log, flashcards, small saved settings.
//    Each lives in its own hidden tab of the sheet so it syncs across devices.
// ======================================================================
var CARD_INTERVALS = [0, 1, 3, 7, 14, 30];   // days until a card comes back, by box 1-5 (Leitner)

/** One entry point for the website. */
function webApi(name, args) {
  var fns = { start: startSession_, stop: stopSession_, replan: replanIfStale_,
              cards: getCards_, addCards: addCards_, grade: gradeCard_, delCard: deleteCard_,
              practice: addPractice_, practiceStats: practiceStats_, focus: logFocusWeb_,
              getKV: getKV_, setKV: setKV_, addEvent: addEvent_, myEvents: myEvents_, delEvent: delEvent_,
              dayPlan: dayPlan_, gymToggle: gymToggle_, setFinals: setFinals_, replanNow: replanNow_,
              saveSettings: saveSettings_ };
  if (!fns[name]) throw new Error('Unknown action: ' + name);
  return fns[name].apply(null, args || []);
}

// ---- Scheduler on the website: your events go on your own calendar, then everything re-plans. ----
function addEvent_(o) {
  function p(t) { return Utilities.parseDate(o.date + ' ' + t, TZ, 'yyyy-MM-dd HH:mm'); }
  var s = p(o.start), e = p(o.end);
  if (e <= s) e = new Date(e.getTime() + 86400000);              // ends after midnight
  var cal = CalendarApp.getDefaultCalendar(), made = [];
  var before = Math.max(0, Number(o.before) || 0), after = Math.max(0, Number(o.after) || 0);
  if (before) made.push(cal.createEvent('Drive to ' + o.title, new Date(s.getTime() - before * 60000), s));
  made.push(cal.createEvent(String(o.title), s, e));
  if (after) made.push(cal.createEvent('Drive home from ' + o.title, e, new Date(e.getTime() + after * 60000)));
  made.forEach(function (ev) { ev.setTag('deskEvent', '1'); });
  syncCalendar();
  return 'Added ' + o.title + '. Your plan is updated.';
}
/** Everything on one day (4 AM to 4 AM), for tapping a day in the week strip. */
function dayPlan_(key) {
  var from = at_(key, hm_('04:00')), to = at_(addDays_(key, 1), hm_('04:00')), out = [];
  var plannerCal = getCalendar_();
  plannerCal.getEvents(from, to).forEach(function (ev) {
    var done = ev.getTag('apDone') === '1';
    if (ev.getTag(PLANNER_TAG) !== '1' && !done) return;
    out.push({ title: ev.getTitle(), start: ev.getStartTime().getTime(), end: ev.getEndTime().getTime(),
               kind: done ? 'done' : (ev.getTag('apKind') || 'work'), mine: false });
  });
  CalendarApp.getAllOwnedCalendars().forEach(function (c) {
    if (c.getId() === plannerCal.getId()) return;
    c.getEvents(from, to).forEach(function (ev) {
      if (ev.isAllDayEvent()) return;
      out.push({ title: ev.getTitle(), start: ev.getStartTime().getTime(), end: ev.getEndTime().getTime(), kind: 'event', mine: true });
    });
  });
  out.sort(function (a, b) { return a.start - b.start; });
  return out;
}
function myEvents_() {
  var now = new Date(), out = [];
  CalendarApp.getDefaultCalendar().getEvents(new Date(now.getTime() - 3600000), new Date(now.getTime() + 14 * 86400000)).forEach(function (ev) {
    if (ev.getTag('deskEvent') === '1') out.push({ id: ev.getId(), title: ev.getTitle(), start: ev.getStartTime().getTime(), end: ev.getEndTime().getTime() });
  });
  return out;
}
function delEvent_(id) {
  var ev = CalendarApp.getDefaultCalendar().getEventById(id);
  if (ev && ev.getTag('deskEvent') === '1') ev.deleteEvent();    // only removes things added from the website
  syncCalendar();
  return true;
}

function deskSheet_(name, headers) {
  var ss = ss_(), sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name, ss.getSheets().length);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.hideSheet();
  }
  return sh;
}
function todayKey_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function weekKey_() {   // the Monday of this week
  var d = new Date(), dow = Number(Utilities.formatDate(d, TZ, 'u'));
  return Utilities.formatDate(new Date(d.getTime() - (dow - 1) * 86400000), TZ, 'yyyy-MM-dd');
}
function keyOf_(v) { return (v instanceof Date) ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v); }

// ---- flashcards ----
function cardsSheet_() { return deskSheet_('Flashcards', ['ID', 'DECK', 'FRONT', 'BACK', 'BOX', 'NEXT DUE', 'ADDED']); }
function getCards_() {
  var sh = cardsSheet_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 6).getValues().filter(function (r) { return r[0] !== ''; }).map(function (r) {
    return { id: String(r[0]), deck: String(r[1]), front: String(r[2]), back: String(r[3]), box: Number(r[4]) || 1, due: keyOf_(r[5]) };
  });
}
function addCards_(deck, list) {
  var sh = cardsSheet_(), today = todayKey_(), now = new Date();
  var rows = (list || []).filter(function (c) { return c && String(c[0]).trim(); }).map(function (c) {
    return [Utilities.getUuid().slice(0, 8), String(deck).trim() || 'General', String(c[0]).trim(), String(c[1] || '').trim(), 1, today, now];
  });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, 7).setValues(rows);
  return rows.length;
}
function findCardRow_(sh, id) {
  var n = sh.getLastRow() - 1; if (n < 1) return 0;
  var ids = sh.getRange(2, 1, n, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}
function gradeCard_(id, ok) {
  var sh = cardsSheet_(), row = findCardRow_(sh, id);
  if (!row) return null;
  var box = ok ? Math.min((Number(sh.getRange(row, 5).getValue()) || 1) + 1, 5) : 1;
  var due = Utilities.formatDate(new Date(Date.now() + CARD_INTERVALS[box] * 86400000), TZ, 'yyyy-MM-dd');
  sh.getRange(row, 5, 1, 2).setValues([[box, due]]);
  return { box: box, due: due };
}
function deleteCard_(id) {
  var sh = cardsSheet_(), row = findCardRow_(sh, id);
  if (row) sh.deleteRow(row);
  return !!row;
}

// ---- practice problems ----
function practiceSheet_() { return deskSheet_('Practice Log', ['WHEN', 'CLASS', 'TOPIC', 'RESULT', 'SECONDS']); }
function addPractice_(cls, topic, ok, secs) {
  practiceSheet_().appendRow([new Date(), cls, String(topic).trim() || 'General', ok ? 'Got it' : 'Missed', Math.round(secs || 0)]);
  return true;
}
function practiceStats_() {
  var sh = practiceSheet_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  var cutoff = Date.now() - 60 * 86400000, by = {};
  sh.getRange(2, 1, n, 5).getValues().forEach(function (r) {
    if (!(r[0] instanceof Date) || r[0].getTime() < cutoff) return;
    var k = r[1] + '|' + r[2];
    var o = by[k] || (by[k] = { cls: String(r[1]), topic: String(r[2]), n: 0, right: 0, secs: 0 });
    o.n++; if (r[3] === 'Got it') o.right++; o.secs += Number(r[4]) || 0;
  });
  return Object.keys(by).map(function (k) { var o = by[k]; o.pct = Math.round(100 * o.right / o.n); o.avg = Math.round(o.secs / o.n); return o; })
    .sort(function (a, b) { return a.pct - b.pct || b.n - a.n; });
}

// ---- focus log + stats ----
function focusSheet_() { return deskSheet_('Focus Log', ['WHEN', 'TASK', 'CLASS', 'MINUTES']); }
function logFocus_(minutes, task, cls) { focusSheet_().appendRow([new Date(), task || 'Focus session', cls || '', minutes]); }
function logFocusWeb_(minutes, label) { if (minutes > 0) logFocus_(Math.round(minutes), label || 'Focus session', ''); return true; }
function focusStats_() {
  var sh = focusSheet_(), n = sh.getLastRow() - 1, byDay = {};
  if (n > 0) sh.getRange(Math.max(2, n - 1500), 1, Math.min(n, 1500), 4).getValues().forEach(function (r) {
    if (r[0] instanceof Date) { var k = keyOf_(r[0]); byDay[k] = (byDay[k] || 0) + (Number(r[3]) || 0); }
  });
  var days = [], week = 0;
  for (var i = 6; i >= 0; i--) {
    var d = new Date(Date.now() - i * 86400000), k = keyOf_(d);
    days.push({ label: Utilities.formatDate(d, TZ, 'EEE'), min: byDay[k] || 0 });
    week += byDay[k] || 0;
  }
  var streak = 0;
  for (var j = (byDay[todayKey_()] ? 0 : 1); j < 400; j++) {
    if (byDay[keyOf_(new Date(Date.now() - j * 86400000))]) streak++; else break;
  }
  return { days: days, week: week, streak: streak };
}

// ---- small saved settings (weekly reset checklist, etc.) ----
function kvSheet_() { return deskSheet_('Desk Data', ['KEY', 'VALUE']); }
function getKV_(k) {
  var sh = kvSheet_(), n = sh.getLastRow() - 1; if (n < 1) return null;
  var v = sh.getRange(2, 1, n, 2).getValues();
  for (var i = 0; i < v.length; i++) if (v[i][0] === k) {
    var x = v[i][1];
    if (x instanceof Date) return dayKey_(x);                    // Sheets turns 2026-12-17 into a date on its own
    return x === '' ? null : String(x);
  }
  return null;
}
function setKV_(k, val) {
  var sh = kvSheet_(), n = sh.getLastRow() - 1;
  var keys = n > 0 ? sh.getRange(2, 1, n, 1).getValues() : [];
  var s = val === null ? '' : String(val);                       // saved as plain text so Sheets never turns it into a date
  for (var i = 0; i < keys.length; i++) if (keys[i][0] === k) { sh.getRange(i + 2, 2).setNumberFormat('@').setValue(s); return true; }
  sh.appendRow([k, '']); sh.getRange(sh.getLastRow(), 2).setNumberFormat('@').setValue(s);
  return true;
}

// ---- "I've started" sessions ----
var SESSION_MAX_HOURS = 5;   // a forgotten Start expires on its own
function getSession_() {
  try {
    var s = JSON.parse(getKV_('session') || 'null');
    if (s && s.task && Date.now() - s.start < SESSION_MAX_HOURS * 3600000) return s;
  } catch (e) {}
  return null;
}
function startSession_(taskKey) { setKV_('session', JSON.stringify({ task: taskKey, start: Date.now() })); syncCalendar(); return true; }
/** Leaves a permanent record on your calendar of what you actually worked on and when.
 *  These "✓" events aren't planner blocks, so re-planning never deletes them. */
var LAST_SESSION_ = null;
function recordDone_(name, cls, minutes, submittedOnly) {
  var end = new Date(), endMs = end.getTime();
  var startMs = endMs - Math.max(minutes, 15) * 60000;
  var s = LAST_SESSION_ || getSession_();
  if (minutes > 0 && s && s.task && String(s.task).indexOf(name + '|') === 0 && s.start < endMs) {
    startMs = Math.max(s.start, endMs - 5 * 3600000);
    if (endMs - startMs < minutes * 60000 * 0.5) startMs = endMs - minutes * 60000;   // started long after Start was pressed
  }
  // One record per assignment per day: fold in an earlier ✓ for it and the block you scheduled yourself.
  var cal = getCalendar_(), low = String(name).toLowerCase(), dayStart = at_(dayKey_(end), 0);
  var mins = minutes;
  cal.getEvents(dayStart, end).forEach(function (e) {
    if (e.getTag('apDone') !== '1' || e.getTitle().toLowerCase().indexOf(low) < 0) return;
    var m = /\((\d+) min\)/.exec(e.getTitle());
    if (submittedOnly) { mins = -1; return; }                       // already recorded: nothing to add
    if (m) mins += Number(m[1]);
    startMs = Math.min(startMs, e.getStartTime().getTime());
    e.deleteEvent();
  });
  if (low.length >= 4) CalendarApp.getAllOwnedCalendars().forEach(function (c) {
    if (c.getId() === cal.getId()) return;
    c.getEvents(dayStart, end).forEach(function (e) {
      if (e.isAllDayEvent() || e.getTitle().toLowerCase().indexOf(low) < 0) return;
      if (!(minutes > 0)) startMs = e.getStartTime().getTime();   // checked off with no time: use your block's time
      e.deleteEvent();
    });
  });
  if (mins < 0) return;
  var title = '\u2713 ' + (cls ? cls + ' \u00b7 ' : '') + name + (submittedOnly && !mins ? ' (done)' : ' (' + mins + ' min)');
  if (!(minutes > 0) && endMs - startMs > 3 * 3600000) startMs = endMs - 15 * 60000;
  var ev = cal.createEvent(title, new Date(startMs), end, { description: 'Done. Logged from your tracker / Study Desk.' });
  ev.setTag('apDone', '1');
  try { ev.setColor(CalendarApp.EventColor.GRAY); } catch (e) {}
}
function endSession_() { if (getKV_('session')) setKV_('session', null); }
function stopSession_() { endSession_(); syncCalendar(); return true; }

// ---- Follow-ups tab: who to reach out to next ----
function followUps_() {
  var ss = ss_(), sh = ss.getSheetByName(FOLLOWUP_SHEET), out = [], stz = ss.getSpreadsheetTimeZone();
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, Math.min(sh.getLastRow() - 1, 100), 6).getValues().forEach(function (r) {
    if (!r[0] || !(r[4] instanceof Date)) return;
    out.push({ name: String(r[0]), where: String(r[1]), how: String(r[2]), notes: String(r[3]),
               next: Utilities.formatDate(r[4], stz, 'yyyy-MM-dd'), step: String(r[5]) });
  });
  out.sort(function (a, b) { return a.next < b.next ? -1 : a.next > b.next ? 1 : 0; });
  return out;
}

// ---- Deadlines tab: big deadlines with a countdown ----
function deadlines_() {
  var ss = ss_(), sh = ss.getSheetByName(DEADLINES_SHEET), out = [], stz = ss.getSpreadsheetTimeZone();
  if (!sh || sh.getLastRow() < 2) return out;
  var today = todayKey_();
  sh.getRange(2, 1, Math.min(sh.getLastRow() - 1, 100), 4).getValues().forEach(function (r) {
    if (!r[0]) return;
    var key = r[1] instanceof Date ? Utilities.formatDate(r[1], stz, 'yyyy-MM-dd') : '';
    if (key && key < today) return;
    var days = key ? Math.round((at_(key, 720).getTime() - at_(today, 720).getTime()) / 86400000) : null;
    out.push({ what: String(r[0]), due: key ? Utilities.formatDate(r[1], stz, 'MMM d') : 'TBA', days: days,
               notes: String(r[2]), steps: String(r[3]) });
  });
  out.sort(function (a, b) { return (a.days === null ? 1e9 : a.days) - (b.days === null ? 1e9 : b.days); });
  return out;
}

function replanNow_() { syncCalendar(); return true; }

// ---- Finals mode ----
function finalsUntil_() { var v = getKV_('finalsUntil'); return v && v >= dayKey_(new Date()) ? v : null; }
function setFinals_(until) { setKV_('finalsUntil', until || ''); syncCalendar(); return true; }

// ---- Workout tracker: any past event whose title starts with CONFIG.GYM_WORD counts, plus days you tap on the website. ----
function gymStats_() {
  var now = new Date(), wk0 = weekKey_(), days = {}, goal = CONFIG.GYM_GOAL;
  var word = new RegExp('^\\s*' + String(CONFIG.GYM_WORD || 'gym').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
  CalendarApp.getAllOwnedCalendars().forEach(function (c) {
    c.getEvents(at_(addDays_(wk0, -7 * 12), 0), now).forEach(function (ev) {
      if (!ev.isAllDayEvent() && word.test(ev.getTitle())) days[dayKey_(ev.getStartTime())] = 1;
    });
  });
  var extra = JSON.parse(getKV_('gymLog') || '{}');
  for (var k in extra) { if (extra[k]) days[k] = 1; else delete days[k]; }
  var counts = [];
  for (var w = 0; w < 12; w++) {
    var ws = addDays_(wk0, -7 * w), n = 0;
    for (var d = 0; d < 7; d++) if (days[addDays_(ws, d)]) n++;
    counts.push(n);
  }
  var streak = 0;
  for (var i = 1; i < counts.length && counts[i] >= goal; i++) streak++;
  if (counts[0] >= goal) streak++;                                  // this week counts once you hit the goal
  var week = [];
  for (var j = 0; j < 7; j++) { var key = addDays_(wk0, j); week.push({ key: key, done: !!days[key] }); }
  return { goal: goal, week: counts[0], streak: streak, days: week };
}
function gymToggle_(key, on) {
  var x = JSON.parse(getKV_('gymLog') || '{}'); x[key] = on ? 1 : 0;
  setKV_('gymLog', JSON.stringify(x));
  return gymStats_();
}

/** Re-plans when the calendar is more than 10 minutes old (called when you open Study Desk). */
function replanIfStale_() {
  var last = Number(getKV_('lastPlan')) || 0;
  if (Date.now() - last < 10 * 60000) return false;
  syncCalendar();
  return true;
}
