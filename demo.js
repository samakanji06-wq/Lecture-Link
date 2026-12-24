(function () {
    'use strict';

    var KEY = 'lecturelink-browser-demo-v1';
    var ROLES = [
        ['student', 'Student'],
        ['lecturer', 'Lecturer'],
        ['course_rep', 'Course representative'],
        ['school_admin', 'School administrator'],
        ['platform_admin', 'Platform administrator']
    ];

    function freshState() {
        return {
            signedOut: false,
            user: {
                name: 'Demo Student',
                email: 'student@example.test',
                matric: 'DEMO-001',
                phone: '',
                school: 'Lecture Link Demo School',
                campus: '',
                department: 'Computer Science',
                level: '200 Level',
                role: 'student',
                verified: true
            },
            schools: [{ id: 'demo-school', name: 'Lecture Link Demo School', location: 'Browser-only demo' }],
            campuses: [],
            buildings: [],
            halls: [],
            departments: ['Computer Science'],
            levels: ['200 Level'],
            bookings: [],
            users: [],
            admins: [],
            applications: [],
            policy: {
                'auto-lectures': true,
                'approve-events': true,
                'approve-exams': true,
                'approve-meetings': false,
                'approve-other': false,
                'pending-holds': true,
                deadline: '',
                'max-hours': ''
            }
        };
    }

    function read() {
        try {
            var value = localStorage.getItem(KEY);
            return value ? JSON.parse(value) : freshState();
        } catch (error) {
            console.error('Unable to read the browser demo data.', error);
            return freshState();
        }
    }

    var state = read();

    function renderPlatformSchools() {
        var container = document.getElementById('school-list');
        if (!container) return;
        container.textContent = '';
        if (!state.schools.length) container.appendChild(node('p', 'empty', 'No schools have been approved yet.'));
        state.schools.forEach(function (school) {
            var card = node('article', 'request');
            var details = node('div', 'request-main');
            details.append(node('strong', null, school.name),
                node('span', null, [school.location || 'No location set', school.active === false ? 'Suspended' : 'Active'].join(' · ')));
            card.appendChild(details);
            var action = node('button', 'btn btn-outline', school.active === false ? 'Reactivate' : 'Suspend');
            action.type = 'button';
            action.addEventListener('click', function () {
                school.active = school.active === false;
                save(); renderPlatformSchools();
            });
            card.appendChild(action);
            container.appendChild(card);
        });
    }

    function renderPlatformAdmins() {
        var container = document.getElementById('admin-list');
        var select = document.getElementById('invite-school');
        if (select) renderSelect(select, state.schools.filter(function (school) { return school.active !== false; }), 'Select a school',
            function (school) { return school.name; });
        if (!container) return;
        container.textContent = '';
        if (!state.admins.length) container.appendChild(node('p', 'empty', 'No school administrators have been invited yet.'));
        state.admins.forEach(function (admin) {
            var card = node('article', 'request');
            var school = state.schools.find(function (item) { return item.id === admin.schoolId; });
            var details = node('div', 'request-main',
                (admin.name || '') + ' · ' + (admin.email || '') + ' · ' + (school ? school.name : ''));
            card.appendChild(details);
            var button = node('button', 'btn btn-outline', 'Remove access');
            button.type = 'button';
            button.addEventListener('click', function () {
                state.admins = state.admins.filter(function (item) { return item.id !== admin.id; });
                save(); renderPlatformAdmins();
            });
            card.appendChild(button);
            container.appendChild(card);
        });
    }

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(state));
        } catch (error) {
            console.error('Unable to save browser demo data.', error);
            throw new Error('Browser storage is full or unavailable. Remove large hall photos or enable browser storage.');
        }
    }

    function id() {
        return window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
    }

    function node(tag, className, value) {
        var element = document.createElement(tag);
        if (className) element.className = className;
        if (value != null) element.textContent = value;
        return element;
    }

    function option(select, value, label) {
        var item = document.createElement('option');
        item.value = value;
        item.textContent = label;
        select.appendChild(item);
    }

    function safeNumber(value, label, min, max) {
        var number = Number(value);
        if (!Number.isFinite(number) || number < min || number > max) {
            throw new Error(label + ' must be a number from ' + min + ' to ' + max + '.');
        }
        return number;
    }

    function record(form) {
        var result = {};
        new FormData(form).forEach(function (value, key) {
            if (typeof value === 'string') result[key] = value.trim();
        });
        return result;
    }

    function message(form, value) {
        var box = form.querySelector('.demo-message');
        if (!box) {
            box = node('p', 'note demo-message');
            box.setAttribute('role', 'status');
            form.appendChild(box);
        }
        box.textContent = value;
    }

    function renderSelect(select, values, placeholder, labelFor) {
        if (!select) return;
        var current = select.value;
        select.textContent = '';
        option(select, '', placeholder);
        values.forEach(function (item) {
            option(select, typeof item === 'object' ? item.id : item,
                typeof item === 'object' ? labelFor(item) : item);
        });
        if (values.some(function (item) { return (typeof item === 'object' ? item.id : item) === current; })) {
            select.value = current;
        }
    }

    function fields() {
        renderSelect(document.getElementById('building-campus'), state.campuses, 'Select a campus',
            function (campus) { return campus.name; });
        renderSelect(document.getElementById('hall-campus'), state.campuses, 'Select a campus',
            function (campus) { return campus.name; });
        renderSelect(document.getElementById('hall-building'), state.buildings, 'Select a building',
            function (building) { return building.name; });
        renderSelect(document.getElementById('hall'), state.halls, 'Select a hall',
            function (hall) { return hall.name + (hall.building ? ' · ' + hall.building : ''); });
        renderSelect(document.getElementById('department'), state.departments, 'Select a department');
        renderSelect(document.getElementById('level'), state.levels, 'Select a level');
        renderSelect(document.querySelector('select[name="department"]'), state.departments, 'Select your department');

        var campusSelect = document.getElementById('hall-campus');
        if (campusSelect) {
            campusSelect.addEventListener('change', function () {
                var matching = state.buildings.filter(function (building) { return building.campusId === campusSelect.value; });
                renderSelect(document.getElementById('hall-building'), matching, 'Select a building',
                    function (building) { return building.name; });
            });
        }
    }

    function localTime(booking, key) {
        var value = booking[key] || '';
        if (value.indexOf('T') !== -1) return value.slice(11, 16);
        return value;
    }

    function conflicts(hallId, date, start, end, excludeId) {
        var startMinutes = start.split(':').reduce(function (total, part) { return total * 60 + Number(part); }, 0);
        var endMinutes = end.split(':').reduce(function (total, part) { return total * 60 + Number(part); }, 0);
        return state.bookings.some(function (booking) {
            if (booking.id === excludeId || booking.hallId !== hallId || booking.date !== date) return false;
            if (booking.status !== 'confirmed' && !(booking.status === 'pending' && state.policy['pending-holds'])) return false;
            var bookingStart = localTime(booking, 'start').split(':').reduce(function (total, part) { return total * 60 + Number(part); }, 0);
            var bookingEnd = localTime(booking, 'end').split(':').reduce(function (total, part) { return total * 60 + Number(part); }, 0);
            return startMinutes < bookingEnd && endMinutes > bookingStart;
        });
    }

    function response(path, options) {
        options = options || {};
        var method = options.method || 'GET';
        var pathname = path.split('?')[0];
        var query = new URLSearchParams(path.split('?')[1] || '');
        var body = options.body || {};
        var user = state.user;

        if (method === 'GET' && pathname === '/me') {
            if (state.signedOut) {
                var signedOutError = new Error('signed-out');
                signedOutError.status = 401;
                return Promise.reject(signedOutError);
            }
            return Promise.resolve(user);
        }
        if (method === 'GET' && pathname === '/schools') {
            var search = (query.get('q') || '').toLowerCase();
            return Promise.resolve(state.schools.filter(function (school) {
                return school.active !== false && school.name.toLowerCase().indexOf(search) !== -1;
            }));
        }
        if (method === 'GET' && pathname === '/halls') {
            var date = query.get('date');
            var start = query.get('start');
            var end = query.get('end');
            return Promise.resolve(state.halls.map(function (hall) {
                var busy = date && start && end && conflicts(hall.id, date, start, end);
                return Object.assign({}, hall, { status: busy ? 'reserved' : 'Available' });
            }).filter(function (hall) {
                return !(date && query.get('start') && query.get('end') && hall.status === 'reserved');
            }));
        }
        if (method === 'GET' && pathname === '/timetable') {
            var bookings = state.bookings.filter(function (booking) {
                return booking.status === 'confirmed' &&
                    (!booking.department || booking.department === user.department) &&
                    (!booking.level || booking.level === user.level);
            });
            if (query.get('scope') === 'today') {
                var today = new Date().toISOString().slice(0, 10);
                bookings = bookings.filter(function (booking) { return booking.date === today; });
            }
            return Promise.resolve(bookings.map(function (booking) {
                var course = (booking.courses || [])[0] || {};
                return Object.assign({}, booking, {
                    start: booking.date + 'T' + localTime(booking, 'start') + ':00',
                    end: booking.date + 'T' + localTime(booking, 'end') + ':00',
                    courseCode: course.code || '',
                    courseName: course.name || ''
                });
            }));
        }
        if (method === 'GET' && pathname === '/bookings') {
            var tab = query.get('tab') || 'history';
            return Promise.resolve(state.bookings.filter(function (booking) {
                if (tab === 'active') return booking.status === 'confirmed' || booking.status === 'pending';
                if (tab === 'extensions') return booking.status === 'extension requested';
                return booking.status !== 'confirmed' && booking.status !== 'pending' ||
                    new Date(booking.date + 'T' + localTime(booking, 'end')) < new Date();
            }).map(function (booking) {
                var course = (booking.courses || [])[0] || {};
                return Object.assign({}, booking, {
                    start: booking.date + 'T' + localTime(booking, 'start') + ':00',
                    end: booking.date + 'T' + localTime(booking, 'end') + ':00',
                    courseCode: course.code || '',
                    courseName: course.name || ''
                });
            }));
        }
        if (method === 'POST' && pathname === '/auth/login') {
            state.signedOut = false; save(); return Promise.resolve(user);
        }
        if (method === 'POST' && pathname === '/auth/logout') {
            state.signedOut = true;
            save();
            return Promise.resolve({ ok: true });
        }
        if (method === 'POST' && pathname === '/auth/register') {
            var profile = Object.assign({}, body);
            delete profile.password;
            state.user = Object.assign({}, user, profile, { role: 'student', verified: true });
            save();
            return Promise.resolve(state.user);
        }
        if (method === 'POST' && pathname === '/auth/register-lecturer') {
            var lecturer = body instanceof FormData ? Object.fromEntries(body.entries()) : body;
            delete lecturer.password;
            state.users.push(Object.assign({ id: id(), role: 'lecturer', status: 'pending', verified: false }, lecturer));
            save();
            return Promise.resolve({ ok: true });
        }
        if (method === 'POST' && pathname === '/auth/forgot-password') return Promise.resolve({ ok: true });
        if (method === 'POST' && pathname === '/school-applications') {
            var application = body instanceof FormData ? Object.fromEntries(body.entries()) : body;
            state.applications.push(Object.assign({ id: id(), status: 'pending' }, application));
            save();
            return Promise.resolve({ ok: true });
        }
        if (method === 'POST' && pathname === '/course-rep-requests') {
            var request = body instanceof FormData ? Object.fromEntries(body.entries()) : body;
            state.users.push(Object.assign({ id: id(), role: 'course_rep', status: 'pending', verified: false }, request));
            save();
            return Promise.resolve({ ok: true });
        }
        if (method === 'POST' && pathname === '/bookings') {
            if (body.end <= body.start) return Promise.reject(new Error('End time must be after start time.'));
            if (!body.hall || !state.halls.some(function (item) { return item.id === body.hall; })) {
                return Promise.reject(new Error('Choose a hall that has been added by the administrator.'));
            }
            if (!body.date || body.date < new Date().toISOString().slice(0, 10)) {
                return Promise.reject(new Error('Choose today or a future date.'));
            }
            if (conflicts(body.hall, body.date, body.start, body.end)) {
                return Promise.reject(new Error('That hall already has a booking during this time.'));
            }
            var hall = state.halls.find(function (item) { return item.id === body.hall; });
            var needsApproval = body.purpose !== 'lecture' &&
                state.policy['approve-' + (body.purpose === 'event' ? 'events' : body.purpose === 'exam' ? 'exams' : body.purpose === 'meeting' ? 'meetings' : 'other')];
            var created = Object.assign({}, body, {
                id: id(),
                hallId: body.hall,
                hall: hall ? hall.name : body.hall,
                photo: hall ? hall.photo : '',
                bookedBy: user.name,
                status: needsApproval ? 'pending' : 'confirmed',
                createdAt: new Date().toISOString()
            });
            state.bookings.push(created);
            save();
            return Promise.resolve(created);
        }
        return Promise.reject(new Error('This action is not available in the browser demo yet: ' + method + ' ' + pathname));
    }

    function roleSwitcher() {
        if (document.querySelector('.demo-toolbar')) return;
        var toolbar = node('div', 'demo-toolbar');
        var text = node('span', null, 'Browser-only demo · do not enter real personal data');
        var label = node('label', null, 'Preview as ');
        var select = document.createElement('select');
        select.setAttribute('aria-label', 'Preview role');
        ROLES.forEach(function (role) { option(select, role[0], role[1]); });
        select.value = state.user.role;
        select.addEventListener('change', function () {
            state.user.role = select.value;
            state.user.verified = true;
            state.signedOut = false;
            save();
            location.reload();
        });
        label.appendChild(select);
        var reset = node('button', 'demo-reset', 'Reset demo');
        reset.type = 'button';
        reset.addEventListener('click', function () {
            if (!window.confirm('Reset all Lecture Link demo data saved in this browser?')) return;
            state = freshState();
            save();
            location.href = 'index.html';
        });
        toolbar.append(text, label, reset);
        var header = document.querySelector('.topbar');
        if (header) header.insertAdjacentElement('afterend', toolbar);
    }

    function actions(container, item, onRemove) {
        var button = node('button', 'btn btn-outline demo-remove', 'Remove');
        button.type = 'button';
        button.addEventListener('click', function () { onRemove(item); });
        container.appendChild(button);
    }

    function renderCampusAdmin() {
        var campusList = document.getElementById('campus-list');
        var buildingList = document.getElementById('building-list');
        if (!campusList || !buildingList) return;
        campusList.textContent = '';
        buildingList.textContent = '';
        if (!state.campuses.length) campusList.appendChild(node('p', 'empty', 'No campuses yet. Add your main campus below.'));
        state.campuses.forEach(function (campus) {
            var card = node('article', 'request');
            var details = node('div', 'request-main');
            details.append(node('strong', null, campus.name), node('span', null, campus.address || campus.lat + ', ' + campus.lng));
            card.appendChild(details);
            actions(card, campus, function (item) {
                state.campuses = state.campuses.filter(function (entry) { return entry.id !== item.id; });
                state.buildings = state.buildings.filter(function (entry) { return entry.campusId !== item.id; });
                save(); renderCampusAdmin(); fields();
            });
            campusList.appendChild(card);
        });
        if (!state.buildings.length) buildingList.appendChild(node('p', 'empty', 'No buildings or landmarks yet. Add one below.'));
        state.buildings.forEach(function (building) {
            var campus = state.campuses.find(function (item) { return item.id === building.campusId; });
            var card = node('article', 'request');
            var details = node('div', 'request-main');
            details.append(node('strong', null, building.name),
                node('span', null, (campus ? campus.name : '') + ' · ' + building.lat + ', ' + building.lng + (building.description ? ' · ' + building.description : '')));
            card.appendChild(details);
            actions(card, building, function (item) {
                state.buildings = state.buildings.filter(function (entry) { return entry.id !== item.id; });
                save(); renderCampusAdmin(); fields();
            });
            buildingList.appendChild(card);
        });
        fields();
    }

    function renderAcademics() {
        [
            ['department-list', state.departments, 'No departments yet. Add one below.'],
            ['level-list', state.levels, 'No academic levels yet. Add one below.']
        ].forEach(function (row, index) {
            var container = document.getElementById(row[0]);
            if (!container) return;
            container.textContent = '';
            var list = index === 0 ? state.departments : state.levels;
            if (!list.length) container.appendChild(node('p', 'empty', row[2]));
            list.forEach(function (value) {
                var card = node('article', 'request');
                card.appendChild(node('div', 'request-main', value));
                var remove = node('button', 'btn btn-outline demo-remove', 'Remove');
                remove.type = 'button';
                remove.addEventListener('click', function () {
                    if (index === 0) state.departments = state.departments.filter(function (entry) { return entry !== value; });
                    else state.levels = state.levels.filter(function (entry) { return entry !== value; });
                    save(); renderAcademics(); fields();
                });
                card.appendChild(remove);
                container.appendChild(card);
            });
        });
        fields();
    }

    function renderHallsAdmin() {
        var container = document.getElementById('admin-hall-list');
        if (!container) return;
        container.textContent = '';
        if (!state.halls.length) container.appendChild(node('p', 'empty', 'No lecture halls yet. Add your first hall below.'));
        state.halls.forEach(function (hall) {
            var entry = node('article', 'entry');
            var thumbnail = node('div', 'thumb');
            if (hall.photo) thumbnail.style.backgroundImage = 'url("' + hall.photo + '")';
            entry.appendChild(thumbnail);
            var info = node('div');
            info.append(node('h3', null, hall.name),
                node('p', 'where', [hall.building, hall.campus, hall.capacity ? hall.capacity + ' seats' : ''].filter(Boolean).join(' · ')));
            entry.appendChild(info);
            var remove = node('button', 'btn btn-outline demo-remove', 'Remove');
            remove.type = 'button';
            remove.addEventListener('click', function () {
                state.halls = state.halls.filter(function (item) { return item.id !== hall.id; });
                save(); renderHallsAdmin(); fields();
            });
            entry.appendChild(remove);
            container.appendChild(entry);
        });
    }

    function renderRequests(containerId, users, kind) {
        var container = document.getElementById(containerId);
        if (!container) return;
        container.textContent = '';
        var list = users.filter(function (item) {
            return item.role === kind && (item.status === 'pending' || item.status === 'rejected');
        });
        if (!list.length) container.appendChild(node('p', 'empty', 'No ' + kind.replace('_', ' ') + ' requests are waiting for review.'));
        list.forEach(function (user) {
            var card = node('article', 'request');
            var info = node('div', 'request-main');
            info.append(node('strong', null, user.name || user['staff-id'] || 'Demo account'),
                node('span', null, [user.email, user.department, user.status].filter(Boolean).join(' · ')));
            card.appendChild(info);
            var approve = node('button', 'btn btn-primary', 'Approve');
            approve.type = 'button';
            approve.addEventListener('click', function () {
                user.status = 'approved'; user.verified = true; save(); renderUsers();
            });
            var reject = node('button', 'btn btn-outline', 'Decline');
            reject.type = 'button';
            reject.addEventListener('click', function () {
                user.status = 'rejected'; user.verified = false; save(); renderUsers();
            });
            card.append(approve, reject);
            container.appendChild(card);
        });
    }

    function renderUsers() {
        renderRequests('student-requests', state.users, 'student');
        renderRequests('lecturer-requests', state.users, 'lecturer');
        renderRequests('rep-requests', state.users, 'course_rep');
    }

    function renderApprovals() {
        var pending = document.getElementById('pending-bookings');
        var history = document.getElementById('approval-history');
        if (!pending || !history) return;
        pending.textContent = '';
        history.textContent = '';
        var pendingBookings = state.bookings.filter(function (booking) { return booking.status === 'pending'; });
        var historyBookings = state.bookings.filter(function (booking) { return booking.status === 'confirmed' || booking.status === 'rejected'; });
        if (!pendingBookings.length) pending.appendChild(node('p', 'empty', 'No bookings are waiting for approval.'));
        if (!historyBookings.length) history.appendChild(node('p', 'empty', 'Approved and declined requests will appear here.'));
        pendingBookings.forEach(function (booking) {
            var card = node('article', 'request');
            var info = node('div', 'request-main');
            info.append(node('strong', null, booking.hall + ' · ' + booking.date),
                node('span', null, (booking.bookedBy || 'User') + ' · ' + localTime(booking, 'start') + '–' + localTime(booking, 'end') + ' · ' + (booking.purpose || 'lecture')));
            card.appendChild(info);
            [['Approve', 'confirmed', 'btn btn-primary'], ['Decline', 'rejected', 'btn btn-outline']].forEach(function (choice) {
                var button = node('button', choice[2], choice[0]);
                button.type = 'button';
                button.addEventListener('click', function () {
                    booking.status = choice[1]; save(); renderApprovals();
                });
                card.appendChild(button);
            });
            pending.appendChild(card);
        });
        historyBookings.forEach(function (booking) {
            var entry = node('article', 'request');
            entry.append(node('strong', null, booking.hall + ' · ' + booking.date),
                node('span', null, booking.status + ' · ' + (booking.bookedBy || 'User')));
            history.appendChild(entry);
        });
    }

    function renderBookingReport() {
        var tbody = document.getElementById('bookings-table');
        if (!tbody) return;
        var rows = state.bookings.slice();
        var filter = document.querySelector('.history-filter');
        if (filter) {
            var from = filter.elements.from.value;
            var to = filter.elements.to.value;
            var status = filter.elements.status.value;
            rows = rows.filter(function (booking) {
                return (!from || booking.date >= from) && (!to || booking.date <= to) && (!status || booking.status === status);
            });
        }
        tbody.textContent = '';
        rows.forEach(function (booking) {
            var tr = document.createElement('tr');
            [booking.date, localTime(booking, 'start') + '–' + localTime(booking, 'end'), booking.hall,
                (booking.courses || []).map(function (course) { return course.code + ' ' + course.name; }).join(', '),
                booking.bookedBy || '', booking.status].forEach(function (value) {
                var td = document.createElement('td'); td.textContent = value; tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });
        var count = function (status) { return state.bookings.filter(function (booking) { return booking.status === status; }).length; };
        var totals = { 'rep-total': state.bookings.length, 'rep-confirmed': count('confirmed'), 'rep-rejected': count('rejected'), 'rep-expired': count('expired') };
        Object.keys(totals).forEach(function (key) { var item = document.getElementById(key); if (item) item.textContent = totals[key]; });
        var empty = document.querySelector('.table-card .empty');
        if (empty) empty.hidden = rows.length > 0;
    }

    function setupTabs() {
        document.querySelectorAll('.tab-wrap').forEach(function (wrap) {
            var radios = Array.prototype.slice.call(wrap.querySelectorAll(':scope > input[type="radio"]'));
            var panels = Array.prototype.slice.call(wrap.querySelectorAll(':scope > section.tab-panel'));
            if (!radios.length || !panels.length) return;
            function update() {
                var active = radios.findIndex(function (radio) { return radio.checked; });
                panels.forEach(function (panel, index) { panel.style.display = index === active ? 'flex' : 'none'; });
            }
            radios.forEach(function (radio) { radio.addEventListener('change', update); });
            update();
        });
    }

    function storePhoto(file) {
        return new Promise(function (resolve, reject) {
            if (!file) return resolve('');
            if (!/^image\/(jpeg|png)$/.test(file.type)) return reject(new Error('Choose a JPG or PNG photograph.'));
            if (file.size > 2 * 1024 * 1024) return reject(new Error('For browser storage, each demo photo must be under 2 MB.'));
            var reader = new FileReader();
            reader.onload = function () { resolve(reader.result); };
            reader.onerror = function () { reject(new Error('Could not read the selected photo.')); };
            reader.readAsDataURL(file);
        });
    }

    function wireAdminForms() {
        var forms = document.querySelectorAll('.booking-form');
        forms.forEach(function (form) {
            form.addEventListener('submit', function (event) {
                var data = record(form);
                var name = form.querySelector('h2.form-title');
                var title = name ? name.textContent : '';

                if (title === 'Add a campus') {
                    event.preventDefault();
                    try {
                        var campus = {
                            id: id(), name: data['campus-name'],
                            lat: safeNumber(data['campus-lat'], 'Latitude', -90, 90),
                            lng: safeNumber(data['campus-lng'], 'Longitude', -180, 180),
                            address: data['campus-address']
                        };
                        state.campuses.push(campus); save(); form.reset(); renderCampusAdmin();
                        message(form, 'Campus saved in this browser.');
                    } catch (error) { message(form, error.message); }
                } else if (title === 'Add a building or landmark') {
                    event.preventDefault();
                    try {
                        var building = {
                            id: id(), name: data['building-name'], campusId: data['building-campus'],
                            lat: safeNumber(data['building-lat'], 'Latitude', -90, 90),
                            lng: safeNumber(data['building-lng'], 'Longitude', -180, 180),
                            description: data['building-desc']
                        };
                        state.buildings.push(building); save(); form.reset(); renderCampusAdmin();
                        message(form, 'Building saved in this browser.');
                    } catch (error) { message(form, error.message); }
                } else if (title === 'Add a department') {
                    event.preventDefault();
                    if (!state.departments.includes(data['department-name'])) state.departments.push(data['department-name']);
                    save(); form.reset(); renderAcademics(); message(form, 'Department saved in this browser.');
                } else if (title === 'Add an academic level') {
                    event.preventDefault();
                    if (!state.levels.includes(data['level-name'])) state.levels.push(data['level-name']);
                    save(); form.reset(); renderAcademics(); message(form, 'Academic level saved in this browser.');
                } else if (title === 'Add a lecture hall') {
                    event.preventDefault();
                    var photoInput = document.getElementById('hall-photos');
                    var campusChoice = state.campuses.find(function (item) { return item.id === data['hall-campus']; });
                    var buildingChoice = state.buildings.find(function (item) { return item.id === data['hall-building']; });
                    storePhoto(photoInput && photoInput.files[0]).then(function (photo) {
                        state.halls.push({
                            id: id(), name: data['hall-name'], campusId: data['hall-campus'],
                            campus: campusChoice ? campusChoice.name : '', buildingId: data['hall-building'],
                            building: buildingChoice ? buildingChoice.name : '', floor: data['hall-floor'],
                            capacity: Number(data['hall-capacity']), facilities: data['hall-facilities'],
                            lat: safeNumber(data['hall-lat'], 'Latitude', -90, 90),
                            lng: safeNumber(data['hall-lng'], 'Longitude', -180, 180), photo: photo
                        });
                        save(); form.reset(); fields(); renderHallsAdmin();
                        message(form, 'Hall saved in this browser.');
                    }).catch(function (error) { message(form, error.message); });
                } else if (title === 'Invite a school administrator') {
                    event.preventDefault();
                    state.admins.push({ id: id(), schoolId: data['invite-school'], name: data['invite-name'], email: data['invite-email'] });
                    save(); form.reset(); renderPlatformAdmins(); message(form, 'Invitation saved in this browser demo; no email was sent.');
                } else if (form.elements['max-hours']) {
                    event.preventDefault();
                    state.policy = Object.assign({}, state.policy, data);
                    form.querySelectorAll('input[type="checkbox"]').forEach(function (input) { state.policy[input.name] = input.checked; });
                    save(); message(form, 'Booking policy saved in this browser.');
                }
            });
        });
    }

    function renderHallIndex() {
        var input = document.getElementById('map-search');
        var results = document.getElementById('search-results');
        var tabs = document.getElementById('campus-tabs');
        var index = document.getElementById('hall-index');
        if (!input || !results || !tabs || !index) return;
        tabs.textContent = '';
        state.campuses.forEach(function (campus, position) {
            var button = node('button', 'campus-tab' + (position === 0 ? ' active' : ''), campus.name);
            button.type = 'button';
            button.addEventListener('click', function () {
                document.querySelectorAll('.campus-tab').forEach(function (tab) { tab.classList.remove('active'); });
                button.classList.add('active');
                if (window.campusMap) window.campusMap.setView([campus.lat, campus.lng], 16);
                list();
            });
            tabs.appendChild(button);
        });
        function matching() {
            var query = input.value.toLowerCase().trim();
            var campusTab = tabs.querySelector('.active');
            var campus = state.campuses.find(function (item) { return campusTab && item.name === campusTab.textContent; });
            return state.halls.filter(function (hall) {
                return (!campus || hall.campusId === campus.id) &&
                    (!query || (hall.name + ' ' + hall.building + ' ' + hall.campus).toLowerCase().indexOf(query) !== -1);
            });
        }
        function list() {
            index.textContent = '';
            var visibleHalls = matching();
            visibleHalls.forEach(function (hall) {
                var item = node('button', 'hall-index-item', hall.name);
                item.type = 'button';
                item.addEventListener('click', function () { showHall(hall); });
                index.appendChild(item);
            });
            if (!visibleHalls.length) index.appendChild(node('p', 'empty', 'No halls match this campus or search.'));
            if (window.campusMap) {
                var active = tabs.querySelector('.active');
                var activeRecord = state.campuses.find(function (item) { return active && item.name === active.textContent; });
                state.halls.forEach(function (hall) {
                    if (!activeRecord || hall.campusId === activeRecord.id) window.demoMarkers[hall.id].addTo(window.campusMap);
                    else window.campusMap.removeLayer(window.demoMarkers[hall.id]);
                });
                state.buildings.forEach(function (building) {
                    if (!activeRecord || building.campusId === activeRecord.id) window.buildingMarkers[building.id].addTo(window.campusMap);
                    else window.campusMap.removeLayer(window.buildingMarkers[building.id]);
                });
            }
        }
        function suggest() {
            results.textContent = '';
            var found = matching();
            results.hidden = !input.value.trim();
            found.forEach(function (hall) {
                var li = document.createElement('li');
                var button = node('button', null, hall.name + (hall.building ? ' · ' + hall.building : ''));
                button.type = 'button';
                button.addEventListener('click', function () {
                    input.value = hall.name;
                    results.hidden = true;
                    showHall(hall);
                });
                li.appendChild(button); results.appendChild(li);
            });
            if (!found.length && input.value.trim()) results.appendChild(node('li', 'no-match', 'No halls found.'));
            list();
        }
        input.addEventListener('input', suggest);
        list();
        window.renderDemoHallIndex = list;

        function showHall(hall) {
            if (window.campusMap) {
                window.campusMap.setView([hall.lat, hall.lng], 19);
                var marker = window.demoMarkers && window.demoMarkers[hall.id];
                if (marker) marker.openPopup();
            }
            var side = document.querySelector('.map-side');
            var panel = side.querySelector('.panel.default');
            if (!panel) return;
            var body = panel.querySelector('.panel-body');
            body.textContent = '';
            body.appendChild(node('h3', null, hall.name));
            body.appendChild(node('p', 'muted', [hall.building, hall.floor, hall.campus].filter(Boolean).join(' · ')));
            if (hall.photo) {
                var photo = node('div', 'hall-img');
                photo.style.backgroundImage = 'url("' + hall.photo + '")';
                body.appendChild(photo);
            }
            var mapLink = node('a', 'btn btn-outline', 'Get directions');
            mapLink.target = '_blank'; mapLink.rel = 'noopener noreferrer';
            mapLink.href = 'https://www.openstreetmap.org/directions?to=' + encodeURIComponent(hall.lat + ',' + hall.lng);
            body.appendChild(mapLink);
        }
        window.showDemoHall = showHall;
    }

    function initializeMap() {
        var container = document.getElementById('campus-map');
        if (!container || !window.L) return;
        var campus = state.campuses[0];
        var center = campus ? [campus.lat, campus.lng] : [0, 0];
        container.textContent = '';
        var map = L.map(container).setView(center, campus ? 16 : 2);
        window.campusMap = map;
        window.demoMarkers = {};
        window.buildingMarkers = {};
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19, attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);
        state.buildings.forEach(function (building) {
            window.buildingMarkers[building.id] = L.marker([building.lat, building.lng])
                .bindPopup('<strong>' + escapeHtml(building.name) + '</strong><br>' + escapeHtml(building.description || 'Building or landmark'));
        });
        state.halls.forEach(function (hall) {
            var marker = L.marker([hall.lat, hall.lng]).addTo(map);
            marker.bindPopup('<strong>' + escapeHtml(hall.name) + '</strong><br>' + escapeHtml(hall.building || 'Lecture hall'));
            marker.on('click', function () {
                var panel = document.querySelector('.panel.default .panel-body');
                if (panel) {
                    panel.textContent = '';
                    panel.appendChild(node('h3', null, hall.name));
                    panel.appendChild(node('p', 'muted', [hall.building, hall.floor, hall.campus].filter(Boolean).join(' · ')));
                    if (hall.photo) {
                        var photo = node('div', 'hall-img'); photo.style.backgroundImage = 'url("' + hall.photo + '")'; panel.appendChild(photo);
                    }
                    var directions = node('a', 'btn btn-outline', 'Get directions');
                    directions.target = '_blank'; directions.rel = 'noopener noreferrer';
                    directions.href = 'https://www.openstreetmap.org/directions?to=' + encodeURIComponent(hall.lat + ',' + hall.lng);
                    panel.appendChild(directions);
                }
            });
            window.demoMarkers[hall.id] = marker;
        });
        var activeCampus = document.querySelector('.campus-tab.active');
        var activeCampusRecord = state.campuses.find(function (item) { return activeCampus && item.name === activeCampus.textContent; });
        state.halls.forEach(function (hall) {
            if (!activeCampusRecord || hall.campusId === activeCampusRecord.id) window.demoMarkers[hall.id].addTo(map);
        });
        state.buildings.forEach(function (building) {
            if (!activeCampusRecord || building.campusId === activeCampusRecord.id) window.buildingMarkers[building.id].addTo(map);
        });
        if (!state.campuses.length) container.setAttribute('aria-label', 'Map shown at a general world view; add a campus location in Campus management.');
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
        });
    }

    function renderConfirmation() {
        var section = document.getElementById('confirmation');
        if (!section) return;
        var booking = state.bookings.find(function (item) { return item.id === new URLSearchParams(location.search).get('id'); });
        if (!booking) return;
        document.getElementById('confirm-empty').hidden = true;
        section.style.display = 'grid';
        var hall = state.halls.find(function (item) { return item.id === booking.hallId; });
        var status = document.getElementById('confirm-status');
        status.hidden = false; status.textContent = booking.status; status.className = 'status status-' + booking.status;
        document.getElementById('confirm-hall').textContent = booking.hall;
        document.getElementById('confirm-course').textContent = (booking.courses || []).map(function (course) { return course.code + ' · ' + course.name; }).join(', ');
        document.getElementById('confirm-department').textContent = booking.department;
        document.getElementById('confirm-level').textContent = booking.level;
        document.getElementById('confirm-date').textContent = booking.date;
        document.getElementById('confirm-start').textContent = booking.start;
        document.getElementById('confirm-end').textContent = booking.end;
        if (hall && hall.photo) document.getElementById('confirm-photo').style.backgroundImage = 'url("' + hall.photo + '")';
        var countdown = document.getElementById('confirm-countdown');
        var target = new Date(booking.date + 'T' + booking.start);
        function tick() {
            var seconds = Math.max(0, Math.floor((target - new Date()) / 1000));
            countdown.textContent = seconds ? Math.floor(seconds / 3600) + 'h ' + Math.floor(seconds % 3600 / 60) + 'm ' + seconds % 60 + 's' : (booking.status === 'pending' ? 'Awaiting approval' : 'Started');
        }
        tick(); window.setInterval(tick, 1000);
    }

    function renderBookingLists() {
        var map = [
            ['active-bookings', function (booking) { return booking.status === 'confirmed' || booking.status === 'pending'; }],
            ['extension-requests', function (booking) { return booking.status === 'extension requested'; }],
            ['booking-history', function (booking) { return booking.status === 'rejected' || booking.status === 'expired'; }]
        ];
        map.forEach(function (row) {
            var container = document.getElementById(row[0]);
            if (!container) return;
            if (pageName() === 'lecturer.html') return;
            container.textContent = '';
            var bookings = state.bookings.filter(row[1]);
            if (!bookings.length) {
                container.appendChild(node('p', 'empty', row[0] === 'active-bookings' ? 'You have no active bookings.' : 'No booking records yet.'));
                return;
            }
            bookings.forEach(function (booking) {
                var entry = node('article', 'entry');
                var info = node('div');
                info.append(node('h3', null, booking.hall),
                    node('p', 'where', (booking.courses || []).map(function (course) { return course.code + ' ' + course.name; }).join(', ') + ' · ' + booking.date + ' · ' + booking.start + '–' + booking.end),
                    node('span', 'status status-' + booking.status, booking.status));
                if (row[0] === 'active-bookings' && booking.status === 'confirmed') {
                    var extend = node('button', 'btn btn-outline', 'Extend 1 hour');
                    extend.type = 'button';
                    extend.addEventListener('click', function () {
                        var oldEnd = localTime(booking, 'end');
                        var minutes = Number(oldEnd.slice(0, 2)) * 60 + Number(oldEnd.slice(3, 5)) + 60;
                        if (minutes > 1439) { message(container, 'Bookings cannot be extended past midnight in this demo.'); return; }
                        var newEnd = String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
                        if (conflicts(booking.hallId, booking.date, oldEnd, newEnd, booking.id)) {
                            message(container, 'That hour overlaps another booking.');
                            return;
                        }
                        booking.end = newEnd;
                        save(); renderBookingLists();
                    });
                    info.appendChild(extend);
                }
                entry.appendChild(info); container.appendChild(entry);
            });
        });
    }

    function pageName() {
        return location.pathname.split('/').pop() || 'index.html';
    }

    function expireBookings() {
        var now = new Date();
        var changed = false;
        state.bookings.forEach(function (booking) {
            if ((booking.status === 'confirmed' || booking.status === 'pending') &&
                new Date(booking.date + 'T' + localTime(booking, 'end')) < now) {
                booking.status = 'expired';
                changed = true;
            }
        });
        if (changed) save();
    }

    function renderLecturerDashboard() {
        if (pageName() !== 'lecturer.html') return;
        var section = document.getElementById('active-bookings');
        if (section) {
            var empty = section.querySelector('.empty');
            var list = state.bookings.filter(function (booking) { return booking.status === 'confirmed' || booking.status === 'pending'; });
            if (empty) empty.hidden = list.length > 0;
            list.forEach(function (booking) {
                var entry = node('article', 'entry');
                entry.append(node('h3', null, booking.hall),
                    node('p', 'where', booking.date + ' · ' + localTime(booking, 'start') + '–' + localTime(booking, 'end')),
                    node('span', 'status status-' + booking.status, booking.status));
                section.insertBefore(entry, section.querySelector('.link'));
            });
        }
        var bookings = state.bookings;
        var active = document.getElementById('stat-active');
        var upcoming = document.getElementById('stat-upcoming');
        var pending = document.getElementById('stat-pending');
        var total = document.getElementById('stat-total');
        if (active) active.textContent = bookings.filter(function (item) { return item.status === 'confirmed'; }).length;
        if (upcoming) upcoming.textContent = bookings.filter(function (item) { return item.status === 'confirmed' && item.date > new Date().toISOString().slice(0, 10); }).length;
        if (pending) pending.textContent = bookings.filter(function (item) { return item.status === 'pending'; }).length;
        if (total) total.textContent = bookings.length;
    }

    function wireProfile() {
        var passwordInput = document.getElementById('current-password');
        var passwordForm = passwordInput && passwordInput.form;
        if (passwordForm) {
            passwordForm.addEventListener('submit', function (event) {
                event.preventDefault();
                if (passwordForm.elements.new.value !== passwordForm.elements.confirm.value) {
                    message(passwordForm, 'The new password and confirmation do not match.');
                    return;
                }
                message(passwordForm, 'Password changes require a real authentication backend and are not saved by this browser demo.');
                passwordForm.reset();
            });
        }
        document.querySelectorAll('.toggle-pass').forEach(function (button) {
            button.addEventListener('click', function () {
                var input = button.parentElement.querySelector('input');
                if (!input) return;
                input.type = input.type === 'password' ? 'text' : 'password';
                button.setAttribute('aria-pressed', input.type === 'text' ? 'true' : 'false');
                button.setAttribute('aria-label', input.type === 'text' ? 'Hide password' : 'Show password');
            });
        });
        document.querySelectorAll('input[name^="notify-"]').forEach(function (input) {
            input.checked = state.notifications ? !!state.notifications[input.name] : input.checked;
            input.addEventListener('change', function () {
                state.notifications = state.notifications || {};
                state.notifications[input.name] = input.checked;
                save();
            });
        });
        document.querySelectorAll('.provider-btn').forEach(function (button) {
            button.addEventListener('click', function () {
                var status = node('p', 'note', 'Google sign-in needs an OAuth backend and is unavailable in this browser demo.');
                button.insertAdjacentElement('afterend', status);
            });
        });
    }

    function renderPlatformApplications() {
        var panels = [
            ['pending-applications', 'pending'],
            ['approved-applications', 'approved'],
            ['rejected-applications', 'rejected']
        ];
        panels.forEach(function (item) {
            var container = document.getElementById(item[0]);
            if (!container) return;
            container.textContent = '';
            var list = state.applications.filter(function (application) { return application.status === item[1]; });
            if (!list.length) container.appendChild(node('p', 'empty', 'No ' + item[1] + ' applications.'));
            list.forEach(function (application) {
                var card = node('article', 'request');
                card.append(node('strong', null, application.name || application['school-name'] || application['institution-name'] || 'School application'),
                    node('span', null, [application.address, application.website, application.status].filter(Boolean).join(' · ')));
                if (item[1] === 'pending') {
                    [['Approve', 'approved'], ['Decline', 'rejected']].forEach(function (choice) {
                        var button = node('button', 'btn btn-outline', choice[0]); button.type = 'button';
                        button.addEventListener('click', function () {
                            application.status = choice[1];
                            if (choice[1] === 'approved') {
                                var schoolName = application['school-name'] || application['institution-name'] || application.name || 'Approved demo school';
                                if (!state.schools.some(function (school) { return school.name === schoolName; })) {
                                    state.schools.push({ id: id(), name: schoolName, location: application['school-city'] || application.address || '', active: true });
                                }
                            }
                            save(); renderPlatformApplications(); renderPlatformSchools();
                        });
                        card.appendChild(button);
                    });
                }
                container.appendChild(card);
            });
        });
    }

    function start() {
        expireBookings();
        roleSwitcher();
        setupTabs();
        fields();
        renderCampusAdmin();
        renderAcademics();
        renderHallsAdmin();
        renderUsers();
        renderApprovals();
        renderBookingReport();
        renderBookingLists();
        renderPlatformApplications();
        renderPlatformSchools();
        renderPlatformAdmins();
        renderConfirmation();
        wireAdminForms();
        wireProfile();
        renderHallIndex();
        initializeMap();
        renderLecturerDashboard();
        var requestedHall = new URLSearchParams(location.search).get('hall');
        var selectedHall = state.halls.find(function (hall) { return hall.id === requestedHall; });
        if (selectedHall && window.showDemoHall) window.showDemoHall(selectedHall);

        var policyForm = document.querySelector('.main .booking-form');
        if (policyForm && document.getElementById('max-hours')) {
            Object.keys(state.policy).forEach(function (key) {
                var input = policyForm.elements[key];
                if (input) {
                    if (input.type === 'checkbox') input.checked = !!state.policy[key];
                    else input.value = state.policy[key];
                }
            });
        }
        var filter = document.querySelector('.history-filter');
        if (filter) filter.addEventListener('submit', function (event) { event.preventDefault(); renderBookingReport(); });
        if (document.getElementById('hall-grid')) {
            document.querySelectorAll('.filters input').forEach(function (input) {
                input.addEventListener('change', function () {
                    document.querySelectorAll('#hall-grid .hall').forEach(function (card) {
                        var status = card.querySelector('.status').textContent.toLowerCase();
                        card.hidden = input.id === 'f-available' ? status === 'reserved' :
                            input.id === 'f-reserved' ? status !== 'reserved' :
                                input.id === 'f-inuse' ? status !== 'booked' : false;
                    });
                });
            });
        }
        if (document.getElementById('stat-halls')) {
            document.getElementById('stat-halls').textContent = state.halls.length;
            document.getElementById('stat-pending-bookings').textContent = state.bookings.filter(function (item) { return item.status === 'pending'; }).length;
            document.getElementById('stat-verify').textContent = state.users.filter(function (item) { return item.status === 'pending'; }).length;
            document.getElementById('stat-reps').textContent = state.users.filter(function (item) { return item.role === 'course_rep' && item.status === 'pending'; }).length;
        }
        if (document.getElementById('stat-schools')) {
            document.getElementById('stat-schools').textContent = state.schools.filter(function (item) { return item.active !== false; }).length;
            document.getElementById('stat-applications').textContent = state.applications.filter(function (item) { return item.status === 'pending'; }).length;
            document.getElementById('stat-students').textContent = state.users.filter(function (item) { return item.role === 'student' && item.verified; }).length;
            document.getElementById('stat-bookings').textContent = state.bookings.filter(function (item) { return item.date.slice(0, 7) === new Date().toISOString().slice(0, 7); }).length;
        }
        var personalForm = document.querySelector('#full-name') && document.querySelector('#full-name').form;
        if (personalForm) {
            personalForm.addEventListener('submit', function (event) {
                event.preventDefault();
                state.user.name = personalForm.elements.name.value.trim();
                state.user.phone = personalForm.elements.phone.value.trim();
                save();
                document.getElementById('profile-name').textContent = state.user.name;
                message(personalForm, 'Profile updated in this browser.');
            });
        }
    }

    window.LectureLinkDemo = {
        request: response,
        getState: function () { return JSON.parse(JSON.stringify(state)); }
    };

    document.addEventListener('DOMContentLoaded', start);
})();
