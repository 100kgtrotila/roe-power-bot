CREATE TABLE `__new_schedule_snapshots` (
	`id` integer PRIMARY KEY NOT NULL,
	`snapshot` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_schedule_snapshots`("id", "snapshot") SELECT "id", "snapshot" FROM `schedule_snapshots`;--> statement-breakpoint
DROP TABLE `schedule_snapshots`;--> statement-breakpoint
ALTER TABLE `__new_schedule_snapshots` RENAME TO `schedule_snapshots`;--> statement-breakpoint
CREATE TABLE `__new_source_state` (
	`id` integer PRIMARY KEY NOT NULL,
	`last_attempt_at` integer,
	`last_success_at` integer,
	`next_attempt_at` integer NOT NULL,
	`failure_count` integer NOT NULL,
	`unavailable` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_source_state`("id", "last_attempt_at", "last_success_at", "next_attempt_at", "failure_count", "unavailable") SELECT "id", "last_attempt_at", "last_success_at", "next_attempt_at", "failure_count", "unavailable" FROM `source_state`;--> statement-breakpoint
DROP TABLE `source_state`;--> statement-breakpoint
ALTER TABLE `__new_source_state` RENAME TO `source_state`;--> statement-breakpoint
ALTER TABLE `subscribers` ADD `source_id` text DEFAULT 'roe' NOT NULL;
