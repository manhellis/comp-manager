

📦 Competition Manager – Database Schema

Complete relational schema for multi-event scoring, judging, and live results.

⸻

Table of Contents
	1.	Users & Authentication￼
	2.	Events & Structure￼
	3.	Event Staff (Optional Login Flow)￼
	4.	Athletes & QR￼
	5.	Scoring Rules & Config￼
	6.	Scores & Results￼
	7.	Flags & Incident Management￼
	8.	Notifications￼
	9.	Timers & Scheduling (Optional)￼
	10.	Audit Logs￼
	11.	Event Templates (Optional)￼

⸻

1. Users & Authentication

users

Column	Type	Notes
id	UUID PK	
email	varchar	unique
password_hash	varchar?	nullable if SSO
name	varchar	
is_active	boolean	
created_at	timestamp	
updated_at	timestamp	


⸻

roles

Global role definitions.

Column	Type
id	UUID PK
name	varchar
description	text


⸻

user_roles

Links users → global roles.

Column	Type	FK
user_id	uuid	→ users.id
role_id	uuid	→ roles.id


⸻

2. Events & Structure

events

Column	Type	Notes
id	UUID PK	
name	varchar	
slug	varchar	unique
location	varchar	
start_date	date	
end_date	date	
status	varchar	draft/live/finished/archived
created_by	uuid	→ users.id
created_at	timestamp	
updated_at	timestamp	


⸻

event_roles

Per-event permissions for users.

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
user_id	uuid	→ users.id
role	varchar	event_admin, head_judge, viewer, etc.


⸻

event_categories

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
name	varchar	
short_code	varchar	e.g., W, M
order	int	


⸻

event_rounds

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
name	varchar	Qualifiers, Finals
order	int	
start_time	timestamp?	
end_time	timestamp?	


⸻

stations

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
round_id	uuid?	→ event_rounds.id
name	varchar	“Boulder 3”
type	varchar	boulder/lead/speed
order	int	


⸻

3. Event Staff (Optional Login Flow)

event_staff

Represents judges/volunteers for an event.
Can exist with or without a user login.

Column	Type	FK / Notes
id	UUID PK	
event_id	uuid	→ events.id
name	varchar	Shown on iPad (e.g. “Alice J.”)
role	varchar	station_judge / volunteer / head_judge
user_id	uuid?	→ users.id (optional)
pin_code	varchar?	Lightweight identity
active	boolean	
created_at	timestamp	
updated_at	timestamp	


⸻

station_assignments

Maps staff to stations.

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
station_id	uuid	→ stations.id
event_staff_id	uuid	→ event_staff.id
assigned_at	timestamp	
unassigned_at	timestamp?	


⸻

4. Athletes & QR

athletes (optional global registry)

Column	Type
id	UUID PK
full_name	varchar
date_of_birth	date?
license_number	varchar?


⸻

event_athletes

Event-local athlete list.

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
athlete_id	uuid?	→ athletes.id
category_id	uuid	→ event_categories.id
bib_number	varchar	
display_name	varchar	
qr_token	varchar	unique per event


⸻

5. Scoring Rules & Config

scoring_rulesets

Column	Type	Notes
id	UUID PK	
event_id	uuid	→ events.id
name	varchar	
scope	varchar	event/category/station
config_json	jsonb	scoring definitions


⸻

category_scoring_rules (optional)

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
category_id	uuid	→ event_categories.id
ruleset_id	uuid	→ scoring_rulesets.id


⸻

station_scoring_rules (optional)

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
station_id	uuid	→ stations.id
ruleset_id	uuid	→ scoring_rulesets.id
config_json	jsonb	optional overrides


⸻

6. Scores & Results

scores

Main scoring record per athlete per station.

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
round_id	uuid?	→ event_rounds.id
station_id	uuid	→ stations.id
event_athlete_id	uuid	→ event_athletes.id
event_staff_id	uuid	→ event_staff.id
ruleset_id	uuid	→ scoring_rulesets.id

Scoring fields

Field	Type
top_reached	boolean?
zone_reached	boolean?
attempts_to_top	int?
attempts_to_zone	int?
highest_hold	int?
time_ms	int?
penalties	int?
raw_score	numeric?
extra_data	jsonb

Metadata fields

Field	Type
status	varchar
flagged	boolean
created_at	timestamp
updated_at	timestamp


⸻

aggregate_results (optional performance table)

Column	Type
id	UUID PK
event_id	uuid
round_id	uuid?
category_id	uuid
event_athlete_id	uuid
total_score	numeric
rank	int
tie_break_info	jsonb
last_recomputed_at	timestamp


⸻

7. Flags & Incident Management

score_flags

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
score_id	uuid	→ scores.id
station_id	uuid	→ stations.id
event_athlete_id	uuid	→ event_athletes.id
flag_type	varchar	dispute/technical/etc
status	varchar	open/under_review/resolved
created_by_staff_id	uuid	→ event_staff.id
assigned_to_staff_id	uuid?	→ event_staff.id
notes	text	
resolution_notes	text	
created_at	timestamp	
updated_at	timestamp	


⸻

8. Notifications

notifications

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
sender_user_id	uuid	→ users.id
target_scope	varchar	all/judges/volunteers/station:3
message	text	
priority	varchar	normal/high
created_at	timestamp	


⸻

notification_receipts

Column	Type	FK
id	UUID PK	
notification_id	uuid	→ notifications.id
event_staff_id	uuid	→ event_staff.id
seen_at	timestamp?	
acknowledged_at	timestamp?	


⸻

9. Timers & Scheduling (Optional)

timers

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
round_id	uuid?	→ event_rounds.id
name	varchar	“Global Timer”
duration_seconds	int	
status	varchar	idle/running/paused/finished
current_started_at	timestamp?	


⸻

timer_events

Column	Type	FK
id	UUID PK	
timer_id	uuid	→ timers.id
event_type	varchar	start/pause/reset
timestamp	timestamp	
performed_by_user_id	uuid	→ users.id


⸻

10. Audit Logs

score_change_log

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
score_id	uuid	→ scores.id
changed_by_user_id	uuid	→ users.id
changed_at	timestamp	
old_value_json	jsonb	
new_value_json	jsonb	
reason	text	


⸻

event_activity_log

Column	Type	FK
id	UUID PK	
event_id	uuid	→ events.id
actor_user_id	uuid?	→ users.id
activity_type	varchar	
description	text	
metadata_json	jsonb	
created_at	timestamp	


⸻

11. Event Templates (Optional)

event_templates

Column	Type
id	UUID PK
name	varchar
description	text
base_config_json	jsonb
created_by	uuid
created_at	timestamp
updated_at	timestamp


⸻

event_template_categories

Column	Type	FK
id	UUID PK	
template_id	uuid	→ event_templates.id
name	varchar	
short_code	varchar	
order	int	


⸻

event_template_stations

Column	Type	FK
id	UUID PK	
template_id	uuid	→ event_templates.id
name	varchar	
type	varchar	
order	int	


⸻

