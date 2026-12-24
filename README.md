# Lecture Link

> **Find a hall. Book a time. Get to class.**

Lecture Link is a multi-school lecture hall discovery, booking, and campus navigation platform for universities, polytechnics, and other higher institutions.

Students can find lecture halls, check availability, view their timetable, recognise venues from actual photographs, and navigate the campus. Verified lecturers and course representatives can reserve halls, while school administrators manage halls, users, bookings, and settings.

**Status:** Product Planning | **PRD Version:** 2.3

---

## Table of Contents

- [The Problem](#the-problem)
- [Objectives](#objectives)
- [User Roles](#user-roles)
- [Multi-School Architecture](#multi-school-architecture)
- [Core Features](#core-features)
- [Booking System](#booking-system)
- [Campus Map and Navigation](#campus-map-and-navigation)
- [Application Pages](#application-pages)
- [Security](#security)
- [Suggested Tech Stack](#suggested-tech-stack)
- [MVP Scope](#mvp-scope)
- [Future Improvements](#future-improvements)
- [Confirmed Product Decisions](#confirmed-product-decisions)

---

## The Problem

Students in many higher institutions struggle to locate lecture venues and know whether a hall is free. Common issues:

- Difficulty finding available halls
- Double-booked halls
- Poor communication about venue changes
- Students arriving at the wrong venue
- Difficulty identifying unfamiliar buildings
- Manual booking and approval processes
- Hard-to-coordinate lectures across departments and levels

## Objectives

1. Make it easy for students to find lecture halls
2. Let users check hall availability
3. Let verified lecturers and course reps book halls
4. Prevent overlapping bookings
5. Automatically release halls when bookings expire
6. Help students identify halls through real photographs
7. Provide an interactive in-app campus map
8. Help students navigate to venues
9. Give schools administrative control
10. Support multiple institutions on one platform

## User Roles

| Role | Capabilities |
|---|---|
| **Student** | Browse halls and photos, search availability, view department/level timetable, use campus map and directions. **Cannot book halls.** |
| **Lecturer** (verified) | View availability, book halls, add course info, extend bookings, view history. |
| **Course Representative** (verified) | Book halls for assigned department and level, add multiple courses per booking, extend bookings. Must be approved by the school; cannot self-assign. |
| **School Administrator** | Manage halls, photos, buildings, map markers, departments, levels; verify users; approve course reps and special bookings; configure policies; view reports. |
| **Central Administrator** | Review and approve school applications, manage school environments, platform settings, and monitoring. |

A student's department and level come from verified school records and cannot be changed by the student.

## Multi-School Architecture

Each institution gets its own isolated environment with its own students, lecturers, course reps, departments, levels, halls, photos, campus map, bookings, timetables, administrators, and booking policies.

- Users cannot access another institution's private data unless authorized.
- School-level data separation is **enforced on the backend**.

### School Onboarding

Application-based:

1. School submits an application (institution name, logo, address, website, email domain, authorized representative details, proof of authority).
2. Central administrator reviews, verifies the institution and applicant, then approves or rejects.
3. On approval, a separate environment is created and the school appoints at least one administrator.
4. The school configures departments, levels, halls, photos, map data, verification methods, and booking policies.
5. The school becomes visible to students once setup is complete.

### User Verification

- **Automatic**: via school database integration (matric number, department, level, staff ID).
- **Manual**: administrators review submitted details, approve, reject, or request more information.
- Lecturers must provide official ID details; course reps are approved by the school admin and can have permissions revoked.

## Core Features

### Lecture Hall Dashboard
Students see a list of halls immediately after login. Each card shows a real photo, hall name, building, floor/block, campus location, availability status, booking info, and a **View Details** button.

### Find a Free Lecture Hall
A prominent search (button labelled **Find a Free Lecture Hall**) takes a date, start time, and end time, and returns halls free for the entire period.

### Hall Photographs
- At least one real photo per hall, multiple supported
- Admins can upload, replace, and delete
- Optimised for fast loading; students can enlarge them

### Hall Details
Name, photos, building, floor/block, campus location, capacity and facilities (where provided), availability, current/upcoming bookings (permission-based), and a **View on Campus Map** option.

### Student Timetable
Automatically shows bookings for the student's verified department and level, including course code/name, hall, photo, building, campus, date, times, status, and shortcuts to hall details, the campus map, and directions.

## Booking System

- **Booking form**: hall, department, level, course code, course name, date, start/end time, purpose (where required). Course reps can add multiple courses to one booking.
- **Flexible durations**: not limited to fixed two-hour slots.
- **Conflict prevention**: no overlapping reservations for the same hall; adjacent bookings (one ends exactly when the next begins) are allowed. **Validation happens on the server.**
- **Confirmation**: shows hall, photo, course details, department, level, date, times, status, and a countdown timer.

### Availability Statuses

| Status | Meaning |
|---|---|
| Available | No conflicting booking for the selected period |
| Booked | A confirmed booking is currently active |
| Reserved | A confirmed future booking exists |
| Pending | Awaiting admin approval; may temporarily hold the slot depending on school settings |

### Approval (Combined System)

- **Regular academic lectures**: confirmed instantly when the user is authorized, the hall is free, and policy permits.
- **Special events and examinations**: require administrator approval.
- **Departmental meetings and other activities**: approval rules defined by each school.
- Rejected or expired pending requests release any temporary hold. Admins can approve/reject with reasons and monitor deadlines.

### Countdown and Automatic Release

- Every confirmed booking has a countdown based on reliable **server time**.
- On expiry the status becomes **Expired**, the hall is released, and dashboards update.
- Expiration is handled by the backend even if users are logged out.
- **Extensions** can be requested and are rejected if they conflict with another booking.

## Campus Map and Navigation

A dedicated, interactive Campus Map page inside the platform (not just an external link).

- Zoom, pan, and search for halls and buildings
- A marker for every registered hall; tapping shows an info panel (name, photo, building, floor/block, location description, **View Details**, **Get Directions**)
- Buildings and landmarks displayed
- **Directions** via an external mapping service (e.g. Google Maps) with the ability to return to Lecture Link
- **Multiple campuses** per institution with a campus selector; markers must never appear on the wrong campus
- Admins configure campus location, buildings, landmarks, and hall coordinates, and can edit inaccurate markers

**Mapping options**: Google Maps Platform, OpenStreetMap with a suitable library, or another provider. Choice should weigh cost, coverage, licensing, and integration effort.

### Browser-only demo

The static frontend includes a local demo mode for trying the main screens without a backend. Campus, building, hall, booking, and demo profile data are kept in this browser's `localStorage`; they are not sent to a server and do not sync across devices. The yellow demo bar lets you preview different roles and reset the demo. Do not enter real personal information. The map uses Leaflet and OpenStreetMap tiles, so map tiles require an internet connection. This demo is not production authentication or secure data storage.

## Application Pages

| Area | Pages |
|---|---|
| Public | Landing page, school selection (approved and active schools only) |
| Authentication | Student and lecturer registration, login, account verification, password recovery |
| Student | Dashboard, hall details, timetable, campus map, profile |
| Lecturer | Availability, search, new booking, history, active bookings, countdown, extensions |
| Course Rep | Availability, search, booking form with multi-course entry, active bookings, history, extensions |
| School Admin | Statistics, halls, photos, campuses/buildings, map management, departments, levels, user verification, course rep approval, booking approval, history, policy settings |
| Central Admin | School applications, institution verification, approvals, environment management, platform stats, admin management |

## Notifications

In-app and email notifications for booking confirmation, approval, rejection, pending updates, expiration, extension decisions, and important venue changes.

## Security

- Secure authentication and password storage
- Role-based access control with server-side permission checks
- School-level data isolation
- Protected student information
- Secure image uploads with file validation
- Server-side booking conflict validation
- Audit logs for administrative actions
- Database access controls and regular backups

## Non-Functional Requirements

- **Performance**: efficient loading of pages, photos, and maps, including on mobile networks
- **Reliability**: dependable conflict handling and automatic expiration
- **Scalability**: more schools, users, and halls
- **Availability**: accessible during academic activities
- **Maintainability**: add features without disrupting existing ones
- **Usability**: no extensive technical knowledge required
- **Responsive UI**: clean, modern layouts for desktop and mobile

## Suggested Tech Stack

*Suggestions only; adjustable during technical planning.*

| Layer | Options |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL or Supabase |
| Authentication | Supabase Auth or equivalent |
| Image Storage | Supabase Storage or other secure cloud storage |
| Maps | Google Maps Platform or OpenStreetMap with a mapping library |
| Hosting | Vercel (frontend), suitable backend hosting, managed database and storage |

The architecture must support multi-school data isolation, reliable booking management, secure authentication, and background booking expiration.

## MVP Scope

The first release includes:

- **Platform and onboarding**: landing page, school application and approval, separate school environments
- **Users and access**: student/lecturer registration and login, course rep verification, automatic and manual verification, role-based access control
- **Admin**: school administrator dashboard, hall registration and management, photo uploads (multiple per hall), building and location info
- **Discovery**: hall details page, hall dashboard, Find a Free Lecture Hall search, date/time availability search
- **Map**: dedicated campus map page, interactive map with hall markers, campus and building search, hall info panels, directions
- **Booking**: flexible durations, conflict prevention, combined approval system, confirmation, countdown timer, automatic expiration and release, extension validation
- **Timetable**: department and level-based timetable, map access from timetable
- **Other**: basic notifications, booking history and administrative records

## Future Improvements

- Android and iOS apps
- Push notifications
- QR code verification at halls
- More advanced campus navigation
- Integration with school academic timetables and student portals
- Automated lecture schedule imports
- Booking analytics and hall usage reports
- Detailed facility and accessibility information
- Student feedback about venues
- Advanced administrative reporting

## Confirmed Product Decisions

| Area | Decision |
|---|---|
| School onboarding | Application-based |
| Student verification | Automatic and manual |
| Lecturer verification | Automatic and manual where supported |
| Course rep verification | School administrator approval |
| Booking approval | Combined |
| Regular academic bookings | Instant confirmation when permitted |
| Special events and examinations | Administrator approval |
| Student booking permission | Not allowed |
| Lecturer booking permission | Verified lecturers only |
| Course rep booking permission | Verified course reps only |
| Department and level | Assigned from verified records |
| Booking duration | Flexible |
| Booking conflicts | No overlapping reservations |
| Countdown | Server-time based |
| Hall release | Automatic |
| Student timetable | Filtered by verified department and level |
| Hall photographs | Actual photos uploaded by schools |
| Campus map | Dedicated interactive page inside Lecture Link |
| Hall map markers | Required |
| Directions | Supported through mapping integration |
| Multiple campuses | Supported |

## Vision

Lecture Link should not merely tell students where their lectures are taking place. It should help them find their way there.

**LECTURE LINK: Find a hall. Book a time. Get to class.**
