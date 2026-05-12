const test = require("node:test");
const assert = require("node:assert/strict");
import { dedupeEventAttendees, getHostedEvents, getJoinEventState } from "../src/domain/eventState";
import { EVENT_CATEGORIES, FEED_FILTER_OPTIONS } from "../src/domain/events";
import { getReportReasonLabel, isReportReason, validateReportInput } from "../src/domain/moderation";
import { buildDefaultProfile, buildDisplayNameFromEmail } from "../src/domain/profile";
import {
  buildStartsAt,
  canJoinEvent,
  validateCommunityText,
  validateEventDraft,
  validateMessageText,
  validateUclaEmail
} from "../src/domain/validation";
import type { EventItem } from "../src/types";

test("event categories stay aligned with feed filters", () => {
  assert.deepEqual(EVENT_CATEGORIES, ["Food", "Study", "Sports", "Social", "Dorm", "Other"]);
  assert.deepEqual(FEED_FILTER_OPTIONS, ["All", "Happening Now", ...EVENT_CATEGORIES]);
});

test("validateUclaEmail accepts UCLA domains and rejects others", () => {
  assert.equal(validateUclaEmail("student@ucla.edu"), null);
  assert.equal(validateUclaEmail("student@g.ucla.edu"), null);
  assert.match(validateUclaEmail("student@berkeley.edu") ?? "", /UCLA email address/);
  assert.match(validateUclaEmail("student@gmail.com") ?? "", /UCLA email address/);
});

test("buildDisplayNameFromEmail turns UCLA email names into readable defaults", () => {
  assert.equal(buildDisplayNameFromEmail("maya.chen@g.ucla.edu"), "Maya Chen");
  assert.equal(buildDefaultProfile("usr-1", "leo_kim@ucla.edu").displayName, "Leo Kim");
});

test("validateEventDraft enforces required fields and valid group size", () => {
  assert.equal(
    validateEventDraft({
      title: "B-Cafe lunch",
      location: "Ackerman",
      date: "Today",
      time: "12:30 PM",
      description: "",
      maxSize: 4,
      category: "Food"
    }),
    null
  );

  assert.match(
    validateEventDraft({
      title: "   ",
      location: "Ackerman",
      date: "Today",
      time: "12:30 PM",
      description: "",
      maxSize: 4,
      category: "Food"
    }) ?? "",
    /event title/
  );

  assert.match(
    validateEventDraft({
      title: "B-Cafe lunch",
      location: "Ackerman",
      date: "Today",
      time: "12:30 PM",
      description: "",
      maxSize: 1,
      category: "Food"
    }) ?? "",
    /at least 2/
  );

  assert.match(
    validateEventDraft({
      title: "Huge party",
      location: "Ackerman",
      date: "Today",
      time: "9:00 PM",
      description: "",
      maxSize: 51,
      category: "Social"
    }) ?? "",
    /at most 50/
  );
});

test("canJoinEvent rejects duplicate joins and full events", () => {
  const baseEvent: EventItem = {
    id: "evt-1",
    title: "Sunset walk",
    description: "Walk around campus",
    hostId: "usr-maya",
    hostName: "Maya",
    category: "Social",
    location: "Janss Steps",
    startsAt: "Today 7:00 PM",
    maxSize: 3,
    attendeeIds: ["usr-maya", "usr-leo"],
    attendees: ["Maya", "Leo"]
  };

  assert.equal(canJoinEvent(baseEvent, "usr-nina"), null);
  assert.match(canJoinEvent(baseEvent, "usr-maya") ?? "", /already joined/);
  assert.match(
    canJoinEvent(
      { ...baseEvent, attendeeIds: ["usr-maya", "usr-leo", "usr-nina"], attendees: ["Maya", "Leo", "Nina"] },
      "usr-omar"
    ) ?? "",
    /already full/
  );
});

test("getJoinEventState returns stable CTA labels and disabled states", () => {
  const baseEvent: EventItem = {
    id: "evt-join",
    title: "Study break",
    description: "Snacks on Bruin Walk",
    hostId: "usr-maya",
    hostName: "Maya",
    category: "Social",
    location: "Bruin Walk",
    startsAt: "Tonight 8:00 PM",
    maxSize: 3,
    attendeeIds: ["usr-maya", "usr-leo"],
    attendees: ["Maya", "Leo"]
  };

  assert.deepEqual(getJoinEventState(baseEvent, "usr-nina"), { label: "Join", disabled: false });
  assert.deepEqual(getJoinEventState(baseEvent, "usr-maya"), { label: "Joined", disabled: true });
  assert.deepEqual(
    getJoinEventState(
      { ...baseEvent, attendeeIds: ["usr-maya", "usr-leo", "usr-nina"], attendees: ["Maya", "Leo", "Nina"] },
      "usr-omar"
    ),
    { label: "Full", disabled: true }
  );
});

test("dedupeEventAttendees keeps first attendee entry for each user id", () => {
  const event: EventItem = {
    id: "evt-dup",
    title: "Duplicate join",
    description: "Same user joined twice",
    hostId: "usr-maya",
    hostName: "Maya",
    category: "Social",
    location: "Ackerman",
    startsAt: "Today 5:00 PM",
    maxSize: 4,
    attendeeIds: ["usr-maya", "usr-ved", "usr-ved"],
    attendees: ["Maya", "Vedvyas07", "Vedvyas07"]
  };

  assert.deepEqual(dedupeEventAttendees(event).attendeeIds, ["usr-maya", "usr-ved"]);
  assert.deepEqual(dedupeEventAttendees(event).attendees, ["Maya", "Vedvyas07"]);
});

test("getHostedEvents only returns events created by the current user", () => {
  const events: EventItem[] = [
    {
      id: "evt-1",
      title: "Dinner",
      description: "Food",
      hostId: "usr-maya",
      hostName: "Maya",
      category: "Food",
      location: "BPlate",
      startsAt: "Today 6:00 PM",
      maxSize: 4,
      attendeeIds: ["usr-maya"],
      attendees: ["Maya"]
    },
    {
      id: "evt-2",
      title: "Study",
      description: "Library",
      hostId: "usr-leo",
      hostName: "Leo",
      category: "Study",
      location: "Powell",
      startsAt: "Tonight 8:00 PM",
      maxSize: 6,
      attendeeIds: ["usr-leo"],
      attendees: ["Leo"]
    }
  ];

  assert.deepEqual(
    getHostedEvents(events, "usr-maya").map((event) => event.id),
    ["evt-1"]
  );
  assert.deepEqual(getHostedEvents(events, "usr-nina"), []);
});

test("validateMessageText rejects empty messages", () => {
  assert.equal(validateMessageText("See you there"), null);
  assert.match(validateMessageText("   ") ?? "", /Write a message/);
  assert.match(validateMessageText("go die") ?? "", /abusive content/);
});

test("validateCommunityText blocks obvious threatening or abusive text", () => {
  assert.equal(validateCommunityText("About section", "I like hikes and board games."), null);
  assert.match(validateCommunityText("Event title", "doxx someone") ?? "", /abusive content/);
});

test("buildStartsAt combines trimmed date and time", () => {
  assert.equal(buildStartsAt(" Today ", " 6:30 PM "), "Today 6:30 PM");
});

test("report reasons are validated and labelled", () => {
  assert.equal(isReportReason("harassment"), true);
  assert.equal(isReportReason("random"), false);
  assert.equal(validateReportInput("unsafe"), null);
  assert.match(validateReportInput(null) ?? "", /report reason/);
  assert.equal(getReportReasonLabel("misleading"), "Misleading event");
});
