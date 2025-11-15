1. Authentication & Role Management

1.1 User Accounts & Login
	•	Email/password or SSO login.
	•	Session handling that works well on iPads (PWA or mobile web).
	•	Logout and session timeout behavior.

1.2 Role-Based Access Control (RBAC)
	•	Global roles: admin, organizer, judge, volunteer, spectator (public).
	•	Event-scoped roles:
	•	event_admin, head_judge, station_judge, volunteer, viewer.
	•	UI and navigation filtered by role and event:
	•	Users only see pages/actions relevant to their permissions.

1.3 Station Assignment
	•	Map users/devices to specific:
	•	Events.
	•	Stations/routes (e.g., “Boulder 3 judge”).
	•	Organizer UI to:
	•	View current assignments.
	•	Quickly reassign judges/volunteers during the event.

⸻

2. Event Management

2.1 Event Creation & Configuration
	•	Create events with:
	•	Name, slug, date(s), location.
	•	Status: draft, live, finished, archived.
	•	Define competition structure:
	•	Categories (e.g., Women’s, Men’s, Youth).
	•	Stations/routes (name, type, order).
	•	Optional rounds/phases (qualifiers, semis, finals).

2.2 Event Templates & Duplication
	•	Save event templates that include:
	•	Default categories.
	•	Default stations/routes.
	•	Default scoring rules.
	•	Create new events from a template.
	•	“Duplicate event” to reuse configuration from a past event (with scores cleared).

2.3 Athlete Management
	•	Import athletes via CSV (name, category, bib, etc.).
	•	Manually add/edit athletes in UI.
	•	Assign athletes to:
	•	Event.
	•	Category (and optionally round).

⸻

3. Scoring Rules & Ranking

3.1 Scoring Rule Configuration
	•	Per-event (and optional per-category/station) scoring rules:
	•	Bouldering-style: tops, zones, attempts to top, attempts to zone.
	•	Lead-style: highest hold, scoring scales.
	•	Time-based: race times, penalties, best time wins.
	•	Configure:
	•	Tie-breaking rules.
	•	Best-of-N routes/problems, if needed.

3.2 Scoring Engine
	•	Translate judge input into:
	•	Per-station score for each athlete.
	•	Aggregated totals per category/round.
	•	Recompute rankings when:
	•	Scores are created/updated.
	•	Scoring rules are changed (admin-triggered recalculation).

⸻

4. Athlete Identification & QR System

4.1 QR Code Generation
	•	Generate unique QR token per athlete per event.
	•	Bulk generation of:
	•	QR badges/labels with athlete name, bib, category, QR code.
	•	Export printable PDF sheets for:
	•	Badges.
	•	Scorecard labels.

4.2 Athlete Lookup via QR & Search
	•	Judge/volunteer UI:
	•	Camera-based QR scanning to load athlete record.
	•	Fallback search:
	•	By bib number.
	•	By name (full/partial).

4.3 Athlete Self-View
	•	When an athlete’s QR is scanned in “view mode” (or via a simple URL):
	•	Show their scores by station.
	•	Show their total score and rank within category (when available).
	•	Indicate if some scores are missing or under review.

⸻

5. Judge & Volunteer Scoring Workflow

5.1 Judge/Volunteer Dashboard
	•	Event-specific dashboard showing:
	•	Assigned station(s).
	•	Current round.
	•	Global event timer (read-only for judges/volunteers).
	•	Snapshot of:
	•	Athletes assigned to that station.
	•	Those already scored vs not scored.

5.2 Score Entry Flow
	•	For an assigned station:
	•	Scan athlete QR → load athlete detail.
	•	Station pre-selected (or selectable, depending on assignment).
	•	Score entry form:
	•	Fields depend on scoring type (e.g., attempts, tops/zones, time, penalties).
	•	Validation on required fields and ranges.
	•	Submit:
	•	Save score to backend.
	•	Show confirmation and updated score for that athlete/station.

5.3 Score Editing & Correction
	•	Judges/volunteers can:
	•	View a list of their recently submitted scores.
	•	Edit/correct scores for a configurable window or until the score is “locked”.
	•	Score statuses:
	•	pending (initial).
	•	verified (checked by head judge).
	•	locked (final; only admin/head judge can change).

