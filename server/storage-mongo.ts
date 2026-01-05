import { type User, type InsertUser, type Connection, type InsertConnection, type Message, type InsertMessage, type Group, type InsertGroup, type Job, type InsertJob, type Event, type InsertEvent, type Post, type InsertPost, type Application, type InsertApplication } from "@shared/schema";
import { getDb } from "./mongoClient";
import type { IStorage } from "./storage";
import { randomUUID } from "crypto";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

function normalize<T extends Record<string, any>>(obj: any, defaults: Record<string, any>): T {
  const out: any = { ...(obj || {}) };
  for (const k of Object.keys(defaults)) {
    if (out[k] === undefined) out[k] = defaults[k];
  }
  return out as T;
}

export class MongoStorage implements IStorage {
  public sessionStore: any;

  constructor() {
    this.sessionStore = new MemoryStore({ checkPeriod: 86400000 });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const db = await getDb();
    const u = await db.collection("users").findOne({ id });
    if (!u) return undefined;
    return normalize<User>(u as any, {
      institution: null,
      title: null,
      bio: null,
      location: null,
      profilePicture: null,
      coverPhoto: null,
      skills: [],
      achievements: [],
      ranking: null,
      lastSeen: null
    });
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const db = await getDb();
    const u = await db.collection("users").findOne({ username });
    if (!u) return undefined;
    return this.getUser(u.id as string) as Promise<User | undefined>;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const db = await getDb();
    const u = await db.collection("users").findOne({ email });
    if (!u) return undefined;
    return this.getUser(u.id as string) as Promise<User | undefined>;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const db = await getDb();
    const id = randomUUID();
    const user: User = {
      id,
      username: insertUser.username,
      email: insertUser.email,
      password: insertUser.password,
      fullName: insertUser.fullName,
      role: (insertUser.role || "student") as User["role"],
      institution: insertUser.institution ?? null,
      title: insertUser.title ?? null,
      bio: insertUser.bio ?? null,
      location: insertUser.location ?? null,
      profilePicture: insertUser.profilePicture ?? null,
      coverPhoto: insertUser.coverPhoto ?? null,
      skills: (insertUser.skills || []) as string[],
      achievements: (insertUser.achievements || []) as any[],
      connections: 0,
      profileViews: 0,
      ranking: insertUser.ranking ?? null,
      isOnline: false,
      lastSeen: null,
      createdAt: new Date()
    };
    await db.collection("users").insertOne(user as any);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const db = await getDb();
    const res = await db.collection("users").findOneAndUpdate({ id }, { $set: updates }, { returnDocument: "after" as const });
    if (!res.value) return undefined;
    return this.getUser(res.value.id as string) as Promise<User | undefined>;
  }

  async searchUsers(query: string, currentUserId: string): Promise<User[]> {
    const db = await getDb();
    const regex = new RegExp(query, "i");
    const users = await db
      .collection("users")
      .find({ id: { $ne: currentUserId }, $or: [{ fullName: regex }, { username: regex }, { institution: regex }] })
      .limit(10)
      .toArray();
    return users.map((u: any) => normalize<User>(u, { institution: null, title: null, bio: null, location: null, profilePicture: null, coverPhoto: null, skills: [], achievements: [], ranking: null, lastSeen: null }));
  }

  // Connection methods
  async getConnections(userId: string): Promise<User[]> {
    const db = await getDb();
    const conns = await db
      .collection("connections")
      .find({ status: "accepted", $or: [{ requesterId: userId }, { recipientId: userId }] })
      .toArray();
    const ids = conns.map((c: any) => (c.requesterId === userId ? c.recipientId : c.requesterId));
    const users = await db.collection("users").find({ id: { $in: ids } }).toArray();
    return users.map((u: any) => normalize<User>(u, { institution: null, title: null, bio: null, location: null, profilePicture: null, coverPhoto: null, skills: [], achievements: [], ranking: null, lastSeen: null }));
  }

  async getConnectionRequests(userId: string): Promise<Connection[]> {
    const db = await getDb();
    const requests = await db.collection("connections").find({ recipientId: userId, status: "pending" }).toArray();
    return requests as unknown as Connection[];
  }

  async sendConnectionRequest(requesterId: string, recipientId: string): Promise<Connection> {
    const db = await getDb();
    const id = randomUUID();
    const connection: Connection = { id, requesterId, recipientId, status: "pending", createdAt: new Date() };
    await db.collection("connections").insertOne(connection as any);
    return connection;
  }

  async updateConnectionStatus(id: string, status: "accepted" | "rejected"): Promise<Connection | undefined> {
    const db = await getDb();
    const res = await db.collection("connections").findOneAndUpdate({ id }, { $set: { status } }, { returnDocument: "after" as const });
    return (res.value as unknown) as Connection | undefined;
  }

