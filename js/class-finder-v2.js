// Cal Strong Family Class Finder v2
// Reads live openings from iClassPro through /api/class-openings, then initialises the UI.
// If that is unavailable, classes are still listed, without a number of open spots.

(function() {
'use strict';

function toMin(t) {
  var m = t.match(/^(\d+):(\d+)(AM|PM)$/);
  var h = parseInt(m[1]), min = parseInt(m[2]), ap = m[3];
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

var BASE_URL = 'https://portal.iclasspro.com/csagymnastics/class-details/';
function classUrl(id) { return BASE_URL + id; }

// c.open: number = live openings, null = not known right now
function hasRoom(c) { return c.open === null || c.open > 0; }
function spotsText(c) {
  if (c.open === null) return 'See openings in portal';
  return c.open <= 3 ? '🔥 ' + c.open + ' left' : c.open + ' spots open';
}

var PROGRAMS = {
  'parent-tot-infant': {
    label: 'Parent & Tot', sublabel: 'Under 1.5 yrs',
    classes: [
    ]
  },
  'parent-tot': {
    label: 'Parent & Tot', sublabel: '1.5–3.5 yrs',
    classes: [
      { day:'Wed', time:'4:20PM–5:05PM',  start:toMin('4:20PM'),  end:toMin('5:05PM'),  open:null, classId:311, name:'Parent & Tot' },
      { day:'Thu', time:'4:00PM–4:45PM',  start:toMin('4:00PM'),  end:toMin('4:45PM'),  open:null, classId:423, name:'Parent & Tot' },
      { day:'Sat', time:'8:00AM–8:45AM',  start:toMin('8:00AM'),  end:toMin('8:45AM'),  open:null, classId:418, name:'Parent & Tot' },
      { day:'Sat', time:'8:50AM–9:35AM',  start:toMin('8:50AM'),  end:toMin('9:35AM'),  open:null, classId:420, name:'Parent & Tot' }
    ]
  },
  'kindergym-1': {
    label: 'KinderGym 1', sublabel: '3.5–4.5 yrs',
    classes: [
      { day:'Wed', time:'3:30PM–4:15PM',  start:toMin('3:30PM'),  end:toMin('4:15PM'),  open:null, classId:427, name:'KinderGym 1' },
      { day:'Thu', time:'4:50PM–5:35PM',  start:toMin('4:50PM'),  end:toMin('5:35PM'),  open:null, classId:414, name:'KinderGym 1' },
      { day:'Fri', time:'4:00PM–4:45PM',  start:toMin('4:00PM'),  end:toMin('4:45PM'),  open:null, classId:415, name:'KinderGym 1' },
      { day:'Sat', time:'8:00AM–8:45AM',  start:toMin('8:00AM'),  end:toMin('8:45AM'),  open:null, classId:417, name:'KinderGym 1' },
      { day:'Sat', time:'8:50AM–9:35AM',  start:toMin('8:50AM'),  end:toMin('9:35AM'),  open:null, classId:419, name:'KinderGym 1' }
    ]
  },
  'kindergym-2': {
    label: 'KinderGym 2', sublabel: '4.5–5.5 yrs',
    classes: [
      { day:'Tue', time:'4:00PM–4:45PM',  start:toMin('4:00PM'),  end:toMin('4:45PM'),  open:null, classId:411, name:'KinderGym 2' },
      { day:'Tue', time:'4:50PM–5:35PM',  start:toMin('4:50PM'),  end:toMin('5:35PM'),  open:null, classId:412, name:'KinderGym 2' },
      { day:'Thu', time:'4:00PM–4:45PM',  start:toMin('4:00PM'),  end:toMin('4:45PM'),  open:null, classId:413, name:'KinderGym 2' },
      { day:'Fri', time:'4:50PM–5:35PM',  start:toMin('4:50PM'),  end:toMin('5:35PM'),  open:null, classId:416, name:'KinderGym 2' },
      { day:'Sat', time:'10:40AM–11:25AM',start:toMin('10:40AM'), end:toMin('11:25AM'), open:null, classId:491, name:'KinderGym 2' }
    ]
  },
  'kindergym-3': {
    label: 'KinderGym 3', sublabel: '5.5–6.5 yrs',
    classes: [
      { day:'Tue', time:'5:00PM–5:45PM',  start:toMin('5:00PM'),  end:toMin('5:45PM'),  open:null, classId:481, name:'KinderGym 3' },
      { day:'Fri', time:'5:40PM–6:25PM',  start:toMin('5:40PM'),  end:toMin('6:25PM'),  open:null, classId:468, name:'KinderGym 3' }
    ]
  },
  'girls-beg': {
    label: 'Girls Gymnastics Lvl 1', sublabel: '5.5–8.5 yrs',
    classes: [
      { day:'Mon', time:'3:45PM–4:55PM',  start:toMin('3:45PM'),  end:toMin('4:55PM'),  open:null, classId:330, name:'Girls Level 1' },
      { day:'Mon', time:'5:00PM–6:10PM',  start:toMin('5:00PM'),  end:toMin('6:10PM'),  open:null, classId:331, name:'Girls Level 1' },
      { day:'Tue', time:'3:45PM–4:55PM',  start:toMin('3:45PM'),  end:toMin('4:55PM'),  open:null, classId:335, name:'Girls Level 1' },
      { day:'Tue', time:'5:00PM–6:10PM',  start:toMin('5:00PM'),  end:toMin('6:10PM'),  open:null, classId:305, name:'Girls Level 1' },
      { day:'Tue', time:'5:40PM–6:50PM',  start:toMin('5:40PM'),  end:toMin('6:50PM'),  open:null, classId:426, name:'Girls Level 1' },
      { day:'Wed', time:'3:30PM–4:40PM',  start:toMin('3:30PM'),  end:toMin('4:40PM'),  open:null, classId:340, name:'Girls Level 1' },
      { day:'Wed', time:'4:45PM–5:55PM',  start:toMin('4:45PM'),  end:toMin('5:55PM'),  open:null, classId:483, name:'Girls Level 1' },
      { day:'Wed', time:'6:15PM–7:25PM',  start:toMin('6:15PM'),  end:toMin('7:25PM'),  open:null, classId:446, name:'Girls Level 1' },
      { day:'Thu', time:'3:45PM–4:55PM',  start:toMin('3:45PM'),  end:toMin('4:55PM'),  open:null, classId:293, name:'Girls Level 1' },
      { day:'Thu', time:'5:45PM–6:55PM',  start:toMin('5:45PM'),  end:toMin('6:55PM'),  open:null, classId:294, name:'Girls Level 1' },
      { day:'Fri', time:'3:45PM–4:55PM',  start:toMin('3:45PM'),  end:toMin('4:55PM'),  open:null, classId:466, name:'Girls Level 1' },
      { day:'Sat', time:'8:00AM–9:10AM',  start:toMin('8:00AM'),  end:toMin('9:10AM'),  open:null, classId:356, name:'Girls Level 1' },
      { day:'Sat', time:'10:00AM–11:10AM',start:toMin('10:00AM'), end:toMin('11:10AM'), open:null, classId:357, name:'Girls Level 1' },
      { day:'Sat', time:'11:15AM–12:25PM',start:toMin('11:15AM'), end:toMin('12:25PM'), open:null, classId:358, name:'Girls Level 1' }
    ]
  },
  'girls-int': {
    label: 'Girls Gymnastics Lvl 2', sublabel: 'By evaluation (6+ yrs)',
    evalRequired: true,
    classes: [
      { day:'Tue', time:'5:00PM–6:10PM',  start:toMin('5:00PM'),  end:toMin('6:10PM'),  open:null, classId:368, name:'Girls Level 2' },
      { day:'Tue', time:'5:50PM–7:00PM',  start:toMin('5:50PM'),  end:toMin('7:00PM'),  open:null, classId:482, name:'Girls Level 2' },
      { day:'Wed', time:'4:45PM–5:55PM',  start:toMin('4:45PM'),  end:toMin('5:55PM'),  open:null, classId:342, name:'Girls Level 2' },
      { day:'Wed', time:'6:15PM–7:25PM',  start:toMin('6:15PM'),  end:toMin('7:25PM'),  open:null, classId:447, name:'Girls Level 2' },
      { day:'Thu', time:'4:00PM–5:10PM',  start:toMin('4:00PM'),  end:toMin('5:10PM'),  open:null, classId:425, name:'Girls Level 2' },
      { day:'Thu', time:'5:45PM–6:55PM',  start:toMin('5:45PM'),  end:toMin('6:55PM'),  open:null, classId:380, name:'Girls Level 2' },
      { day:'Fri', time:'3:45PM–4:55PM',  start:toMin('3:45PM'),  end:toMin('4:55PM'),  open:null, classId:478, name:'Girls Level 2' },
      { day:'Fri', time:'5:00PM–6:10PM',  start:toMin('5:00PM'),  end:toMin('6:10PM'),  open:null, classId:464, name:'Girls Level 2' },
      { day:'Sat', time:'9:00AM–10:10AM', start:toMin('9:00AM'),  end:toMin('10:10AM'), open:null, classId:442, name:'Girls Level 2' },
      { day:'Sat', time:'10:00AM–11:10AM',start:toMin('10:00AM'), end:toMin('11:10AM'), open:null, classId:359, name:'Girls Level 2' }
    ]
  },
  'boys-beg': {
    label: 'Boys Gymnastics Lvl 1', sublabel: '5.5–8.5 yrs',
    classes: [
      { day:'Mon', time:'3:45PM–4:55PM',  start:toMin('3:45PM'),  end:toMin('4:55PM'),  open:null, classId:329, name:'Boys Level 1' },
      { day:'Tue', time:'3:45PM–4:55PM',  start:toMin('3:45PM'),  end:toMin('4:55PM'),  open:null, classId:334, name:'Boys Level 1' },
      { day:'Thu', time:'4:00PM–5:10PM',  start:toMin('4:00PM'),  end:toMin('5:10PM'),  open:null, classId:475, name:'Boys Level 1' },
      { day:'Fri', time:'3:45PM–4:55PM',  start:toMin('3:45PM'),  end:toMin('4:55PM'),  open:null, classId:459, name:'Boys Level 1' },
      { day:'Sat', time:'8:00AM–9:10AM',  start:toMin('8:00AM'),  end:toMin('9:10AM'),  open:null, classId:441, name:'Boys Level 1' },
      { day:'Sat', time:'9:00AM–10:10AM', start:toMin('9:00AM'),  end:toMin('10:10AM'), open:null, classId:353, name:'Boys Level 1' },
      { day:'Sat', time:'11:15AM–12:25PM',start:toMin('11:15AM'), end:toMin('12:25PM'), open:null, classId:354, name:'Boys Level 1' }
    ]
  },
  'boys-int': {
    label: 'Boys Gymnastics Lvl 2', sublabel: 'By evaluation (6+ yrs)',
    evalRequired: true,
    classes: [
      { day:'Wed', time:'6:15PM–7:25PM',  start:toMin('6:15PM'),  end:toMin('7:25PM'),  open:null, classId:445, name:'Boys Level 2' },
      { day:'Fri', time:'5:00PM–6:10PM',  start:toMin('5:00PM'),  end:toMin('6:10PM'),  open:null, classId:460, name:'Boys Level 2' },
      { day:'Sat', time:'10:00AM–11:00AM',start:toMin('10:00AM'), end:toMin('11:00AM'), open:null, classId:490, name:'Boys Level 2' }
    ]
  },
  'boys-rec3': {
    label: 'Boys Gymnastics Lvl 3', sublabel: '8.5–14 yrs',
    evalRequired: true, inviteOnly: true,
    classes: [
      { day:'Thu', time:'5:30PM–7:00PM',  start:toMin('5:30PM'),  end:toMin('7:00PM'),  open:null, classId:345, name:'Boys Level 3' },
      { day:'Fri', time:'5:00PM–6:30PM',  start:toMin('5:00PM'),  end:toMin('6:30PM'),  open:null, classId:462, name:'Boys Level 3' },
      { day:'Sat', time:'11:15AM–12:45PM',start:toMin('11:15AM'), end:toMin('12:45PM'), open:null, classId:355, name:'Boys Level 3' }
    ]
  },
  'girls-rec3': {
    label: 'Girls Gymnastics Lvl 3', sublabel: '8.5–14 yrs',
    evalRequired: true, inviteOnly: true,
    classes: [
      { day:'Mon', time:'5:00PM–6:30PM',  start:toMin('5:00PM'),  end:toMin('6:30PM'),  open:null, classId:476, name:'Girls Level 3' },
      { day:'Thu', time:'4:00PM–5:30PM',  start:toMin('4:00PM'),  end:toMin('5:30PM'),  open:null, classId:471, name:'Girls Level 3' },
      { day:'Fri', time:'5:00PM–6:30PM',  start:toMin('5:00PM'),  end:toMin('6:30PM'),  open:null, classId:463, name:'Girls Level 3' }
    ]
  },
  'tumbling-beg': {
    label: 'Tumbling Cubs & Bears', sublabel: '5.5+ yrs',
    classes: [
      { day:'Tue', time:'4:00PM–5:00PM',  start:toMin('4:00PM'),  end:toMin('5:00PM'),  open:null, classId:480, name:'Tumbling Bears', evalRequired:true },
      { day:'Wed', time:'3:30PM–4:30PM',  start:toMin('3:30PM'),  end:toMin('4:30PM'),  open:null, classId:486, name:'Tumbling Bears', evalRequired:true },
      { day:'Sat', time:'9:00AM–10:00AM', start:toMin('9:00AM'),  end:toMin('10:00AM'), open:null, classId:488, name:'Tumbling Cubs' },
      { day:'Sat', time:'10:00AM–11:00AM',start:toMin('10:00AM'), end:toMin('11:00AM'), open:null, classId:366, name:'Tumbling Bears', evalRequired:true }
    ]
  },
  'tumbling-int': {
    label: 'Intermediate Tumbling', sublabel: '5.5+ yrs',
    evalRequired: true,
    classes: [
      { day:'Mon', time:'7:00PM–8:00PM',  start:toMin('7:00PM'),  end:toMin('8:00PM'),  open:null, classId:443, name:'Intermediate Tumbling' },
      { day:'Tue', time:'7:00PM–8:00PM',  start:toMin('7:00PM'),  end:toMin('8:00PM'),  open:null,  classId:444, name:'Intermediate Tumbling' },
      { day:'Thu', time:'7:00PM–8:00PM',  start:toMin('7:00PM'),  end:toMin('8:00PM'),  open:null,  classId:347, name:'Intermediate Tumbling' }
    ]
  },
  'tumbling-hs': {
    label: 'HS Cheer Tumbling', sublabel: '13+ yrs',
    evalRequired: true,
    classes: [
    ]
  }
};

var DAY_ORDER = ['Mon','Tue','Wed','Thu','Fri','Sat'];

var AGE_RANGES = [
  { label: 'Under 1.5 yrs', value: '0.5' },
  { label: '1.5 – 3.5 yrs', value: '2.5' },
  { label: '3.5 – 4.5 yrs', value: '4.0' },
  { label: '4.5 – 5.5 yrs', value: '5.0' },
  { label: '5.5 – 6.5 yrs', value: '6.0' },
  { label: '6.5 – 8.5 yrs', value: '7'   },
  { label: '8.5 – 12 yrs',  value: '10'  },
  { label: '12+ yrs',        value: '13'  }
];

function assignProgram(age, gender, programType) {
  age = parseFloat(age);
  if (!age || age < 1.5) return 'parent-tot-infant';
  if (age < 3.5) return 'parent-tot';
  if (age < 4.5) return 'kindergym-1';
  if (age < 5.5) return 'kindergym-2';
  if (age < 6.5) return 'kindergym-3';
  if (programType === 'tumbling-beg') return 'tumbling-beg';
  if (programType === 'tumbling-int') return 'tumbling-int';
  if (programType === 'rec3') return gender === 'boy' ? 'boys-rec3' : 'girls-rec3';
  if (age <= 8.5) return gender === 'boy' ? 'boys-beg' : 'girls-beg';
  if (age <= 12)  return gender === 'boy' ? 'boys-int' : 'girls-int';
  return 'tumbling-int';
}

var kids = [];
var nextId = 1;
var dotClasses = ['dot-1','dot-2','dot-3','dot-4'];
var dotStyles  = ['background:#00FF00;color:black','background:#9b59b6;color:white','background:#f5c842;color:black','background:#cc44ff;color:white'];

function cfAddKid() {
  if (kids.length >= 4) return;
  kids.push({ id: nextId++, ageVal: '', gender: 'girl', programType: 'gym' });
  cfRenderKids();
}
function cfRemoveKid(id) {
  kids = kids.filter(function(k){ return k.id !== id; });
  cfRenderKids();
}
function cfUpdateKid(id, field, value) {
  var k = kids.find(function(k){ return k.id === id; });
  if (k) { k[field] = value; cfRenderKids(); }
}

function showsProgramPicker(ageVal) {
  return ageVal === '7' || ageVal === '10' || ageVal === '13';
}

function cfRenderKids() {
  var c = document.getElementById('cf-kids-container');
  if (!c) return;

  c.innerHTML = kids.map(function(k, i){
    var ageOptions = AGE_RANGES.map(function(r){
      return '<option value="' + r.value + '"' + (k.ageVal === r.value ? ' selected' : '') + '>' + r.label + '</option>';
    }).join('');
    return '<div class="kid-row" id="cfkid-' + k.id + '">' +
      '<div class="kid-number ' + dotClasses[i] + '">' + (i+1) + '</div>' +
      '<div><label>Age Range</label><select onchange="cfUpdateKid(' + k.id + ',\'ageVal\',this.value)">' +
        '<option value="">Select age...</option>' + ageOptions +
      '</select></div>' +
      '<div><label>Gender</label><select onchange="cfUpdateKid(' + k.id + ',\'gender\',this.value)">' +
        '<option value="girl"' + (k.gender==='girl'?' selected':'') + '>Girl</option>' +
        '<option value="boy"'  + (k.gender==='boy' ?' selected':'') + '>Boy</option>' +
      '</select></div>' +
      (kids.length > 1 ? '<button class="remove-kid" onclick="cfRemoveKid(' + k.id + ')" title="Remove">×</button>' : '<div></div>') +
      (showsProgramPicker(k.ageVal) ?
        '<div class="program-tag program-picker" id="cfptag-' + k.id + '">' +
          '<label>Program Type</label>' +
          '<select class="program-type-select" onchange="cfUpdateKid(' + k.id + ',\'programType\',this.value)">' +
            '<option value="gym"'          + ((!k.programType || k.programType==='gym')       ?' selected':'') + '>Gymnastics</option>' +
            '<option value="rec3"'         + (k.programType==='rec3'         ?' selected':'') + '>Gymnastics Lvl 3+</option>' +
            '<option value="tumbling-beg"' + (k.programType==='tumbling-beg' ?' selected':'') + '>Tumbling – Beg</option>' +
            '<option value="tumbling-int"' + (k.programType==='tumbling-int' ?' selected':'') + '>Tumbling – Int</option>' +
          '</select>' +
        '</div>' :
        '<div class="program-tag" id="cfptag-' + k.id + '"></div>') +
    '</div>';
  }).join('');

  var addBtn = document.getElementById('cf-add-kid-btn');
  if (addBtn) addBtn.style.display = kids.length >= 4 ? 'none' : 'block';
  cfRenderProgramTags();
}

function cfRenderProgramTags() {
  kids.forEach(function(k){
    if (showsProgramPicker(k.ageVal)) return; // select rendered inline for 5.5+ ages
    var el = document.getElementById('cfptag-' + k.id);
    if (!el) return;
    if (!k.ageVal) { el.textContent = ''; return; }
    var pid = assignProgram(k.ageVal, k.gender, k.programType);
    var prog = PROGRAMS[pid];
    el.textContent = '→ ' + prog.label + ' · ' + prog.sublabel;
  });
}

function scoreOverlap(slots) {
  var minStart = Math.min.apply(null, slots.map(function(s){ return s.start; }));
  var maxEnd   = Math.max.apply(null, slots.map(function(s){ return s.end; }));
  var span     = maxEnd - minStart;
  var hasOverlap = false;
  for (var i = 0; i < slots.length; i++) {
    for (var j = i+1; j < slots.length; j++) {
      if (slots[i].start < slots[j].end && slots[j].start < slots[i].end) hasOverlap = true;
    }
  }
  var sorted = slots.slice().sort(function(a,b){ return a.start - b.start; });
  var maxGap = 0;
  for (var k = 1; k < sorted.length; k++) {
    var gap = sorted[k].start - sorted[k-1].end;
    if (gap > maxGap) maxGap = gap;
  }
  var type = hasOverlap ? 'same' : (maxGap <= 30 ? 'close' : 'split');
  return { type: type, gapMin: maxGap, spanMin: span };
}

function fmtDuration(min) {
  if (min < 60) return min + ' min';
  var h = Math.floor(min/60), m = min % 60;
  return h + 'h' + (m ? ' ' + m + 'm' : '');
}

function cartesian(arrays) {
  return arrays.reduce(function(acc, arr){
    var res = [];
    acc.forEach(function(a){ arr.forEach(function(b){ res.push(a.concat([b])); }); });
    return res;
  }, [[]]);
}

function dayFull(d) {
  return {Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday'}[d]||d;
}

function getAlsoAvailable(validKids) {
  if (!validKids || validKids.length === 0) return [];
  var age = parseFloat(validKids[0].ageVal);
  if (age < 5.5) return [];
  var gender = validKids[0].gender;
  var primaryPid = assignProgram(validKids[0].ageVal, gender, validKids[0].programType);
  var gymProgs = gender === 'boy'
    ? ['boys-beg', 'boys-int', 'boys-rec3']
    : ['girls-beg', 'girls-int', 'girls-rec3'];
  var all = gymProgs.concat(['tumbling-beg', 'tumbling-int']);
  return all.filter(function(pid) { return pid !== primaryPid && PROGRAMS[pid].classes.length > 0; });
}

function renderAlsoAvailable(validKids) {
  var pids = getAlsoAvailable(validKids);
  if (pids.length === 0) return '';

  var html = '<div class="also-available">';
  html += '<div class="also-available-header">More Programs Available</div>';
  html += '<p class="also-available-intro">Skill-based programs require an evaluation before enrollment. Athletes who are ready can be placed above their age group.</p>';

  pids.forEach(function(pid) {
    var prog = PROGRAMS[pid];
    var badge = (prog.evalRequired || prog.inviteOnly)
      ? '<span class="avail-badge eval-badge">EVAL REQUIRED</span>'
      : '<span class="avail-badge open-badge">OPEN ENROLLMENT</span>';

    var openClasses = prog.classes.filter(hasRoom);

    // For mixed programs (tumbling-beg), split eval vs open
    var evalClasses = openClasses.filter(function(c) { return c.evalRequired; });
    var enrollClasses = openClasses.filter(function(c) { return !c.evalRequired; });
    var isMixed = pid === 'tumbling-beg';

    html += '<div class="avail-program-card">';
    html += '<div class="avail-program-header"><div class="avail-program-info">';
    html += '<div class="avail-program-name">' + prog.label + '</div>';
    html += '<div class="avail-program-ages">' + prog.sublabel + '</div>';
    html += '</div>' + badge + '</div>';

    if (prog.evalRequired || isMixed) {
      html += '<div class="avail-eval-note">Contact us to schedule a skills evaluation: <a href="tel:9254190765" style="color:var(--green)">(925) 419-0765</a></div>';
    }

    function renderClassRows(classes, requiresEval) {
      if (classes.length === 0) return '';
      var rows = '';
      classes.forEach(function(c) {
        var spots = spotsText(c);
        var btn = requiresEval
          ? '<a href="' + classUrl(c.classId) + '" class="avail-enroll-btn eval-btn">Request Eval ↗</a>'
          : '<a href="' + classUrl(c.classId) + '" class="avail-enroll-btn">Enroll ↗</a>';
        rows += '<div class="avail-class-row">';
        rows += '<div class="avail-class-time">' + dayFull(c.day) + ' · ' + c.time + '</div>';
        rows += '<div class="avail-class-meta"><span class="avail-spots">' + spots + '</span> · ' + c.name + '</div>';
        rows += btn;
        rows += '</div>';
      });
      return rows;
    }

    if (isMixed) {
      if (enrollClasses.length > 0) {
        html += '<div class="avail-subsection-label">Open Enrollment</div>';
        html += renderClassRows(enrollClasses, false);
      }
      if (evalClasses.length > 0) {
        html += '<div class="avail-subsection-label" style="color:var(--gold)">Eval Required</div>';
        html += renderClassRows(evalClasses, true);
      }
    } else {
      html += renderClassRows(openClasses, prog.evalRequired);
    }

    if (openClasses.length === 0) {
      html += '<div class="avail-no-openings">All classes full — <a href="' + classUrl(prog.classes[0] && prog.classes[0].classId) + '" style="color:var(--green)">join the waitlist ↗</a></div>';
    }

    html += '</div>';
  });

  html += '</div>';
  return html;
}

function renderClassRow(c, requiresEval) {
  var spots = spotsText(c);
  var btn = requiresEval
    ? '<a href="' + classUrl(c.classId) + '" class="avail-enroll-btn eval-btn">Request Eval ↗</a>'
    : '<a href="' + classUrl(c.classId) + '" class="avail-enroll-btn">Enroll ↗</a>';
  return '<div class="avail-class-row">' +
    '<div class="avail-class-time">' + dayFull(c.day) + ' · ' + c.time + '</div>' +
    '<div class="avail-class-meta"><span class="avail-spots">' + spots + '</span> · ' + c.name + '</div>' +
    btn + '</div>';
}

function getProgramsForAge(ageVal, gender) {
  var gymBeg = gender === 'boy' ? 'boys-beg' : 'girls-beg';
  var gymInt = gender === 'boy' ? 'boys-int' : 'girls-int';
  var gymAdv = gender === 'boy' ? 'boys-rec3' : 'girls-rec3';
  if (ageVal === '0.5') return ['parent-tot-infant'];
  if (ageVal === '2.5') return ['parent-tot'];
  if (ageVal === '4.0') return ['kindergym-1'];
  if (ageVal === '5.0') return ['kindergym-2'];
  if (ageVal === '6.0') return ['kindergym-3'];
  // 6.5–8.5: Rec 1, Rec 2 (eval), Tumbling Cubs/Bears (cubs open / bears eval), Int Tumbling (eval)
  if (ageVal === '7')  return [gymBeg, gymInt, 'tumbling-beg', 'tumbling-int'];
  // 8.5–12: all rec levels + all tumbling
  if (ageVal === '10') return [gymBeg, gymInt, gymAdv, 'tumbling-beg', 'tumbling-int'];
  // 13+: all + HS Cheer Tumbling
  if (ageVal === '13') return [gymBeg, gymInt, gymAdv, 'tumbling-beg', 'tumbling-int', 'tumbling-hs'];
  return [gymBeg, gymInt, 'tumbling-beg', 'tumbling-int'];
}

function renderAllPrograms(gender, primaryPid, ageVal) {
  var el = document.getElementById('cf-results');
  var content = document.getElementById('cf-results-content');
  el.style.display = 'block';
  document.getElementById('cf-discount-banner').classList.toggle('visible', false);
  document.getElementById('cf-writedown-reminder').classList.toggle('visible', true);

  var allProgs = getProgramsForAge(ageVal, gender).filter(function(pid) { return PROGRAMS[pid].classes.length > 0; });

  var html = '';
  allProgs.forEach(function(pid) {
    var prog = PROGRAMS[pid];
    var isPrimary = pid === primaryPid;
    var needsEval = prog.evalRequired || prog.inviteOnly;
    var badge = needsEval
      ? '<span class="avail-badge eval-badge">EVAL REQUIRED</span>'
      : '<span class="avail-badge open-badge">OPEN ENROLLMENT</span>';

    var openClasses = prog.classes.filter(hasRoom);

    html += '<div class="avail-program-card' + (isPrimary ? ' primary-program' : '') + '">';
    html += '<div class="avail-program-header"><div class="avail-program-info">';
    html += '<div class="avail-program-name">' + prog.label +
      (isPrimary ? ' <span style="font-size:.65rem;background:var(--green);color:#fff;padding:2px 8px;border-radius:4px;margin-left:8px;vertical-align:middle">✓ Age Match</span>' : '') +
      '</div>';
    html += '<div class="avail-program-ages">' + prog.sublabel + '</div>';
    html += '</div>' + badge + '</div>';

    if (needsEval) {
      html += '<div class="avail-eval-note">Contact us to schedule a skills evaluation: <a href="tel:9254190765" style="color:var(--green)">(925) 419-0765</a></div>';
    }

    if (openClasses.length === 0) {
      html += '<div class="avail-no-openings">All classes full — <a href="' + classUrl(prog.classes[0] && prog.classes[0].classId) + '" style="color:var(--green)">join the waitlist ↗</a></div>';
    } else if (pid === 'tumbling-beg') {
      var evalC = openClasses.filter(function(c) { return c.evalRequired; });
      var openC = openClasses.filter(function(c) { return !c.evalRequired; });
      if (openC.length > 0) {
        if (evalC.length > 0) html += '<div class="avail-subsection-label">Open Enrollment</div>';
        openC.forEach(function(c) { html += renderClassRow(c, false); });
      }
      if (evalC.length > 0) {
        html += '<div class="avail-subsection-label" style="color:var(--gold)">Eval Required</div>';
        evalC.forEach(function(c) { html += renderClassRow(c, true); });
      }
    } else {
      openClasses.forEach(function(c) { html += renderClassRow(c, needsEval); });
    }

    html += '</div>';
  });

  if (!html) {
    html = '<div class="no-results"><p>No classes are listed for this age right now. <a href="/pages/contact" style="color:var(--green)">Contact us</a> and we\'ll help you find a spot.</p></div>';
  }

  content.innerHTML = html;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cfFindCombos() {
  var valid = kids.filter(function(k){ return k.ageVal !== ''; });
  if (valid.length === 0) return;

  // Single kid: show all programs as sections with eval badges
  if (valid.length === 1) {
    var k = valid[0];
    var primaryPid = assignProgram(k.ageVal, k.gender, k.programType);
    renderAllPrograms(k.gender, primaryPid, k.ageVal);
    return;
  }

  var progIds = valid.map(function(k){ return assignProgram(k.ageVal, k.gender, k.programType); });
  var byDay = {};
  DAY_ORDER.forEach(function(d){ byDay[d] = []; });
  DAY_ORDER.forEach(function(day){
    var kidsOnDay = progIds.map(function(pid){
      return PROGRAMS[pid].classes.filter(function(c){ return c.day === day && hasRoom(c); });
    });
    if (kidsOnDay.some(function(arr){ return arr.length === 0; })) return;
    var combos = cartesian(kidsOnDay);
    combos.forEach(function(combo){
      byDay[day].push({ slots: combo, score: scoreOverlap(combo) });
    });
    byDay[day].sort(function(a,b){
      var order = {same:0,close:1,split:2};
      if (order[a.score.type] !== order[b.score.type]) return order[a.score.type] - order[b.score.type];
      var aOpen = a.slots.reduce(function(s,sl){ return s+(sl.open||0); }, 0);
      var bOpen = b.slots.reduce(function(s,sl){ return s+(sl.open||0); }, 0);
      if (bOpen !== aOpen) return bOpen - aOpen;
      return a.score.spanMin - b.score.spanMin;
    });
  });
  cfRenderResults(valid, progIds, byDay);
}

function cfRenderResults(validKids, progIds, byDay) {
  var el = document.getElementById('cf-results');
  var content = document.getElementById('cf-results-content');
  el.style.display = 'block';
  var multiKid = validKids.length >= 2;
  document.getElementById('cf-discount-banner').classList.toggle('visible', multiKid);
  document.getElementById('cf-writedown-reminder').classList.toggle('visible', true);

  var html = '';
  var firstBestDone = false;
  var totalCombos = 0;

  DAY_ORDER.forEach(function(day){
    var combos = byDay[day];
    if (!combos || combos.length === 0) return;
    totalCombos += combos.length;
    html += '<div class="day-group"><div class="day-label">' + dayFull(day) + '</div>';

    var primaryCombos = combos.filter(function(c){ return c.score.type !== 'split'; });
    var splitCombos   = combos.filter(function(c){ return c.score.type === 'split'; });

    function renderCombo(combo) {
      var isBest = !firstBestDone && combo.score.type !== 'split';
      if (isBest) firstBestDone = true;
      var overlapLabel = { same:'⚡ Same time', close:'↔ Back-to-back', split:'📅 Same day' }[combo.score.type];
      var overlapClass = 'overlap-' + combo.score.type;
      var timeDetail = '';
      if (combo.score.gapMin > 30) {
        timeDetail = '<div class="time-detail gap-warn">⚠ ' + fmtDuration(combo.score.gapMin) + ' gap</div>';
      } else if (combo.score.spanMin > 0) {
        timeDetail = '<div class="time-detail">' + fmtDuration(combo.score.spanMin) + ' total</div>';
      }
      return '<div class="combo-card' + (isBest ? ' best-match' : '') + '">' +
        '<div class="combo-kids">' +
        validKids.map(function(k, i){
          var sl = combo.slots[i];
          var spotBadge = (sl.open > 0 && sl.open <= 3) ? '<span class="spot-badge">🔥 Filling Fast</span>' : '';
          return '<div class="combo-kid-row">' +
            '<div class="kid-dot-sm ' + dotClasses[i] + '" style="' + dotStyles[i] + '">' + (i+1) + '</div>' +
            '<div class="kid-row-info"><span class="kid-time">' + sl.time + '</span>' +
            '<span class="kid-program"> · ' + (sl.name || PROGRAMS[progIds[i]].label) + '</span>' +
            spotBadge + '</div>' +
            '<a href="' + classUrl(sl.classId) + '" class="slot-enroll-btn">Enroll ↗</a>' +
          '</div>';
        }).join('') +
        '</div>' +
        '<span class="best-badge">BEST</span>' +
        '<div class="overlap-info">' +
          '<div class="overlap-badge ' + overlapClass + '">' + overlapLabel + '</div>' +
          timeDetail +
        '</div>' +
      '</div>';
    }

    primaryCombos.forEach(function(combo){ html += renderCombo(combo); });

    if (splitCombos.length > 0) {
      var visibleSplit = splitCombos.slice(0, 2);
      var hiddenSplit  = splitCombos.slice(2);
      var groupId = 'cfsplit-' + day;
      visibleSplit.forEach(function(combo){ html += renderCombo(combo); });
      if (hiddenSplit.length > 0) {
        html += '<div class="hidden-combos" id="' + groupId + '">';
        hiddenSplit.forEach(function(combo){ html += renderCombo(combo); });
        html += '</div>';
        html += '<button class="show-more-btn" onclick="cfToggleMore(\'' + groupId + '\',this)">' +
          '+ Show ' + hiddenSplit.length + ' more ' + dayFull(day) + ' option' + (hiddenSplit.length > 1 ? 's' : '') +
        '</button>';
      }
    }
    html += '</div>';
  });

  if (totalCombos === 0) {
    html = '<div class="no-results"><div style="font-size:32px">🤔</div><p>No same-day combinations found. Call us at <strong style="color:#fff">(925) 419-0765</strong> and we\'ll help build a custom schedule!</p></div>';
  }

  // Waitlist section
  var fullSlots = [];
  progIds.forEach(function(pid){
    var prog = PROGRAMS[pid];
    prog.classes.filter(function(c){ return c.open === 0; }).forEach(function(c){
      fullSlots.push({ pid:pid, day:c.day, time:c.time, label:prog.label, sublabel:prog.sublabel, classId:c.classId, name:c.name });
    });
  });
  var seenMap = {};
  fullSlots = fullSlots.filter(function(s){
    var key = s.pid + s.day + s.time;
    if (seenMap[key]) return false;
    seenMap[key] = true;
    return true;
  });
  fullSlots.sort(function(a,b){
    if (a.label !== b.label) return a.label < b.label ? -1 : 1;
    return DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day);
  });

  if (fullSlots.length > 0) {
    var grouped = {};
    fullSlots.forEach(function(s){
      var key = (s.name || s.label) + ' · ' + s.sublabel;
      if (!grouped[key]) grouped[key] = { slots:[] };
      grouped[key].slots.push(s);
    });
    html += '<div class="waitlist-section">' +
      '<button class="waitlist-toggle" onclick="cfToggleWaitlist(this)">' +
        '<span>📋 Classes at Capacity — Waitlist Available (' + fullSlots.length + ')</span>' +
        '<span class="waitlist-toggle-arrow">▼</span>' +
      '</button>' +
      '<div class="waitlist-body" id="cf-waitlist-body">' +
        '<p class="waitlist-intro">These classes are currently full. Join the waitlist and we\'ll contact you when a spot opens up.</p>';
    Object.keys(grouped).forEach(function(groupKey){
      var g = grouped[groupKey];
      html += '<div class="waitlist-group"><div class="waitlist-group-label">' + groupKey + '</div>';
      g.slots.forEach(function(s){
        html += '<div class="waitlist-slot">' +
          '<div><span class="waitlist-slot-time">' + s.time + '</span>' +
          '<span class="waitlist-slot-day">' + dayFull(s.day) + '</span></div>' +
          '<span class="full-badge">FULL</span>' +
          '<a href="' + classUrl(s.classId) + '" class="waitlist-btn">Join Waitlist ↗</a>' +
        '</div>';
      });
      html += '</div>';
    });
    html += '</div></div>';
  }

  // Platinum upsell
  html += '<div class="platinum-upsell">' +
    '<div class="platinum-header">' +
      '<div class="platinum-badge">MOST POPULAR</div>' +
      '<div class="platinum-title">Upgrade to Platinum — Twice the Progress</div>' +
    '</div>' +
    '<div class="platinum-body">' +
      'Kickoff gets your athlete in the gym once a week. <strong>Platinum doubles that</strong> — 2 classes per week, priority registration, quarterly skill evaluations, and progress tracking. Serious athletes move faster with Platinum.' +
    '</div>' +
    '<div class="platinum-tiers">' +
      '<div class="plat-tier"><div class="plat-tier-name">KinderGym</div><div class="plat-tier-price">$165<span>/mo</span></div><div class="plat-upgrade-badge">~$19/class vs ~$29 single</div><div class="plat-tier-note">2 classes/week · Ages 1–5.5</div></div>' +
      '<div class="plat-tier"><div class="plat-tier-name">Rec Lvl 1-2 / Tumbling</div><div class="plat-tier-price">$185<span>/mo</span></div><div class="plat-upgrade-badge">~$21/class vs ~$34 single</div><div class="plat-tier-note">2 classes/week · Ages 5.5+</div></div>' +
      '<div class="plat-tier"><div class="plat-tier-name">Rec Level 3</div><div class="plat-tier-price">$199<span>/mo</span></div><div class="plat-upgrade-badge">~$23/class vs ~$39 single</div><div class="plat-tier-note">2 classes/week · Ages 5.5+</div></div>' +
    '</div>' +
    '<a href="/pages/membership-tiers" class="platinum-cta">See All Membership Tiers ↗</a>' +
  '</div>';

  content.innerHTML = html;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cfToggleWaitlist(btn) {
  var body = document.getElementById('cf-waitlist-body');
  if (!body) return;
  var open = body.classList.toggle('visible');
  btn.classList.toggle('open', open);
}

function cfToggleMore(groupId, btn) {
  var el = document.getElementById(groupId);
  if (!el) return;
  var expanded = el.classList.toggle('expanded');
  if (expanded) btn.textContent = '− Show fewer options';
}

// Expose to global scope so onclick handlers work
window.cfAddKid = cfAddKid;
window.cfRemoveKid = cfRemoveKid;
window.cfUpdateKid = cfUpdateKid;
window.cfFindCombos = cfFindCombos;
window.cfToggleWaitlist = cfToggleWaitlist;
window.cfToggleMore = cfToggleMore;

// Match the list to iClassPro: openings, day and time, and drop classes no longer offered
function applyLive(data) {
  if (!data || !data.data || !data.data.length || data.totalRecords > data.data.length) return;
  var live = {};
  data.data.forEach(function(c){ live[c.id] = c; });
  Object.keys(PROGRAMS).forEach(function(pid){
    PROGRAMS[pid].classes = PROGRAMS[pid].classes.filter(function(c){
      var l = live[c.classId];
      if (!l) return false;
      c.open = typeof l.openings === 'number' ? l.openings : null;
      var t = l.schedule && l.schedule[0];
      if (t && DAY_ORDER.indexOf(t.dayName) !== -1 && /^\d+:\d+(AM|PM)$/.test(t.startTime) && /^\d+:\d+(AM|PM)$/.test(t.endTime)) {
        c.day = t.dayName;
        c.start = toMin(t.startTime);
        c.end = toMin(t.endTime);
        c.time = t.startTime + '–' + t.endTime;
      }
      return true;
    });
  });
}

function init() {
  // Start the form right away; results pick up live data as soon as it arrives
  cfAddKid();
  cfAddKid();
  fetch('/api/class-openings')
    .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(applyLive)
    .catch(function(){});
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

})();