5.4 Station & Event Context
	•	For each station:
	•	List of athletes assigned or expected.
	•	Score status per athlete:
	•	Not attempted / completed / flagged.
	•	Optional simple “who’s up next” indicator if running order is implemented.

⸻

6. Issue Flagging & Incident Management

6.1 Flagging Scores
	•	Judges/volunteers can flag a score or attempt with:
	•	Flag type (e.g., “illegible scorecard”, “rule dispute”, “technical issue”).
	•	Optional notes/comments.

6.2 Head Judge Review Tools
	•	Head judge/admin “Issues” view:
	•	List of all flagged scores.
	•	Filters: station, category, flag type, status.
	•	Actions:
	•	Open a flagged score.
	•	See existing score + notes.
	•	Edit/override score.
	•	Mark flag as:
	•	under_review → resolved with a resolution note.

⸻

7. Notifications & Messaging

7.1 Broadcast to Volunteers/Judges
	•	Organizer/head judge UI to send announcements:
	•	To all volunteers/judges in an event.
	•	To a subset: by station or role.
	•	Example messages:
	•	“Round 1 extended by 10 minutes.”
	•	“Station 3 paused; please wait for instructions.”
	•	“Rule change for problem 5.”

7.2 Receiving Notifications
	•	In judge/volunteer UI:
	•	Notifications panel or banner.
	•	Each message shows:
	•	Sender (e.g., “Head Judge”).
	•	Timestamp.
	•	Message content.
	•	Optional:
	•	“Mark as read” or simple acknowledgment for high-priority messages.

⸻

8. Global Event Timer & Scheduling

8.1 Admin Timer Controls
	•	Per event or per round:
	•	Start, pause, reset timer.
	•	Set duration (e.g., 2-hour window, 5-minute rotation).
	•	Record timer events:
	•	When started/stopped for audit/history.

8.2 Timer Display
	•	Timer visible:
	•	In admin panel with control buttons.
	•	On judge/volunteer dashboards as read-only countdown or elapsed time.
	•	Optional:
	•	Color change or indicator near end-of-round.

⸻

9. Live Leaderboards & Spectator View

9.1 Public Event Page
	•	Public URL /events/:slug:
	•	Event title, date, description (optional).
	•	Leaderboard section:
	•	Category selector.
	•	Table of athletes with:
	•	Name, bib, category.
	•	Total score/time.
	•	Rank.

9.2 Athlete Detail View
	•	From leaderboard:
	•	Click/tap athlete to see:
	•	Per-station scores.
	•	Attempts/time details if relevant.
	•	Their rank and total.

9.3 Updating Results
	•	For now:
	•	Leaderboard can poll the backend periodically (e.g., every 10–30 seconds), or
	•	Update only on manual refresh (simplest MVP).
	•	Later:
	•	Could upgrade to real-time push, but not required now.

⸻

10. Results Export & Reporting

10.1 Final Results Export
	•	Export final results by:
	•	Event.
	•	Category.
	•	Round (if implemented).
	•	Formats:
	•	CSV (for spreadsheets, federation uploads).
	•	Optional PDF summary.

Content includes:
	•	Athlete identification (name, bib, category).
	•	Per-station results.
	•	Total score/time.
	•	Final rank.

10.2 Basic Organizer Reporting
	•	Simple admin views:
	•	Athletes per category.
	•	Completion status per station (e.g., “85% of athletes scored”).
	•	Counts of flagged issues and their statuses.

⸻

11. Audit & History

11.1 Score Change Log
	•	For each score:
	•	Store history:
	•	Old value → new value.
	•	Who made the change.
	•	When it happened.
	•	Optional reason comment.
	•	UI in admin/head judge area to:
	•	Inspect change history for a specific athlete or station.

11.2 Event Activity Log
	•	High-level event log entries:
	•	Event status changes (draft → live → finished).
	•	Bulk imports (e.g., athletes).
	•	Major configuration changes (e.g., scoring rule updates).
	•	Timer start/stop events (optional).