  // Message methods
  async getMessages(userId1: string, userId2?: string, groupId?: string): Promise<Message[]> {
    const db = await getDb();
    const query: any = {};
    if (groupId) query.groupId = groupId;
    else if (userId2) query.$or = [{ senderId: userId1, recipientId: userId2 }, { senderId: userId2, recipientId: userId1 }];
    else query.$or = [{ senderId: userId1 }, { recipientId: userId1 }];
    const msgs = await db.collection("messages").find(query).sort({ createdAt: 1 }).toArray();
    return msgs as unknown as Message[];
  }

  async sendMessage(message: InsertMessage): Promise<Message> {
    const db = await getDb();
    const id = randomUUID();
    const msg: Message = {
      ...(message as any),
      id,
      type: (message.type || "text") as Message["type"],
      recipientId: (message.recipientId ?? null) as Message["recipientId"],
      groupId: (message.groupId ?? null) as Message["groupId"],
      createdAt: new Date()
    };
    await db.collection("messages").insertOne(msg as any);
    return msg;
  }

  async getConversations(userId: string): Promise<any[]> {
    const db = await getDb();
    const msgs = await db.collection("messages").find({ $or: [{ senderId: userId }, { recipientId: userId }] }).toArray();
    const conversations = new Map();
    msgs.forEach((msg: any) => {
      if (msg.groupId) {
        if (!conversations.has(msg.groupId))
          conversations.set(msg.groupId, { id: msg.groupId, name: msg.groupId, type: "group", lastMessage: msg.content, time: msg.createdAt, isGroup: true });
      } else {
        const other = msg.senderId === userId ? msg.recipientId : msg.senderId;
        if (!conversations.has(other))
          conversations.set(other, { id: other, name: other, type: "direct", lastMessage: msg.content, time: msg.createdAt, isGroup: false });
      }
    });
    return Array.from(conversations.values()).sort((a: any, b: any) => b.time - a.time);
  }

  // Group methods
  async getGroups(): Promise<Group[]> {
    const db = await getDb();
    const groups = await db.collection("groups").find().toArray();
    return groups.map((g: any) => normalize<Group>(g, { description: null, members: [] }));
  }

  async getGroup(id: string): Promise<Group | undefined> {
    const db = await getDb();
    const g = await db.collection("groups").findOne({ id });
    if (!g) return undefined;
    return normalize<Group>(g, { description: null, members: [] });
  }

  async createGroup(group: InsertGroup): Promise<Group> {
    const db = await getDb();
    const id = randomUUID();
    const newGroup: Group = normalize<Group>({ ...(group as any), id, createdAt: new Date() }, { description: null, members: [] });
    await db.collection("groups").insertOne(newGroup as any);
    return newGroup;
  }

  async joinGroup(groupId: string, userId: string): Promise<Group | undefined> {
    const db = await getDb();
    const group = await db.collection("groups").findOne({ id: groupId });
    if (!group) return undefined;
    group.members = group.members || [];
    if (!group.members.includes(userId)) {
      group.members.push(userId);
      await db.collection("groups").updateOne({ id: groupId }, { $set: { members: group.members } });
    }
    return normalize<Group>(group as any, { description: null, members: [] });
  }

  // Job methods
  async getJobs(filters?: any): Promise<Job[]> {
    const db = await getDb();
    const query: any = { isActive: true };
    if (filters?.type) query.type = filters.type;
    if (filters?.location && filters.location !== "All Locations") query.location = { $regex: filters.location };
    const jobs = await db.collection("jobs").find(query).sort({ createdAt: -1 }).toArray();
    return jobs.map((j: any) => normalize<Job>(j, { applications: [], skills: [], requirements: [] }));
  }

  async getJob(id: string): Promise<Job | undefined> {
    const db = await getDb();
    const j = await db.collection("jobs").findOne({ id });
    if (!j) return undefined;
    return normalize<Job>(j, { applications: [], skills: [], requirements: [] });
  }

  async createJob(job: InsertJob): Promise<Job> {
    const db = await getDb();
    const id = randomUUID();
    const newJob: Job = normalize<Job>({ ...(job as any), id, createdAt: new Date(), isActive: job.isActive !== undefined ? job.isActive : true }, { applications: [], skills: [], requirements: [] });
    await db.collection("jobs").insertOne(newJob as any);
    return newJob;
  }

  async updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined> {
    const db = await getDb();
    const res = await db.collection("jobs").findOneAndUpdate({ id }, { $set: updates }, { returnDocument: "after" as const });
    if (!res.value) return undefined;
    return this.getJob(res.value.id as string) as Promise<Job | undefined>;
  }

