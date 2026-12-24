
(function () {
    'use strict';

    var API = '/api';

    /* ---------- who may open which page ---------- */
    var BOOKERS = ['lecturer', 'course_rep', 'asst_course_rep'];
    var ACCESS = {
        'index.html': ['student', 'lecturer', 'course_rep', 'asst_course_rep'],
        'halls.html': ['student', 'lecturer', 'course_rep', 'asst_course_rep'],
        'timetable.html': ['student', 'lecturer', 'course_rep', 'asst_course_rep'],
        'map.html': ['student', 'lecturer', 'course_rep', 'asst_course_rep'],
        'profile.html': ['student', 'lecturer', 'course_rep', 'asst_course_rep', 'school_admin', 'platform_admin'],
        'course-rep-request.html': ['student'],
        'lecturer.html': BOOKERS,
        'lecturer-halls.html': BOOKERS,
        'new-booking.html': BOOKERS,
        'my-bookings.html': BOOKERS,
        'booking-confirmation.html': BOOKERS,
        'admin.html': ['school_admin'],
        'admin-halls.html': ['school_admin'],
        'admin-campus.html': ['school_admin'],
        'admin-academics.html': ['school_admin'],
        'admin-users.html': ['school_admin'],
        'admin-approvals.html': ['school_admin'],
        'admin-bookings.html': ['school_admin'],
        'admin-settings.html': ['school_admin'],
        'platform.html': ['platform_admin'],
        'platform-applications.html': ['platform_admin'],
        'platform-schools.html': ['platform_admin'],
        'platform-admins.html': ['platform_admin']
    };
    var HOME = {
        student: 'index.html',
        lecturer: 'lecturer.html',
        course_rep: 'lecturer.html',
        asst_course_rep: 'lecturer.html',
        school_admin: 'admin.html',
        platform_admin: 'platform.html'
    };

    /* ---------- small helpers ---------- */
    function $(id) { return document.getElementById(id); }
    function page() { return location.pathname.split('/').pop() || 'index.html'; }
    function text(id, value) { var e = $(id); if (e && value != null) e.textContent = value; }
    function show(el, on) { if (el) el.hidden = !on; }
    function initials(name) {
        return (name || '').split(/\s+/).filter(Boolean).slice(0, 2)
            .map(function (w) { return w[0].toUpperCase(); }).join('');
    }
    function el(tag, className, content) {
        var e = document.createElement(tag);
        if (className) e.className = className;
        if (content != null) e.textContent = content;
        return e;
    }
    function time12(iso) {
        return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    function param(name) { return new URLSearchParams(location.search).get(name); }

    function api(path, options) {
        if (window.LectureLinkDemo) {
            return window.LectureLinkDemo.request(path, options || {});
        }
        options = options || {};
        var headers = {};
        var body = options.body;
        if (body && !(body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
            body = JSON.stringify(body);
        }
        return fetch(API + path, {
            method: options.method || 'GET',
            headers: headers,
            body: body,
            credentials: 'same-origin'
        }).then(function (res) {
            if (res.status === 401) { var e = new Error('signed-out'); e.status = 401; throw e; }
            return res.json().catch(function () { return {}; }).then(function (data) {
                if (!res.ok) { var err = new Error(data.message || 'Something went wrong. Please try again.'); err.status = res.status; throw err; }
                return data;
            });
        });
    }

    function fillList(container, items, build) {
        if (!container || !items || !items.length) return;      /* keep the empty message */
        container.textContent = '';
        items.forEach(function (item) { container.appendChild(build(item)); });
    }

    function showError(form, message) {
        var box = form.querySelector('.form-error');
        if (!box) {
            box = el('p', 'form-error');
            form.appendChild(box);
        }
        box.textContent = message;
        box.hidden = false;
    }
    function clearError(form) {
        var box = form.querySelector('.form-error');
        if (box) box.hidden = true;
    }

    /* ---------- signed in or not ---------- */
    function applyUser(user) {
        var name = user.name || '';
        var ini = initials(name);

        /* top bar: profile chip in, Sign in button out */
        text('chip-initials', ini);
        text('chip-name', name);
        text('chip-status', user.verified ? 'Verified' : 'Not verified yet');
        show($('profile-chip'), true);
        show($('signin-btn'), false);

        /* side bar */
        text('school-name', user.school);
        text('campus-name', user.campus);
        text('user-initials', ini);
        text('user-name', name);
        text('user-level', [user.department, user.level].filter(Boolean).join(' · '));
        text('user-course', user.department);
        if ($('user-badge')) {
            $('user-badge').textContent = user.verified ? 'Verified' : '';
            show($('user-badge'), !!user.verified);
        }

        /* greeting and date */
        var hour = new Date().getHours();
        var part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
        text('greeting', part + ', ' + name.split(' ')[0]);
        text('today-date', new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }));

        /* course reps see a different label and can add more courses */
        if (user.role === 'course_rep' || user.role === 'asst_course_rep') {
            text('space-label', 'Course rep space');
            show($('add-course'), true);
        }

        /* profile page */
        text('profile-initials', ini);
        text('profile-name', name);
        text('profile-email', user.email);
        text('profile-matric', user.matric ? 'Matric no: ' + user.matric : (user.staffId ? 'Staff ID: ' + user.staffId : ''));
        text('rec-school', user.school);
        text('rec-campus', user.campus);
        text('rec-department', user.department);
        text('rec-level', user.level);
        text('rec-matric', user.matric || user.staffId);
        text('rec-status', user.verified ? 'Verified' : 'Waiting for verification');
        var roleLabel = document.querySelector('.identity .role-tag');
        if (roleLabel) roleLabel.textContent = (user.role || 'student').replace(/_/g, ' ');
        if ($('full-name')) $('full-name').value = name;
        if ($('profile-email-field')) $('profile-email-field').value = user.email || '';
        if ($('phone')) $('phone').value = user.phone || '';

        /* students can ask to become a course rep; others can't */
        show($('booking-access'), user.role === 'student');

        /* a banner when the account is waiting for the school */
        if (!user.verified && !document.querySelector('.unverified-banner')) {
            var banner = el('p', 'note unverified-banner',
                'Your account is waiting for your school to verify it. Some features stay locked until then.');
            var main = document.querySelector('.main');
            if (main) main.insertBefore(banner, main.firstChild);
        }
    }

    function guard(user) {
        if (window.LectureLinkDemo) return true;
        var allowed = ACCESS[page()];
        if (allowed && allowed.indexOf(user.role) === -1) {
            location.replace(HOME[user.role] || 'index.html');
            return false;
        }
        /* booking pages also need a verified account */
        if (allowed === BOOKERS && !user.verified) {
            location.replace(user.role === 'student' ? 'index.html' : 'profile.html');
            return false;
        }
        return true;
    }

    /* ---------- page fillers ---------- */
    function hallCard(h) {
        var card = el('article', 'hall');
        card.id = h.id;
        var img = el('div', 'hall-img');
        if (h.photo) img.style.backgroundImage = 'url("' + h.photo + '")';
        var body = el('div', 'hall-body');
        body.appendChild(el('h3', null, h.name));
        body.appendChild(el('p', 'muted', [h.building, h.capacity ? h.capacity + ' seats' : ''].filter(Boolean).join(' · ')));
        body.appendChild(el('span', 'status status-' + (h.status || 'confirmed'), h.status || 'Available'));
        var mapLink = el('a', 'link', 'View on campus map →');
        mapLink.href = 'map.html?hall=' + encodeURIComponent(h.id);
        body.appendChild(mapLink);
        card.appendChild(img);
        card.appendChild(body);
        return card;
    }

    function timetableEntry(l) {
        var row = el('article', 'entry');
        row.appendChild(el('div', 'thumb'));
        var t = el('div', 'time', time12(l.start));
        t.appendChild(el('span', null, '– ' + time12(l.end)));
        row.appendChild(t);
        var info = el('div');
        info.appendChild(el('h3', null, l.courseCode + ' · ' + l.courseName));
        info.appendChild(el('p', 'where', l.hall));
        row.appendChild(info);
        var actions = el('div', 'entry-actions');
        actions.appendChild(el('span', 'status status-' + (l.status || 'confirmed'), l.status || 'Confirmed'));
        if (l.hallId) {
            var mapLink = el('a', 'link', 'View on map');
            mapLink.href = 'map.html?hall=' + encodeURIComponent(l.hallId);
            actions.appendChild(mapLink);
        }
        row.appendChild(actions);
        return row;
    }

    function loadHalls() {
        var grid = $('hall-grid');
        if (!grid) return;
        var q = ['date', 'start', 'end'].map(function (k) { return k + '=' + encodeURIComponent(param(k) || ''); }).join('&');
        api('/halls?' + q).then(function (halls) { fillList(grid, halls, hallCard); }).catch(function () { });
        /* put the dates from the finder back into the boxes */
        ['date', 'start', 'end'].forEach(function (k) {
            var input = document.querySelector('.finder-form [name="' + k + '"]');
            if (input && param(k)) input.value = param(k);
        });
    }

    function loadTimetable() {
        if (page() === 'index.html') {
            api('/timetable?scope=today').then(function (items) {
                var list = document.querySelector('#today-classes .class-list');
                fillList(list, items, function (l) {
                    var li = el('li');
                    li.appendChild(el('time', null, time12(l.start)));
                    var d = el('div');
                    d.appendChild(el('strong', null, l.courseCode + ' · ' + l.courseName));
                    d.appendChild(el('span', null, l.hall));
                    li.appendChild(d);
                    return li;
                });
                if (items && items.length) {
                    var next = items[0];
                    var box = $('next-lecture');
                    if (box) {
                        var empty = box.querySelector('.empty');
                        if (empty) empty.textContent = next.courseCode + ' · ' + next.courseName + ' at ' + time12(next.start) + ', ' + next.hall;
                    }
                }
            }).catch(function () { });
        }
        if (page() === 'timetable.html') {
            api('/timetable?scope=week').then(function (items) {
                fillList($('timetable'), items, timetableEntry);
            }).catch(function () { });
        }
    }

    function loadBookings() {
        if (page() === 'my-bookings.html') {
            [['active', 'active-bookings'], ['extensions', 'extension-requests'], ['history', 'booking-history']]
                .forEach(function (pair) {
                    api('/bookings?tab=' + pair[0]).then(function (items) {
                        fillList($(pair[1]), items, timetableEntry);
                    }).catch(function () { });
                });
        }
        if (page() === 'lecturer.html') {
            api('/bookings?tab=active').then(function (items) {
                var box = $('active-bookings');
                if (box && items && items.length) {
                    var empty = box.querySelector('.empty');
                    var list = el('div', 'tab-panel');
                    list.style.display = 'flex';
                    items.forEach(function (b) { list.appendChild(timetableEntry(b)); });
                    if (empty) empty.replaceWith(list);
                }
                text('stat-active', items ? items.length : 0);
            }).catch(function () { });
        }
    }

    function loadSchools() {
        var list = $('school-list');
        var search = $('school-search');
        if (!list || !search) return;
        var next = param('next') === 'signup' ? 'sign-up.html' : 'signin.html';
        function render(q) {
            api('/schools?q=' + encodeURIComponent(q || '')).then(function (schools) {
                if (!schools.length && q) { list.textContent = ''; list.appendChild(el('p', 'empty', 'No school matches that search.')); return; }
                fillList(list, schools, function (s) {
                    var a = el('a', 'school-item');
                    a.href = next + '?school=' + encodeURIComponent(s.id);
                    a.appendChild(el('span', 'school-logo', s.initials || initials(s.name)));
                    var d = el('span');
                    d.appendChild(el('strong', null, s.name));
                    d.appendChild(el('span', null, s.location || ''));
                    a.appendChild(d);
                    return a;
                });
            }).catch(function () { });
        }
        var timer;
        search.addEventListener('input', function () {
            clearTimeout(timer);
            timer = setTimeout(function () { render(search.value.trim()); }, 250);
        });
        render('');
    }

    /* ---------- forms ---------- */
    function onSubmit(form, send, done) {
        if (!form) return;
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            clearError(form);
            var button = form.querySelector('[type="submit"]');
            if (button) button.disabled = true;
            send().then(done).catch(function (err) {
                showError(form, err.message);
            }).then(function () { if (button) button.disabled = false; });
        });
    }
    function value(form, name) { var f = form.elements[name]; return f ? f.value.trim() : ''; }

    function wireForms() {
        var p = page();
        var school = param('school');
        var form = document.querySelector('.auth form');

        if (p === 'signin.html') {
            onSubmit(form, function () {
                return api('/auth/login', { method: 'POST', body: { identifier: value(form, 'matric'), password: form.elements.password.value, school: school } });
            }, function () { location.href = 'index.html'; });
        }
        if (p === 'sign-up.html') {
            onSubmit(form, function () {
                return api('/auth/register', { method: 'POST', body: { name: value(form, 'name'), matric: value(form, 'matric'), email: value(form, 'email'), password: form.elements.password.value, school: school } });
            }, function () { location.href = 'index.html'; });
        }
        if (p === 'forgot-password.html') {
            onSubmit(form, function () {
                return api('/auth/forgot-password', { method: 'POST', body: { identifier: value(form, 'matric') } });
            }, function () { show($('reset-message'), true); });
        }
        if (p === 'lecturer-signup.html' || p === 'school-apply.html') {
            var endpoint = p === 'school-apply.html' ? '/school-applications' : '/auth/register-lecturer';
            onSubmit(form, function () {
                return api(endpoint, { method: 'POST', body: new FormData(form) });
            }, function () {
                form.reset();
                form.appendChild(el('p', 'note', 'Application received. We will email you once it has been reviewed.'));
            });
        }
        if (p === 'course-rep-request.html') {
            onSubmit($('request-form'), function () {
                return api('/course-rep-requests', { method: 'POST', body: new FormData($('request-form')) });
            }, function () {
                var s = $('request-status');
                s.textContent = 'Pending review';
                show(s, true);
            });
        }
        if (p === 'new-booking.html') {
            var bf = document.querySelector('.booking-form');
            onSubmit(bf, function () {
                var courses = Array.prototype.map.call(bf.querySelectorAll('.course-row'), function (row) {
                    var inputs = row.querySelectorAll('input');
                    return { code: inputs[0].value.trim(), name: inputs[1].value.trim() };
                });
                return api('/bookings', {
                    method: 'POST', body: {
                        hall: value(bf, 'hall'), department: value(bf, 'department'), level: value(bf, 'level'),
                        courses: courses, date: value(bf, 'date'), start: value(bf, 'start'), end: value(bf, 'end'),
                        purpose: value(bf, 'purpose'), notes: value(bf, 'notes')
                    }
                });
            }, function (b) { location.href = 'booking-confirmation.html?id=' + encodeURIComponent(b.id); });
        }

        /* sign out */
        document.querySelectorAll('a[href="signin.html"].btn-outline').forEach(function (a) {
            if (a.textContent.trim() !== 'Sign out') return;
            a.addEventListener('click', function (e) {
                e.preventDefault();
                api('/auth/logout', { method: 'POST' }).catch(function () { }).then(function () { location.href = 'select-school.html'; });
            });
        });

        /* course reps can add more course rows */
        var add = $('add-course');
        if (add) {
            add.addEventListener('click', function () {
                var row = document.querySelector('#course-list .course-row');
                var copy = row.cloneNode(true);
                copy.querySelectorAll('input').forEach(function (i) { i.value = ''; i.removeAttribute('id'); });
                copy.querySelectorAll('label').forEach(function (l) { l.removeAttribute('for'); });
                $('course-list').appendChild(copy);
            });
        }
    }

    /* ---------- start ---------- */
    document.addEventListener('DOMContentLoaded', function () {
        var p = page();
        wireForms();
        loadSchools();

        api('/me').then(function (user) {
            var onAuthPage = ['signin.html', 'sign-up.html', 'select-school.html', 'forgot-password.html'].indexOf(p) !== -1;
            if (onAuthPage) { location.replace(HOME[user.role] || 'index.html'); return; }
            if (!guard(user)) return;
            applyUser(user);
            loadHalls();
            loadTimetable();
            if (!window.LectureLinkDemo) loadBookings();
        }).catch(function (err) {
            if (err.status === 401 && ACCESS[p]) {
                /* signed out on a page that needs an account */
                location.replace('select-school.html');
            }
        });
    });
})();