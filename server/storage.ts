import { 
  type User, 
  type InsertUser,
  type Connection,
  type InsertConnection,
  type Message,
  type InsertMessage,
  type Group,
  type InsertGroup,
  type Job,
  type InsertJob,
  type Event,
  type InsertEvent,
  type Post,
  type InsertPost,
  type Application,
  type InsertApplication
} from "@shared/schema";
import { randomUUID } from "crypto";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  searchUsers(query: string, currentUserId: string): Promise<User[]>;
  
  // Connection methods
  getConnections(userId: string): Promise<User[]>;
  getConnectionRequests(userId: string): Promise<Connection[]>;
  sendConnectionRequest(requesterId: string, recipientId: string): Promise<Connection>;
  updateConnectionStatus(id: string, status: "accepted" | "rejected"): Promise<Connection | undefined>;
  
  // Message methods
  getMessages(userId1: string, userId2?: string, groupId?: string): Promise<Message[]>;
  sendMessage(message: InsertMessage): Promise<Message>;
  getConversations(userId: string): Promise<any[]>;
  
  // Group methods
  getGroups(): Promise<Group[]>;
  getGroup(id: string): Promise<Group | undefined>;
  createGroup(group: InsertGroup): Promise<Group>;
  joinGroup(groupId: string, userId: string): Promise<Group | undefined>;
  
  // Job methods
  getJobs(filters?: any): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined>;
  
  // Application methods
  getApplications(jobId?: string, applicantId?: string): Promise<Application[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplication(id: string, status: "pending" | "reviewed" | "accepted" | "rejected"): Promise<Application | undefined>;
  
  // Event methods
  getEvents(): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  registerForEvent(eventId: string, userId: string): Promise<Event | undefined>;
  
  // Post methods
  getPosts(userId?: string): Promise<Post[]>;
  getPost(id: string): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  likePost(postId: string, userId: string): Promise<Post | undefined>;
  
  sessionStore: any;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private connections: Map<string, Connection>;
  private messages: Map<string, Message>;
  private groups: Map<string, Group>;
  private jobs: Map<string, Job>;
  private events: Map<string, Event>;
  private posts: Map<string, Post>;
  private applications: Map<string, Application>;
  public sessionStore: any;

  constructor() {
    this.users = new Map();
    this.connections = new Map();
    this.messages = new Map();
    this.groups = new Map();
    this.jobs = new Map();
    this.events = new Map();
    this.posts = new Map();
    this.applications = new Map();
    
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });

    // Initialize with some sample data for testing
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample users
    const sampleUsers = [
      {
        username: "zaid.farooqui",
        email: "zaid@stanford.edu",
        password: "$hashed_password",
        fullName: "Alex Johnson",
        role: "student" as const,
        institution: "Stanford University",
        title: "Computer Science Student",
        bio: "Passionate CS student interested in AI and machine learning",
        location: "Palo Alto, CA",
        skills: ["JavaScript", "Python", "React", "Machine Learning"],
        connections: 87,
        profileViews: 124,
        ranking: "#12 in CS"
      },
      {
        username: "sarah.wilson",
        email: "sarah@alumni.edu",
        password: "$hashed_password",
        fullName: "Sarah Wilson",
        role: "alumni" as const,
        institution: "MIT",
        title: "Software Engineer at Google",
        bio: "MIT alumna working on cutting-edge AI technologies",
        location: "San Francisco, CA",
        skills: ["Python", "TensorFlow", "Machine Learning", "AI"],
        connections: 234,
        profileViews: 456,
        ranking: "#5 in AI"
      }
    ];

    sampleUsers.forEach(user => {
      const id = randomUUID();
      this.users.set(id, { 
        ...user, 
        id, 
        createdAt: new Date(), 
        isOnline: false,
        profilePicture: null,
        coverPhoto: null,
        achievements: [],
        lastSeen: null
      });
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      // spread known insert fields and then ensure all User fields exist
      id,
      username: insertUser.username,
      email: insertUser.email,
      password: insertUser.password,
      fullName: insertUser.fullName,
      role: (insertUser.role || "student") as User["role"],
      institution: (insertUser.institution ?? null) as User["institution"],
      title: (insertUser.title ?? null) as User["title"],
      bio: (insertUser.bio ?? null) as User["bio"],
      location: (insertUser.location ?? null) as User["location"],
      profilePicture: insertUser.profilePicture ?? null,
      coverPhoto: insertUser.coverPhoto ?? null,
      skills: (insertUser.skills || []) as string[],
      achievements: (insertUser.achievements || []) as any[],
      connections: 0,
      profileViews: 0,
      ranking: (insertUser.ranking ?? null) as User["ranking"],
      isOnline: false,
      lastSeen: null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async searchUsers(query: string, currentUserId: string): Promise<User[]> {
    const searchTerm = query.toLowerCase();
    return Array.from(this.users.values())
      .filter(user => 
        user.id !== currentUserId &&
        (user.fullName.toLowerCase().includes(searchTerm) ||
         user.username.toLowerCase().includes(searchTerm) ||
         user.institution?.toLowerCase().includes(searchTerm))
      )
      .slice(0, 10);
  }

  // Connection methods
  async getConnections(userId: string): Promise<User[]> {
    const userConnections = Array.from(this.connections.values())
      .filter(conn => 
        conn.status === "accepted" && 
        (conn.requesterId === userId || conn.recipientId === userId)
      );
    
    const connectedUserIds = userConnections.map(conn => 
      conn.requesterId === userId ? conn.recipientId : conn.requesterId
    );
    
    return connectedUserIds
      .map(id => this.users.get(id))
      .filter((user): user is User => user !== undefined);
  }

  async getConnectionRequests(userId: string): Promise<Connection[]> {
    return Array.from(this.connections.values())
      .filter(conn => conn.recipientId === userId && conn.status === "pending");
  }

  async sendConnectionRequest(requesterId: string, recipientId: string): Promise<Connection> {
    const id = randomUUID();
    const connection: Connection = {
      id,
      requesterId,
      recipientId,
      status: "pending",
      createdAt: new Date()
    };
    this.connections.set(id, connection);
    return connection;
  }

  async updateConnectionStatus(id: string, status: "accepted" | "rejected"): Promise<Connection | undefined> {
    const connection = this.connections.get(id);
    if (!connection) return undefined;
    
    connection.status = status;
    this.connections.set(id, connection);
    return connection;
  }

  // Message methods
  async getMessages(userId1: string, userId2?: string, groupId?: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(msg => {
        if (groupId) {
          return msg.groupId === groupId;
        }
        if (userId2) {
          return (msg.senderId === userId1 && msg.recipientId === userId2) ||
                 (msg.senderId === userId2 && msg.recipientId === userId1);
        }
        return msg.senderId === userId1 || msg.recipientId === userId1;
      })
      .sort((a, b) => a.createdAt!.getTime() - b.createdAt!.getTime());
  }

  async sendMessage(message: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const newMessage: Message = {
      ...message,
      id,
      type: (message.type || "text") as Message["type"],
      // normalize optional recipient/group ids to null when missing
      recipientId: (message.recipientId ?? null) as Message["recipientId"],
      groupId: (message.groupId ?? null) as Message["groupId"],
      createdAt: new Date()
    };
    this.messages.set(id, newMessage);
    return newMessage;
  }

  async getConversations(userId: string): Promise<any[]> {
    const userMessages = await this.getMessages(userId);
    const conversations = new Map();

    userMessages.forEach(msg => {
      if (msg.groupId) {
        const group = this.groups.get(msg.groupId);
        if (group && !conversations.has(msg.groupId)) {
          conversations.set(msg.groupId, {
            id: group.id,
            name: group.name,
            type: 'group',
            lastMessage: msg.content,
            time: msg.createdAt,
            isGroup: true
          });
        }
      } else {
        const otherUserId = msg.senderId === userId ? msg.recipientId : msg.senderId;
        const otherUser = this.users.get(otherUserId!);
        if (otherUser && !conversations.has(otherUserId)) {
          conversations.set(otherUserId, {
            id: otherUser.id,
            name: otherUser.fullName,
            type: 'direct',
            lastMessage: msg.content,
            time: msg.createdAt,
            isGroup: false
          });
        }
      }
    });

    return Array.from(conversations.values()).sort((a, b) => 
      b.time.getTime() - a.time.getTime()
    );
  }

  // Group methods
  async getGroups(): Promise<Group[]> {
    return Array.from(this.groups.values());
  }

  async getGroup(id: string): Promise<Group | undefined> {
    return this.groups.get(id);
  }

  async createGroup(group: InsertGroup): Promise<Group> {
    const id = randomUUID();
    const newGroup: Group = {
      ...group,
      id,
      createdAt: new Date(),
      members: (group.members || []) as string[],
      type: (group.type || "study") as Group["type"],
      description: group.description ?? null
    };
    this.groups.set(id, newGroup);
    return newGroup;
  }

  async joinGroup(groupId: string, userId: string): Promise<Group | undefined> {
    const group = this.groups.get(groupId);
    if (!group || (group.members && group.members.includes(userId))) return group;
    
    if (!group.members) group.members = [];
    group.members.push(userId);
    this.groups.set(groupId, group);
    return group;
  }

  // Job methods
  async getJobs(filters?: any): Promise<Job[]> {
    let jobs = Array.from(this.jobs.values()).filter(job => job.isActive);
    
    if (filters?.type) {
      jobs = jobs.filter(job => job.type === filters.type);
    }
    if (filters?.location && filters.location !== 'All Locations') {
      jobs = jobs.filter(job => job.location.includes(filters.location));
    }
    
    return jobs.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async createJob(job: InsertJob): Promise<Job> {
    const id = randomUUID();
    const newJob: Job = {
      ...job,
      id,
      createdAt: new Date(),
      applications: (job.applications || []) as string[],
      isActive: job.isActive !== undefined ? job.isActive : true,
      type: (job.type || "full-time") as Job["type"],
      skills: (job.skills || []) as string[],
      requirements: (job.requirements || []) as string[]
    };
    this.jobs.set(id, newJob);
    return newJob;
  }

  async updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;
    
    const updatedJob = { ...job, ...updates };
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }

  // Application methods
  async getApplications(jobId?: string, applicantId?: string): Promise<Application[]> {
    return Array.from(this.applications.values())
      .filter(app => 
        (!jobId || app.jobId === jobId) &&
        (!applicantId || app.applicantId === applicantId)
      );
  }

  async createApplication(application: InsertApplication): Promise<Application> {
    const id = randomUUID();
    const newApplication: Application = {
      ...application,
      id,
      status: (application.status || "pending") as Application["status"],
      resume: application.resume ?? null,
      coverLetter: application.coverLetter ?? null,
      createdAt: new Date()
    };
    this.applications.set(id, newApplication);
    return newApplication;
  }

  async updateApplication(id: string, status: "pending" | "reviewed" | "accepted" | "rejected"): Promise<Application | undefined> {
    const application = this.applications.get(id);
    if (!application) return undefined;
    
    application.status = status;
    this.applications.set(id, application);
    return application;
  }

  // Event methods
  async getEvents(): Promise<Event[]> {
    return Array.from(this.events.values())
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  }

  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const newEvent: Event = {
      ...event,
      id,
      createdAt: new Date(),
      participants: (event.participants || []) as string[],
      registrationOpen: event.registrationOpen !== undefined ? event.registrationOpen : true,
      type: (event.type || "webinar") as Event["type"],
      location: event.location ?? null,
      endDate: event.endDate ?? null,
      maxParticipants: event.maxParticipants ?? null
    };
    this.events.set(id, newEvent);
    return newEvent;
  }

  async registerForEvent(eventId: string, userId: string): Promise<Event | undefined> {
    const event = this.events.get(eventId);
    if (!event || (event.participants && event.participants.includes(userId))) return event;
    
    if (!event.participants) event.participants = [];
    if (event.maxParticipants && event.participants.length >= event.maxParticipants) {
      return event;
    }
    
    event.participants.push(userId);
    this.events.set(eventId, event);
    return event;
  }

  // Post methods
  async getPosts(userId?: string): Promise<Post[]> {
    let posts = Array.from(this.posts.values());
    
    if (userId) {
      posts = posts.filter(post => post.authorId === userId);
    }
    
    return posts.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async createPost(post: InsertPost): Promise<Post> {
    const id = randomUUID();
    const newPost: Post = {
      ...post,
      id,
      createdAt: new Date(),
      likes: (post.likes || []) as string[],
      comments: (post.comments || []) as any[],
      shares: post.shares || 0,
      attachments: (post.attachments || []) as string[],
      type: (post.type || "post") as Post["type"],
      authorId: post.authorId
    };
    this.posts.set(id, newPost);
    return newPost;
  }

  async likePost(postId: string, userId: string): Promise<Post | undefined> {
    const post = this.posts.get(postId);
    if (!post) return undefined;
    
    if (!post.likes) post.likes = [];
    if (post.likes.includes(userId)) {
      post.likes = post.likes.filter(id => id !== userId);
    } else {
      post.likes.push(userId);
    }
    
    this.posts.set(postId, post);
    return post;
  }
}

// export storage instance; start with MemStorage and swap to MongoStorage asynchronously if configured
let storage: IStorage = new MemStorage();

if (process.env.MONGODB_URL) {
  // attempt to load MongoStorage asynchronously and replace the in-memory storage if successful
  import("./storage-mongo")
    .then((mod) => {
      try {
        storage = new mod.MongoStorage();
        console.log("using MongoStorage (MONGODB_URL detected)");
      } catch (err) {
        console.error("failed to initialize MongoStorage, continuing with MemStorage:", err);
      }
    })
    .catch((err) => {
      console.error("failed to load MongoStorage module, continuing with MemStorage:", err);
    });
}

export { storage };