  // Application methods
  async getApplications(jobId?: string, applicantId?: string): Promise<Application[]> {
    const db = await getDb();
    const query: any = {};
    if (jobId) query.jobId = jobId;
    if (applicantId) query.applicantId = applicantId;
    const apps = await db.collection("applications").find(query).toArray();
    return apps as unknown as Application[];
  }

  async createApplication(application: InsertApplication): Promise<Application> {
    const db = await getDb();
    const id = randomUUID();
    const newApp: Application = normalize<Application>({ ...(application as any), id, status: (application.status || "pending") as Application["status"], resume: application.resume ?? null, coverLetter: application.coverLetter ?? null, createdAt: new Date() }, { resume: null, coverLetter: null });
    await db.collection("applications").insertOne(newApp as any);
    return newApp;
  }

  async updateApplication(id: string, status: "pending" | "reviewed" | "accepted" | "rejected"): Promise<Application | undefined> {
    const db = await getDb();
    const res = await db.collection("applications").findOneAndUpdate({ id }, { $set: { status } }, { returnDocument: "after" as const });
    return (res.value as unknown) as Application | undefined;
  }

  // Event methods
  async getEvents(): Promise<Event[]> {
    const db = await getDb();
    const events = await db.collection("events").find().sort({ startDate: 1 }).toArray();
    return events.map((e: any) => normalize<Event>(e, { participants: [], registrationOpen: true, location: null, endDate: null, maxParticipants: null }));
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const db = await getDb();
    const e = await db.collection("events").findOne({ id });
    if (!e) return undefined;
    return normalize<Event>(e, { participants: [], registrationOpen: true, location: null, endDate: null, maxParticipants: null });
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const db = await getDb();
    const id = randomUUID();
    const newEvent: Event = normalize<Event>({ ...(event as any), id, createdAt: new Date(), participants: (event.participants || []) as string[], registrationOpen: event.registrationOpen !== undefined ? event.registrationOpen : true, type: (event.type || "webinar") as Event["type"], location: event.location ?? null, endDate: event.endDate ?? null, maxParticipants: event.maxParticipants ?? null }, { participants: [], registrationOpen: true, location: null, endDate: null, maxParticipants: null });
    await db.collection("events").insertOne(newEvent as any);
    return newEvent;
  }

  async registerForEvent(eventId: string, userId: string): Promise<Event | undefined> {
    const db = await getDb();
    const ev = await db.collection("events").findOne({ id: eventId });
    if (!ev) return undefined;
    ev.participants = ev.participants || [];
    if (ev.participants.includes(userId)) return normalize<Event>(ev as any, { participants: [], registrationOpen: true, location: null, endDate: null, maxParticipants: null });
    if (ev.maxParticipants && ev.participants.length >= ev.maxParticipants) return normalize<Event>(ev as any, { participants: [], registrationOpen: true, location: null, endDate: null, maxParticipants: null });
    ev.participants.push(userId);
    await db.collection("events").updateOne({ id: eventId }, { $set: { participants: ev.participants } });
    return normalize<Event>(ev as any, { participants: [], registrationOpen: true, location: null, endDate: null, maxParticipants: null });
  }

  // Post methods
  async getPosts(userId?: string): Promise<Post[]> {
    const db = await getDb();
    const query: any = {};
    if (userId) query.authorId = userId;
    const posts = await db.collection("posts").find(query).sort({ createdAt: -1 }).toArray();
    return posts.map((p: any) => normalize<Post>(p, { likes: [], comments: [], attachments: [], shares: 0 }));
  }

  async getPost(id: string): Promise<Post | undefined> {
    const db = await getDb();
    const p = await db.collection("posts").findOne({ id });
    if (!p) return undefined;
    return normalize<Post>(p, { likes: [], comments: [], attachments: [], shares: 0 });
  }

  async createPost(post: InsertPost): Promise<Post> {
    const db = await getDb();
    const id = randomUUID();
    const newPost: Post = normalize<Post>({ ...(post as any), id, createdAt: new Date(), likes: (post.likes || []) as string[], comments: (post.comments || []) as any[], shares: post.shares || 0, attachments: (post.attachments || []) as string[], type: (post.type || "post") as Post["type"], authorId: post.authorId }, { likes: [], comments: [], attachments: [], shares: 0 });
    await db.collection("posts").insertOne(newPost as any);
    return newPost;
  }

  async likePost(postId: string, userId: string): Promise<Post | undefined> {
    const db = await getDb();
    const post = await db.collection("posts").findOne({ id: postId });
    if (!post) return undefined;
    post.likes = post.likes || [];
    if (post.likes.includes(userId)) post.likes = post.likes.filter((id: string) => id !== userId);
    else post.likes.push(userId);
    await db.collection("posts").updateOne({ id: postId }, { $set: { likes: post.likes } });
    return normalize<Post>(post as any, { likes: [], comments: [], attachments: [], shares: 0 });
  }

  // end of class
}
