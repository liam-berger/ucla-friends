import { ChatMessage, EventItem } from "../types";

export const seedEvents: EventItem[] = [
  {
    id: "evt-1",
    title: "Dinner at B-Plate",
    description: "Quick dinner run in one hour. Open to new people.",
    hostId: "usr-maya",
    hostName: "Maya",
    category: "Food",
    location: "B-Plate, Sunset Village",
    startsAt: "Today, 6:30 PM",
    maxSize: 6,
    attendeeIds: ["usr-maya", "usr-leo"],
    attendees: ["Maya", "Leo"]
  },
  {
    id: "evt-2",
    title: "Math 33A Study Sprint",
    description: "Final prep + practice set in Powell.",
    hostId: "usr-arjun",
    hostName: "Arjun",
    category: "Study",
    location: "Powell Library",
    startsAt: "Today, 7:30 PM",
    maxSize: 8,
    attendeeIds: ["usr-arjun"],
    attendees: ["Arjun"]
  },
  {
    id: "evt-3",
    title: "Sunrise Hike at Temescal",
    description: "Carpool leaves early. Bring water and snacks.",
    hostId: "usr-nina",
    hostName: "Nina",
    category: "Sports",
    location: "Meet at De Neve Turnaround",
    startsAt: "Saturday, 5:45 AM",
    maxSize: 10,
    attendeeIds: ["usr-nina", "usr-daniel", "usr-sara"],
    attendees: ["Nina", "Daniel", "Sara"]
  }
];

export const seedMessages: ChatMessage[] = [
  {
    id: "msg-1",
    conversationId: "dm-maya",
    senderId: "usr-maya",
    sender: "Maya",
    text: "Hey! Want to join dinner later?",
    sentAt: "5:02 PM"
  },
  {
    id: "msg-2",
    conversationId: "event-evt-1",
    senderId: "usr-leo",
    sender: "Leo",
    text: "I can get there by 6:40.",
    sentAt: "5:15 PM",
    reactions: { heart: ["usr-maya"] }
  }
];
