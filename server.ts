import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  User, Post, Community, ChatMessage, ContactExchange, 
  Business, Payment, Report, Notification, Product, UserRole, Comment
} from "./src/types.js";

const app = express();
const PORT = 3000;

// Path to data store
const DB_DIR = path.join(process.cwd(), "src", "db");
const DB_FILE = path.join(DB_DIR, "data-store.json");

// Ensure db directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Initial/Seed Data
const DEFAULT_COMMUNITIES: Community[] = [
  { id: "comm_ug", name: "University of Ghana", description: "Legon campus official hub for student news, discussions, and updates.", image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_knust", name: "KNUST", description: "Kwame Nkrumah University of Science and Technology campus forum for tech and sciences.", image: "https://images.unsplash.com/photo-1562774053-701939374585?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_upsa", name: "UPSA", description: "University of Professional Studies, Accra. Platform for business and professional students.", image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_ucc", name: "UCC", description: "University of Cape Coast official student circle. Excellent ocean side academia discussions.", image: "https://images.unsplash.com/photo-1498243691581-b148c5c3ef44?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_atu", name: "Accra Technical University", description: "ATU campus official student board, news, and marketplace discussions.", image: "https://images.unsplash.com/photo-1562774053-701939374585?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_kstu", name: "Kumasi Technical University", description: "KsTU student board, tech forums and active trade channels.", image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_ashesi", name: "Ashesi University", description: "Ashesi student circle centering on engineering, computer science, and leadership.", image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_htu", name: "Ho Technical University", description: "HTU official student board, campus news, and Ho community chats.", image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_uhas", name: "University of Health and Allied Sciences", description: "UHAS student forum focusing on medical research, health sciences, and campus news.", image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_nursing", name: "Nursing Students", description: "A nationwide community connecting student nurses across Ghana.", image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_cs", name: "Computer Science", description: "Coding help, campus hackathons, project collabs, and Ghanaian tech job postings.", image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" },
  { id: "comm_intl", name: "International Students", description: "A home away from home. Guide for accommodation, visas, and student life in Ghana.", image: "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=600&auto=format&fit=crop&q=60", members: [], admin: "dasonchris47@gmail.com" }
];

const DEFAULT_USERS: User[] = [
  { id: "user_dasonchris", name: "Chris Dason", email: "dasonchris47@gmail.com", school: "University of Ghana", country: "Ghana", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=dason", isPremium: true, role: "admin", verified: true, createdAt: new Date().toISOString() },
  { id: "user_admin", name: "Campus Moderator", email: "admin@studenthub.edu.gh", school: "UPSA", country: "Ghana", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=admin", isPremium: true, role: "admin", verified: true, createdAt: new Date().toISOString() },
  { id: "user_selorm", name: "Selorm Doe", email: "selorm@ug.edu.gh", school: "University of Ghana", country: "Ghana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=selorm", isPremium: false, role: "student", verified: true, createdAt: new Date().toISOString() },
  { id: "user_kwame", name: "Kwame Appiah", email: "kwame@knust.edu.gh", school: "KNUST", country: "Ghana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=kwame", isPremium: true, role: "student", verified: true, createdAt: new Date().toISOString() },
  { id: "user_aba", name: "Aba Mensah", email: "aba@upsa.edu.gh", school: "UPSA", country: "Ghana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=aba", isPremium: false, role: "student", verified: true, createdAt: new Date().toISOString() },
  { id: "user_kofi", name: "Kofi Boateng", email: "kofi@gadgetgh.com", school: "UPSA", country: "Ghana", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=kofi", isPremium: false, role: "business", verified: true, createdAt: new Date().toISOString() }
];

const DEFAULT_POSTS: Post[] = [
  {
    id: "post_1",
    userEmail: "selorm@ug.edu.gh",
    userName: "Selorm Doe",
    userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=selorm",
    caption: "Has anyone tried the new campus shuttle route from Commonwealth Hall to East Wing? It saves so much walking time!",
    images: ["https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=800&auto=format&fit=crop&q=60"],
    likes: ["kwame@knust.edu.gh", "aba@upsa.edu.gh"],
    comments: [
      { id: "comment_1_1", userName: "Kwame Appiah", userEmail: "kwame@knust.edu.gh", userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=kwame", text: "Yes! Tested it yesterday. Completely worth it.", createdAt: new Date().toISOString() }
    ],
    community: "University of Ghana",
    createdAt: new Date().toISOString()
  },
  {
    id: "post_2",
    userEmail: "kwame@knust.edu.gh",
    userName: "Kwame Appiah",
    userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=kwame",
    caption: "Let's settle this once and for all: Is the Computer Science semester project too difficult this year?",
    images: [],
    likes: ["selorm@ug.edu.gh"],
    comments: [
      { id: "comment_2_1", userName: "Selorm Doe", userEmail: "selorm@ug.edu.gh", userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=selorm", text: "It's definitely demanding, but we can do it if we pair program!", createdAt: new Date().toISOString() }
    ],
    community: "Computer Science",
    poll: {
      question: "Is the Computer Science semester project too difficult?",
      options: [
        { text: "Yes, way too hard!", votes: ["kwame@knust.edu.gh"] },
        { text: "No, it's fair.", votes: ["selorm@ug.edu.gh", "aba@upsa.edu.gh"] },
        { text: "Need more guidance.", votes: [] }
      ]
    },
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_BUSINESSES: Business[] = [
  {
    id: "biz_kofi",
    ownerEmail: "kofi@gadgetgh.com",
    shopName: "Kofi's Tech Haven",
    description: "Affordable laptops, fast mi-fi routers, chargers, and laptop repairs on UPSA campus and surroundings.",
    products: [
      { id: "prod_1", name: "HP ProBook 450 G8", price: 2800, description: "Intel Core i5, 16GB RAM, 512GB SSD. Perfect for programming and assignments.", image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=60", category: "gadgets", contact: "0244123456" },
      { id: "prod_2", name: "MTN 4G Mifi Router", price: 180, description: "Superfast internet, connects up to 10 student devices. Comes with free 5GB data.", image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=60", category: "gadgets", contact: "0244123456" },
      { id: "prod_3", name: "Premium Laptop Backpack", price: 120, description: "Waterproof campus backpack with USB charging port.", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=60", category: "accessories", contact: "0244123456" }
    ],
    paymentStatus: "paid",
    expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(), // 6 months from now
    verificationStatus: "approved",
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_CHATS: ChatMessage[] = [
  { id: "chat_1", senderEmail: "kwame@knust.edu.gh", senderName: "Anonymous Lion", receiverEmail: "aba@upsa.edu.gh", message: "Hello! Anyone from UPSA here? I am looking to exchange course materials for marketing research.", anonymous: true, anonymousName: "Anonymous Lion", read: true, createdAt: new Date(Date.now() - 3600 * 1000).toISOString() },
  { id: "chat_2", senderEmail: "aba@upsa.edu.gh", senderName: "Anonymous Eagle", receiverEmail: "kwame@knust.edu.gh", message: "Hi! Yes, I am at UPSA. I have the slides from Prof. Mensah's class. What class do you have?", anonymous: true, anonymousName: "Anonymous Eagle", read: true, createdAt: new Date(Date.now() - 3000 * 1000).toISOString() },
  { id: "chat_3", senderEmail: "kwame@knust.edu.gh", senderName: "Anonymous Lion", receiverEmail: "aba@upsa.edu.gh", message: "Excellent! I have the quantitative analysis notes. Let's exchange contacts so we can WhatsApp?", anonymous: true, anonymousName: "Anonymous Lion", read: false, createdAt: new Date(Date.now() - 2000 * 1000).toISOString() }
];

const DEFAULT_EXCHANGES: ContactExchange[] = [
  {
    id: "exc_1",
    senderEmail: "kwame@knust.edu.gh",
    receiverEmail: "aba@upsa.edu.gh",
    status: "pending",
    senderContact: "+233 24 555 6789 (WhatsApp)",
    receiverContact: "+233 55 999 1234 (Telegram)",
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_PAYMENTS: Payment[] = [
  { id: "pay_1", userEmail: "kwame@knust.edu.gh", amount: 50, reference: "REF-MOMO-910283", status: "success", paymentMethod: "MTN MoMo", subscriptionType: "premium", createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: "pay_2", userEmail: "kofi@gadgetgh.com", amount: 400, reference: "REF-MOMO-882194", status: "success", paymentMethod: "Telecel Cash", subscriptionType: "business", createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() }
];

const DEFAULT_REPORTS: Report[] = [
  { id: "rep_1", reporterEmail: "aba@upsa.edu.gh", reportedItemType: "chat", reportedItemId: "chat_1", reason: "harassment", details: "Sent multiple unsolicited promotional links in the chat.", status: "pending", createdAt: new Date().toISOString() }
];

const DEFAULT_NOTIFICATIONS: Notification[] = [
  { id: "not_1", userEmail: "selorm@ug.edu.gh", title: "New Comment", message: "Kwame Appiah commented on your post in University of Ghana.", type: "comment", read: false, createdAt: new Date().toISOString() },
  { id: "not_2", userEmail: "aba@upsa.edu.gh", title: "Contact Exchange Request", message: "An Anonymous user sent you a contact exchange request. Go to Chats to accept.", type: "contact_exchange", read: false, createdAt: new Date().toISOString() }
];

// Memory Data Store holding our database simulation
let db: {
  users: User[];
  posts: Post[];
  communities: Community[];
  chats: ChatMessage[];
  contactExchanges: ContactExchange[];
  businesses: Business[];
  payments: Payment[];
  reports: Report[];
  notifications: Notification[];
  otps: { [email: string]: { otp: string; expiresAt: number; tempUser: any } };
} = {
  users: [...DEFAULT_USERS],
  posts: [...DEFAULT_POSTS],
  communities: [...DEFAULT_COMMUNITIES],
  chats: [...DEFAULT_CHATS],
  contactExchanges: [...DEFAULT_EXCHANGES],
  businesses: [...DEFAULT_BUSINESSES],
  payments: [...DEFAULT_PAYMENTS],
  reports: [...DEFAULT_REPORTS],
  notifications: [...DEFAULT_NOTIFICATIONS],
  otps: {}
};

// Helper to save DB to local JSON file
function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error("Failed to write data-store to disk:", err);
  }
}

// Helper to load DB from local JSON file (or seed it)
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(data);
      // Merge with default keys to handle model updates
      db = {
        users: parsed.users || [...DEFAULT_USERS],
        posts: parsed.posts || [...DEFAULT_POSTS],
        communities: parsed.communities || [...DEFAULT_COMMUNITIES],
        chats: parsed.chats || [...DEFAULT_CHATS],
        contactExchanges: parsed.contactExchanges || [...DEFAULT_EXCHANGES],
        businesses: parsed.businesses || [...DEFAULT_BUSINESSES],
        payments: parsed.payments || [...DEFAULT_PAYMENTS],
        reports: parsed.reports || [...DEFAULT_REPORTS],
        notifications: parsed.notifications || [...DEFAULT_NOTIFICATIONS],
        otps: parsed.otps || {}
      };

      // Programmatically ensure dasonchris47@gmail.com is present in loaded users list
      const dasonExists = db.users.some(u => u.email.toLowerCase() === "dasonchris47@gmail.com");
      let updatedData = false;
      if (!dasonExists) {
        db.users.push({
          id: "user_dasonchris",
          name: "Chris Dason",
          email: "dasonchris47@gmail.com",
          school: "University of Ghana",
          country: "Ghana",
          avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=dason",
          isPremium: true,
          role: "admin",
          verified: true,
          createdAt: new Date().toISOString()
        });
        updatedData = true;
      }

      // Programmatically ensure all DEFAULT_COMMUNITIES exist in communities list
      DEFAULT_COMMUNITIES.forEach(defaultComm => {
        const commExists = db.communities.some(c => c.name.toLowerCase() === defaultComm.name.toLowerCase());
        if (!commExists) {
          db.communities.push({ ...defaultComm });
          updatedData = true;
        }
      });

      if (updatedData) {
        saveDB();
        console.log("Programmatically seeded requested admin user & communities into", DB_FILE);
      } else {
        console.log("Loaded data-store successfully from", DB_FILE);
      }
    } else {
      console.log("No data-store file found. Initializing with default seed data...");
      saveDB();
    }
  } catch (err) {
    console.error("Failed to read data-store from disk, using defaults:", err);
  }
}

loadDB();

// Initialize Express body parsers
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// ==========================================
// API ROUTES
// ==========================================

// --- AUTH ---
app.post("/api/auth/register", (req, res) => {
  const { name, email, password, school, country, role } = req.body;
  if (!name || !email || !password || !school || !country) {
    return res.status(400).json({ error: "Please fill in all required fields." });
  }

  // Validate business owners restrict to Ghana for Mobile Money simulation, or any
  const existingUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ error: "Email already registered. Please login." });
  }

  // Immediately register the user to prevent lockout issues if they refresh/bypass OTP page
  const newUser: User = {
    id: `user_${Date.now()}`,
    name,
    email: email.toLowerCase(),
    school,
    country,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
    isPremium: false,
    role: role || "student",
    verified: true,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);

  // If user role is business, initialize pending shop
  if (newUser.role === "business") {
    const newBusiness: Business = {
      id: `biz_${Date.now()}`,
      ownerEmail: newUser.email,
      shopName: `${newUser.name}'s Shop`,
      description: "Business owner marketplace profile. Provide description and add gadgets, provisions, or student accessories.",
      products: [],
      paymentStatus: "pending",
      verificationStatus: "pending",
      createdAt: new Date().toISOString()
    };
    db.businesses.push(newBusiness);
  }

  // Add welcome notification
  db.notifications.push({
    id: `not_${Date.now()}`,
    userEmail: newUser.email,
    title: "Account Verified!",
    message: `Welcome to Student Hub, ${newUser.name}! Start exploring community discussions, marketplaces, and anonymous chat.`,
    type: "business_approval",
    read: false,
    createdAt: new Date().toISOString()
  });

  // Generate a mock 6-digit OTP for sandbox visual flow
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  // Temporary store OTP
  db.otps[email.toLowerCase()] = {
    otp,
    expiresAt,
    tempUser: newUser
  };
  saveDB();

  console.log(`[OTP Simulated] Verification OTP for ${email}: ${otp}`);

  // Return OTP in response so that the user doesn't have to guess or check fake logs!
  res.json({ 
    message: "OTP sent successfully.", 
    email: email.toLowerCase(),
    simulatedOTP: otp 
  });
});

app.post("/api/auth/verify-otp", (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ error: "Email and OTP are required." });
  }

  const record = db.otps[email.toLowerCase()];
  if (!record) {
    // If the user has already been registered and they are trying to verify a lingering screen
    const alreadyRegistered = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (alreadyRegistered) {
      return res.json({ message: "Account successfully verified!", user: alreadyRegistered });
    }
    return res.status(400).json({ error: "No pending registration found for this email." });
  }

  if (Date.now() > record.expiresAt) {
    delete db.otps[email.toLowerCase()];
    saveDB();
    return res.status(400).json({ error: "OTP expired. Please register again." });
  }

  if (record.otp !== otp.trim()) {
    return res.status(400).json({ error: "Incorrect OTP. Please check the code and try again." });
  }

  // Register user if not already in the main database
  const tempUser = record.tempUser;
  let userObj = db.users.find(u => u.email.toLowerCase() === tempUser.email.toLowerCase());
  if (!userObj) {
    userObj = {
      id: `user_${Date.now()}`,
      name: tempUser.name,
      email: tempUser.email,
      school: tempUser.school,
      country: tempUser.country,
      avatar: tempUser.avatar,
      isPremium: tempUser.isPremium,
      role: tempUser.role as UserRole,
      verified: true,
      createdAt: new Date().toISOString()
    };
    db.users.push(userObj);
  }

  // Cleanup
  delete db.otps[email.toLowerCase()];
  saveDB();

  res.json({ message: "Account successfully verified!", user: userObj });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(400).json({ error: "Invalid email or password." });
  }

  // Support strict validation for our newly seeded admin user
  if (email.toLowerCase() === "dasonchris47@gmail.com" && password !== "dasondunyahchris123") {
    return res.status(400).json({ error: "Incorrect password for this administrator account." });
  }

  if (user.isBlocked) {
    return res.status(403).json({ error: "Your account has been blocked by the administrator." });
  }
  if (user.isSuspended) {
    return res.status(403).json({ error: "Your account is temporarily suspended." });
  }

  // Simulated plain-text checking for development convenience
  res.json({ message: "Login successful", user });
});

app.post("/api/auth/forgot-password", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }

  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(400).json({ error: "No user found with this email." });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  db.otps[email.toLowerCase()] = {
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000,
    tempUser: { email: email.toLowerCase(), mode: "reset" }
  };
  saveDB();

  console.log(`[OTP Simulated] Password Reset OTP for ${email}: ${otp}`);

  res.json({
    message: "OTP sent to your email.",
    email: email.toLowerCase(),
    simulatedOTP: otp
  });
});

app.post("/api/auth/reset-password", (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const record = db.otps[email.toLowerCase()];
  if (!record || record.otp !== otp.trim()) {
    return res.status(400).json({ error: "Invalid OTP code." });
  }

  // Perform reset (simulated)
  delete db.otps[email.toLowerCase()];
  saveDB();

  res.json({ message: "Password reset successful! Please login." });
});

app.get("/api/auth/me", (req, res) => {
  const email = req.query.email as string;
  if (!email) {
    return res.status(401).json({ error: "Unauthorized." });
  }
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }
  res.json({ user });
});

// --- COMMUNITIES ---
app.get("/api/communities", (req, res) => {
  res.json({ communities: db.communities });
});

app.post("/api/communities/join", (req, res) => {
  const { email, communityId } = req.body;
  if (!email || !communityId) {
    return res.status(400).json({ error: "Email and community ID are required." });
  }

  const community = db.communities.find(c => c.id === communityId);
  if (!community) {
    return res.status(404).json({ error: "Community not found." });
  }

  if (community.isLocked) {
    return res.status(403).json({ error: "This community is locked by the admin." });
  }

  if (!community.members.includes(email.toLowerCase())) {
    community.members.push(email.toLowerCase());
    saveDB();
  }

  res.json({ message: "Joined community successfully", community });
});

// --- POSTS ---
app.get("/api/posts", (req, res) => {
  const { community } = req.query;
  let postsList = db.posts;
  if (community) {
    postsList = db.posts.filter(p => p.community === community);
  }
  // Sort by created date descending, with pinned posts first
  postsList = [...postsList].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  res.json({ posts: postsList });
});

app.post("/api/posts/create", (req, res) => {
  const { userEmail, caption, images, community, poll } = req.body;
  if (!userEmail || (!caption && (!images || images.length === 0) && !poll)) {
    return res.status(400).json({ error: "Post content is required." });
  }

  const user = db.users.find(u => u.email.toLowerCase() === userEmail.toLowerCase());
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }

  const newPost: Post = {
    id: `post_${Date.now()}`,
    userEmail: user.email,
    userName: user.name,
    userAvatar: user.avatar,
    caption: caption || "",
    images: images || [],
    likes: [],
    comments: [],
    community: community || "General",
    createdAt: new Date().toISOString()
  };

  if (poll && poll.question && poll.options && poll.options.length >= 2) {
    newPost.poll = {
      question: poll.question,
      options: poll.options.map((opt: string) => ({ text: opt, votes: [] }))
    };
  }

  db.posts.unshift(newPost);
  saveDB();

  res.json({ message: "Post created successfully", post: newPost });
});

app.post("/api/posts/like", (req, res) => {
  const { postId, userEmail } = req.body;
  if (!postId || !userEmail) {
    return res.status(400).json({ error: "Missing post or user information." });
  }

  const post = db.posts.find(p => p.id === postId);
  if (!post) {
    return res.status(404).json({ error: "Post not found." });
  }

  const emailLower = userEmail.toLowerCase();
  const index = post.likes.indexOf(emailLower);
  let isLiked = false;

  if (index === -1) {
    post.likes.push(emailLower);
    isLiked = true;

    // Send notification to author (unless liking own post)
    if (post.userEmail.toLowerCase() !== emailLower) {
      db.notifications.push({
        id: `not_${Date.now()}`,
        userEmail: post.userEmail,
        title: "New Reaction",
        message: `${db.users.find(u => u.email === emailLower)?.name || 'A user'} liked your post in ${post.community}.`,
        type: "like",
        read: false,
        createdAt: new Date().toISOString()
      });
    }
  } else {
    post.likes.splice(index, 1);
  }

  saveDB();
  res.json({ likes: post.likes, isLiked });
});

app.post("/api/posts/comment", (req, res) => {
  const { postId, userEmail, text } = req.body;
  if (!postId || !userEmail || !text) {
    return res.status(400).json({ error: "Comment text, user details, and post ID are required." });
  }

  const post = db.posts.find(p => p.id === postId);
  if (!post) {
    return res.status(404).json({ error: "Post not found." });
  }

  const commenter = db.users.find(u => u.email.toLowerCase() === userEmail.toLowerCase());
  if (!commenter) {
    return res.status(404).json({ error: "User not found." });
  }

  const newComment: Comment = {
    id: `comment_${Date.now()}`,
    userName: commenter.name,
    userEmail: commenter.email,
    userAvatar: commenter.avatar,
    text,
    createdAt: new Date().toISOString()
  };

  post.comments.push(newComment);

  // Send notification to post owner
  if (post.userEmail.toLowerCase() !== commenter.email.toLowerCase()) {
    db.notifications.push({
      id: `not_${Date.now()}`,
      userEmail: post.userEmail,
      title: "New Comment",
      message: `${commenter.name} commented: "${text.substring(0, 30)}${text.length > 30 ? '...' : ''}" on your post.`,
      type: "comment",
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  saveDB();
  res.json({ comments: post.comments });
});

app.post("/api/posts/vote", (req, res) => {
  const { postId, optionIndex, userEmail } = req.body;
  if (!postId || optionIndex === undefined || !userEmail) {
    return res.status(400).json({ error: "Missing required fields for poll voting." });
  }

  const post = db.posts.find(p => p.id === postId);
  if (!post || !post.poll) {
    return res.status(404).json({ error: "Poll post not found." });
  }

  const emailLower = userEmail.toLowerCase();
  
  // Remove user's previous vote in this poll if any
  post.poll.options.forEach(opt => {
    const idx = opt.votes.indexOf(emailLower);
    if (idx !== -1) {
      opt.votes.splice(idx, 1);
    }
  });

  // Add vote to chosen option
  if (post.poll.options[optionIndex]) {
    post.poll.options[optionIndex].votes.push(emailLower);
  }

  saveDB();
  res.json({ poll: post.poll });
});

// --- CHATS & MESSAGES ---
// Retrieve all chats threads involving this user (both normal and anonymous)
app.get("/api/chats/threads", (req, res) => {
  const email = (req.query.email as string)?.toLowerCase();
  if (!email) return res.status(400).json({ error: "Email is required." });

  // Get unique conversational partners
  const threadsMap = new Map<string, { lastMessage: ChatMessage; unreadCount: number; partnerEmail: string; partnerName: string; partnerAvatar: string }>();

  db.chats.forEach(chat => {
    const isSender = chat.senderEmail.toLowerCase() === email;
    const isReceiver = chat.receiverEmail.toLowerCase() === email;

    if (isSender || isReceiver) {
      const partnerEmail = isSender ? chat.receiverEmail : chat.senderEmail;
      
      // Determine what display name/avatar to use based on anonymity
      let partnerName = "Anonymous Student";
      let partnerAvatar = "https://api.dicebear.com/7.x/bottts/svg?seed=anonymous";

      if (chat.anonymous) {
        partnerName = isSender ? (db.users.find(u => u.email === partnerEmail)?.isPremium ? "Premium Anonymous" : "Anonymous Student") : (chat.anonymousName || "Anonymous Lion");
      } else {
        const uObj = db.users.find(u => u.email === partnerEmail);
        if (uObj) {
          partnerName = uObj.name;
          partnerAvatar = uObj.avatar;
        }
      }

      const existing = threadsMap.get(partnerEmail);
      const isUnread = isReceiver && !chat.read;

      if (!existing || new Date(chat.createdAt).getTime() > new Date(existing.lastMessage.createdAt).getTime()) {
        threadsMap.set(partnerEmail, {
          lastMessage: chat,
          unreadCount: (existing?.unreadCount || 0) + (isUnread ? 1 : 0),
          partnerEmail,
          partnerName,
          partnerAvatar
        });
      } else if (isUnread) {
        const ext = threadsMap.get(partnerEmail)!;
        ext.unreadCount += 1;
        threadsMap.set(partnerEmail, ext);
      }
    }
  });

  res.json({ threads: Array.from(threadsMap.values()) });
});

// Retrieve message history between two users
app.get("/api/chats/messages", (req, res) => {
  const sender = (req.query.sender as string)?.toLowerCase();
  const receiver = (req.query.receiver as string)?.toLowerCase();

  if (!sender || !receiver) {
    return res.status(400).json({ error: "Sender and receiver emails are required." });
  }

  // Filter messages
  const messages = db.chats.filter(chat => {
    const matchA = chat.senderEmail.toLowerCase() === sender && chat.receiverEmail.toLowerCase() === receiver;
    const matchB = chat.senderEmail.toLowerCase() === receiver && chat.receiverEmail.toLowerCase() === sender;
    return matchA || matchB;
  }).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  // Mark receiver's messages as read
  db.chats.forEach(chat => {
    if (chat.senderEmail.toLowerCase() === receiver && chat.receiverEmail.toLowerCase() === sender) {
      chat.read = true;
    }
  });
  saveDB();

  res.json({ messages });
});

// Send message (handles both anonymous & direct messaging)
app.post("/api/chats/send", (req, res) => {
  const { senderEmail, receiverEmail, message, anonymous, anonymousName } = req.body;
  if (!senderEmail || !receiverEmail || !message) {
    return res.status(400).json({ error: "Sender, receiver and message content are required." });
  }

  const senderObj = db.users.find(u => u.email.toLowerCase() === senderEmail.toLowerCase());
  if (!senderObj) return res.status(404).json({ error: "Sender not found." });

  // If student and wants to chat anonymously, check custom name
  let nameToUse = senderObj.name;
  if (anonymous) {
    nameToUse = anonymousName || "Anonymous Student";
  }

  const newChat: ChatMessage = {
    id: `chat_${Date.now()}`,
    senderEmail: senderObj.email,
    senderName: nameToUse,
    receiverEmail: receiverEmail.toLowerCase(),
    message,
    anonymous: !!anonymous,
    anonymousName: anonymous ? (anonymousName || "Anonymous Student") : undefined,
    read: false,
    createdAt: new Date().toISOString()
  };

  db.chats.push(newChat);

  // Send real-time looking notification
  db.notifications.push({
    id: `not_${Date.now()}`,
    userEmail: receiverEmail.toLowerCase(),
    title: anonymous ? "New Anonymous Message" : "New Message",
    message: anonymous ? `An anonymous user sent you: "${message.substring(0, 20)}..."` : `${senderObj.name} sent you a message.`,
    type: "message",
    read: false,
    createdAt: new Date().toISOString()
  });

  saveDB();
  res.json({ chat: newChat });
});

// --- CONTACT EXCHANGE ---
// Get contact exchange requests status between two users
app.get("/api/contact-exchange/status", (req, res) => {
  const userA = (req.query.userA as string)?.toLowerCase();
  const userB = (req.query.userB as string)?.toLowerCase();

  if (!userA || !userB) {
    return res.status(400).json({ error: "Both user emails are required." });
  }

  const request = db.contactExchanges.find(ex => {
    const match1 = ex.senderEmail.toLowerCase() === userA && ex.receiverEmail.toLowerCase() === userB;
    const match2 = ex.senderEmail.toLowerCase() === userB && ex.receiverEmail.toLowerCase() === userA;
    return match1 || match2;
  });

  res.json({ request });
});

// Create/Send contact exchange request
app.post("/api/contact-exchange/request", (req, res) => {
  const { senderEmail, receiverEmail, myContactInfo } = req.body;
  if (!senderEmail || !receiverEmail || !myContactInfo) {
    return res.status(400).json({ error: "Sender, receiver, and your contact info are required." });
  }

  // Check if request already exists
  const existing = db.contactExchanges.find(ex => {
    const match1 = ex.senderEmail.toLowerCase() === senderEmail.toLowerCase() && ex.receiverEmail.toLowerCase() === receiverEmail.toLowerCase();
    const match2 = ex.senderEmail.toLowerCase() === receiverEmail.toLowerCase() && ex.receiverEmail.toLowerCase() === senderEmail.toLowerCase();
    return match1 || match2;
  });

  if (existing) {
    return res.status(400).json({ error: "A contact exchange request already exists between you two." });
  }

  const newExchange: ContactExchange = {
    id: `exc_${Date.now()}`,
    senderEmail: senderEmail.toLowerCase(),
    receiverEmail: receiverEmail.toLowerCase(),
    status: "pending",
    senderContact: myContactInfo,
    receiverContact: "", // Will be filled when receiver accepts
    createdAt: new Date().toISOString()
  };

  db.contactExchanges.push(newExchange);

  // Notify receiver
  db.notifications.push({
    id: `not_${Date.now()}`,
    userEmail: receiverEmail.toLowerCase(),
    title: "Contact Exchange Request",
    message: `A student requested to exchange contact cards. Accept to share WhatsApp/phone contacts.`,
    type: "contact_exchange",
    read: false,
    createdAt: new Date().toISOString()
  });

  saveDB();
  res.json({ message: "Contact request sent successfully", request: newExchange });
});

// Accept/Decline contact exchange request
app.post("/api/contact-exchange/respond", (req, res) => {
  const { requestId, status, myContactInfo } = req.body; // status = 'accepted' | 'declined'
  if (!requestId || !status) {
    return res.status(400).json({ error: "Request ID and response status are required." });
  }

  const request = db.contactExchanges.find(ex => ex.id === requestId);
  if (!request) {
    return res.status(404).json({ error: "Contact exchange request not found." });
  }

  request.status = status;
  if (status === "accepted") {
    if (!myContactInfo) {
      return res.status(400).json({ error: "Please provide your contact details to accept the exchange." });
    }
    request.receiverContact = myContactInfo;

    // Notify sender of acceptance
    db.notifications.push({
      id: `not_${Date.now()}`,
      userEmail: request.senderEmail,
      title: "Exchange Request Accepted!",
      message: `Your contact exchange was approved! You can now view their contact details.`,
      type: "contact_exchange",
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  saveDB();
  res.json({ message: `Request successfully ${status}.`, request });
});

// --- MARKETPLACE & BUSINESSES ---
app.get("/api/marketplace/products", (req, res) => {
  // Extract all products from approved and paid business profiles
  const activeBusinesses = db.businesses.filter(b => b.paymentStatus === "paid" && b.verificationStatus === "approved");
  const products: (Product & { shopName: string; ownerEmail: string })[] = [];

  activeBusinesses.forEach(biz => {
    biz.products.forEach(prod => {
      products.push({
        ...prod,
        shopName: biz.shopName,
        ownerEmail: biz.ownerEmail
      });
    });
  });

  res.json({ products });
});

app.get("/api/marketplace/business", (req, res) => {
  const email = (req.query.email as string)?.toLowerCase();
  if (!email) return res.status(400).json({ error: "Email parameter is required." });

  const business = db.businesses.find(b => b.ownerEmail.toLowerCase() === email);
  if (!business) {
    return res.status(404).json({ error: "No business profile found for this email." });
  }

  res.json({ business });
});

app.post("/api/marketplace/business/create", (req, res) => {
  const { ownerEmail, shopName, description } = req.body;
  if (!ownerEmail || !shopName || !description) {
    return res.status(400).json({ error: "Owner email, shop name, and description are required." });
  }

  let business = db.businesses.find(b => b.ownerEmail.toLowerCase() === ownerEmail.toLowerCase());
  if (business) {
    business.shopName = shopName;
    business.description = description;
  } else {
    business = {
      id: `biz_${Date.now()}`,
      ownerEmail: ownerEmail.toLowerCase(),
      shopName,
      description,
      products: [],
      paymentStatus: "pending",
      verificationStatus: "pending",
      createdAt: new Date().toISOString()
    };
    db.businesses.push(business);
  }

  saveDB();
  res.json({ message: "Business profile saved successfully.", business });
});

app.post("/api/marketplace/products/add", (req, res) => {
  const { ownerEmail, name, price, description, image, category, contact } = req.body;
  if (!ownerEmail || !name || !price || !description || !category || !contact) {
    return res.status(400).json({ error: "Please fill in all product fields." });
  }

  // Guard: Restrict to student provisions, gadgets, and school accessories
  const allowedCategories = ["provisions", "gadgets", "accessories"];
  if (!allowedCategories.includes(category)) {
    return res.status(400).json({ error: "Invalid category. Only Student Provisions, Gadgets, and School Accessories are allowed." });
  }

  const business = db.businesses.find(b => b.ownerEmail.toLowerCase() === ownerEmail.toLowerCase());
  if (!business) {
    return res.status(404).json({ error: "Business profile not found. Please create one first." });
  }

  const newProduct: Product = {
    id: `prod_${Date.now()}`,
    name,
    price: Number(price),
    description,
    image: image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&auto=format&fit=crop&q=60",
    category: category as 'provisions' | 'gadgets' | 'accessories',
    contact
  };

  business.products.push(newProduct);
  saveDB();

  res.json({ message: "Product added successfully!", product: newProduct, business });
});

app.delete("/api/marketplace/products/:productId", (req, res) => {
  const { productId } = req.params;
  const { ownerEmail } = req.body;

  if (!productId || !ownerEmail) {
    return res.status(400).json({ error: "Missing product or owner information." });
  }

  const business = db.businesses.find(b => b.ownerEmail.toLowerCase() === ownerEmail.toLowerCase());
  if (!business) return res.status(404).json({ error: "Business profile not found." });

  const initialLen = business.products.length;
  business.products = business.products.filter(p => p.id !== productId);

  if (business.products.length === initialLen) {
    return res.status(404).json({ error: "Product not found." });
  }

  saveDB();
  res.json({ message: "Product deleted successfully.", business });
});

// --- PAYMENTS & SUBSCRIPTIONS (MOBILE MONEY INTERPRETATION) ---
app.post("/api/payments/momo-checkout", (req, res) => {
  const { email, amount, paymentMethod, subscriptionType, phoneNumber } = req.body;

  if (!email || !amount || !paymentMethod || !subscriptionType || !phoneNumber) {
    return res.status(400).json({ error: "Please provide all payment details." });
  }

  // Simulating a secure Ghanaian Mobile Money gateway callback response
  // Check format of MOMO phone numbers (MTN, Telecel, AirtelTigo format)
  const isCorrectLength = phoneNumber.replace(/[^0-9]/g, "").length >= 9;
  if (!isCorrectLength) {
    return res.status(400).json({ error: "Please enter a valid MoMo phone number." });
  }

  const reference = `REF-MOMO-${Math.floor(100000 + Math.random() * 900000)}`;
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    return res.status(404).json({ error: "User profile not found." });
  }

  // Create payment transaction
  const newPayment: Payment = {
    id: `pay_${Date.now()}`,
    userEmail: user.email,
    amount: Number(amount),
    reference,
    status: "success", // Instantly approve for simulated sandbox flow
    paymentMethod,
    subscriptionType,
    createdAt: new Date().toISOString()
  };

  db.payments.push(newPayment);

  // Activate benefits
  if (subscriptionType === "premium") {
    user.isPremium = true;
    db.notifications.push({
      id: `not_${Date.now()}`,
      userEmail: user.email,
      title: "Premium Unlocked! 🌟",
      message: `Thank you! Your payment of GHC ${amount} was verified. You now have unlimited anonymous chats, direct contact requests, priority messages, and a custom Premium Badge!`,
      type: "payment_success",
      read: false,
      createdAt: new Date().toISOString()
    });
  } else if (subscriptionType === "business") {
    // Approve business payment status
    const business = db.businesses.find(b => b.ownerEmail.toLowerCase() === user.email.toLowerCase());
    if (business) {
      business.paymentStatus = "paid";
      business.expiryDate = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(); // 6 months
      
      db.notifications.push({
        id: `not_${Date.now()}`,
        userEmail: user.email,
        title: "Business Subscription Paid!",
        message: `Your GHC 400 subscription fee has been successfully received. Your store will go live once approved by the administrators.`,
        type: "payment_success",
        read: false,
        createdAt: new Date().toISOString()
      });
    }
  }

  saveDB();
  res.json({ 
    message: "Mobile Money transaction completed successfully!", 
    payment: newPayment,
    user 
  });
});

app.get("/api/payments/records", (req, res) => {
  const email = (req.query.email as string)?.toLowerCase();
  if (!email) return res.status(400).json({ error: "Email is required." });

  const records = db.payments.filter(p => p.userEmail.toLowerCase() === email);
  res.json({ payments: records });
});

// --- REPORTS ---
app.post("/api/reports/create", (req, res) => {
  const { reporterEmail, reportedItemType, reportedItemId, reason, details } = req.body;
  if (!reporterEmail || !reportedItemType || !reportedItemId || !reason) {
    return res.status(400).json({ error: "Missing reporter, item, or reason info." });
  }

  const newReport: Report = {
    id: `rep_${Date.now()}`,
    reporterEmail: reporterEmail.toLowerCase(),
    reportedItemType,
    reportedItemId,
    reason,
    details: details || "",
    status: "pending",
    createdAt: new Date().toISOString()
  };

  db.reports.push(newReport);
  saveDB();

  res.json({ message: "Thank you. Report filed successfully. Administrators will review it shortly.", report: newReport });
});

// --- NOTIFICATIONS ---
app.get("/api/notifications", (req, res) => {
  const email = (req.query.email as string)?.toLowerCase();
  if (!email) return res.status(400).json({ error: "Email is required." });

  const list = db.notifications
    .filter(n => n.userEmail.toLowerCase() === email)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ notifications: list });
});

app.post("/api/notifications/read-all", (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required." });

  db.notifications.forEach(n => {
    if (n.userEmail.toLowerCase() === email.toLowerCase()) {
      n.read = true;
    }
  });

  saveDB();
  res.json({ message: "All notifications marked as read." });
});

// --- ADMIN ENDPOINTS ---
// Get stats
app.get("/api/admin/stats", (req, res) => {
  const usersCount = db.users.length;
  // Simulate online users: some small random variation for life!
  const onlineUsers = Math.floor(usersCount * 0.4) + 2;
  const postsCount = db.posts.length;
  const businessesCount = db.businesses.length;
  const reportsCount = db.reports.filter(r => r.status === "pending").length;
  const paymentsSum = db.payments.reduce((acc, p) => acc + p.amount, 0);
  const communitiesCount = db.communities.length;

  res.json({
    stats: {
      users: usersCount,
      onlineUsers,
      posts: postsCount,
      businesses: businessesCount,
      reports: reportsCount,
      revenue: paymentsSum,
      communities: communitiesCount
    }
  });
});

// Get users list
app.get("/api/admin/users", (req, res) => {
  res.json({ users: db.users });
});

// Moderate users (block, suspend, delete, reset password)
app.post("/api/admin/users/action", (req, res) => {
  const { targetEmail, action } = req.body; // action = 'block' | 'unblock' | 'suspend' | 'unsuspend' | 'delete' | 'reset-password'
  if (!targetEmail || !action) {
    return res.status(400).json({ error: "Target user and action are required." });
  }

  const user = db.users.find(u => u.email.toLowerCase() === targetEmail.toLowerCase());
  if (!user) return res.status(404).json({ error: "User not found." });

  if (action === "block") {
    user.isBlocked = true;
  } else if (action === "unblock") {
    user.isBlocked = false;
  } else if (action === "suspend") {
    user.isSuspended = true;
  } else if (action === "unsuspend") {
    user.isSuspended = false;
  } else if (action === "delete") {
    db.users = db.users.filter(u => u.email.toLowerCase() !== targetEmail.toLowerCase());
    db.posts = db.posts.filter(p => p.userEmail.toLowerCase() !== targetEmail.toLowerCase());
    db.businesses = db.businesses.filter(b => b.ownerEmail.toLowerCase() !== targetEmail.toLowerCase());
  } else if (action === "reset-password") {
    // Plain simple simulation
    console.log(`[Admin password reset] Resetted password for ${targetEmail}`);
  }

  saveDB();
  res.json({ message: `Action '${action}' completed successfully on user.`, users: db.users });
});

// Moderate posts (delete post, pin/unpin)
app.post("/api/admin/posts/action", (req, res) => {
  const { postId, action } = req.body; // action = 'delete' | 'pin' | 'unpin'
  if (!postId || !action) {
    return res.status(400).json({ error: "Post ID and action are required." });
  }

  if (action === "delete") {
    db.posts = db.posts.filter(p => p.id !== postId);
  } else {
    const post = db.posts.find(p => p.id === postId);
    if (!post) return res.status(404).json({ error: "Post not found." });

    if (action === "pin") {
      post.isPinned = true;
    } else if (action === "unpin") {
      post.isPinned = false;
    }
  }

  saveDB();
  res.json({ message: `Action '${action}' completed on post.`, posts: db.posts });
});

// Moderate comments (delete comment)
app.post("/api/admin/comments/delete", (req, res) => {
  const { postId, commentId } = req.body;
  if (!postId || !commentId) {
    return res.status(400).json({ error: "Post ID and comment ID are required." });
  }

  const post = db.posts.find(p => p.id === postId);
  if (!post) return res.status(404).json({ error: "Post not found." });

  post.comments = post.comments.filter(c => c.id !== commentId);
  saveDB();

  res.json({ message: "Comment deleted successfully.", post });
});

// Lock communities
app.post("/api/admin/communities/lock", (req, res) => {
  const { communityId, lock } = req.body; // lock = boolean
  if (!communityId) return res.status(400).json({ error: "Community ID is required." });

  const community = db.communities.find(c => c.id === communityId);
  if (!community) return res.status(404).json({ error: "Community not found." });

  community.isLocked = !!lock;
  saveDB();

  res.json({ message: `Community status changed. Locked: ${community.isLocked}`, communities: db.communities });
});

// Admin review reports
app.get("/api/admin/reports", (req, res) => {
  res.json({ reports: db.reports });
});

app.post("/api/admin/reports/resolve", (req, res) => {
  const { reportId } = req.body;
  if (!reportId) return res.status(400).json({ error: "Report ID is required." });

  const r = db.reports.find(rep => rep.id === reportId);
  if (!r) return res.status(404).json({ error: "Report not found." });

  r.status = "resolved";
  saveDB();

  res.json({ message: "Report resolved successfully.", reports: db.reports });
});

// Admin review business listings
app.get("/api/admin/businesses", (req, res) => {
  res.json({ businesses: db.businesses });
});

app.post("/api/admin/businesses/verify", (req, res) => {
  const { businessId, status } = req.body; // status = 'approved' | 'rejected' | 'suspended'
  if (!businessId || !status) {
    return res.status(400).json({ error: "Business ID and verification status are required." });
  }

  const biz = db.businesses.find(b => b.id === businessId);
  if (!biz) return res.status(404).json({ error: "Business profile not found." });

  biz.verificationStatus = status;

  // Notify owner
  db.notifications.push({
    id: `not_${Date.now()}`,
    userEmail: biz.ownerEmail,
    title: `Business Profile ${status === 'approved' ? 'Approved!' : 'Updated'}`,
    message: `Your business store '${biz.shopName}' verification status is now: ${status.toUpperCase()}.`,
    type: "business_approval",
    read: false,
    createdAt: new Date().toISOString()
  });

  saveDB();
  res.json({ message: `Business profile is now ${status}.`, businesses: db.businesses });
});

// Admin view all payments
app.get("/api/admin/payments", (req, res) => {
  res.json({ payments: db.payments });
});

// --- AI CONTENT MODERATION (LAZY-INITIALIZED GEMINI API ENDPOINT) ---
app.post("/api/admin/ai-moderate", async (req, res) => {
  const { textToScan, itemType, itemId } = req.body; // itemType = 'post' | 'chat'

  if (!textToScan) {
    return res.status(400).json({ error: "Text content to scan is required." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    // Gracious fallback to mock AI analysis when no key is set, preventing crashes!
    const mockFlags = [];
    const textLower = textToScan.toLowerCase();
    
    if (textLower.includes("scam") || textLower.includes("invest ghc") || textLower.includes("double money")) {
      mockFlags.push("scam");
    }
    if (textLower.includes("kill") || textLower.includes("hate") || textLower.includes("stupid")) {
      mockFlags.push("harassment");
    }
    if (textLower.includes("naked") || textLower.includes("xxx") || textLower.includes("adult")) {
      mockFlags.push("explicit content");
    }

    const isClean = mockFlags.length === 0;

    return res.json({
      success: true,
      mode: "Simulated AI Mode (Configure GEMINI_API_KEY secret in Settings > Secrets for real AI scanning)",
      analysis: {
        isSafe: isClean,
        safetyScores: {
          harassment: mockFlags.includes("harassment") ? 0.85 : 0.05,
          scam: mockFlags.includes("scam") ? 0.90 : 0.10,
          explicit: mockFlags.includes("explicit content") ? 0.95 : 0.02,
          bullying: mockFlags.includes("harassment") ? 0.75 : 0.08
        },
        primaryConcern: isClean ? "none" : mockFlags[0],
        summaryFeedback: isClean 
          ? "Post content appears safe and supportive of student community guidelines."
          : `High risk detected. This content violates guidelines under: ${mockFlags.join(", ").toUpperCase()}.`
      }
    });
  }

  try {
    // Lazy initialization of GoogleGenAI
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const prompt = `
      You are an automated AI safety moderator for "Student Hub & Marketplace", a campus-focused platform for students in Ghana.
      Analyze the following text from a ${itemType || 'post'} (ID: ${itemId || 'unknown'}) for community violations:
      ---
      ${textToScan}
      ---
      
      Respond STRICTLY in a valid JSON object matching the following structure:
      {
        "isSafe": boolean,
        "safetyScores": {
          "harassment": float (0.0 to 1.0),
          "scam": float (0.0 to 1.0),
          "explicit": float (0.0 to 1.0),
          "bullying": float (0.0 to 1.0)
        },
        "primaryConcern": "none" | "harassment" | "scam" | "explicit content" | "bullying",
        "summaryFeedback": "A concise human-readable feedback explaining the moderation rationale."
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const rawText = response.text || "{}";
    const parsedAnalysis = JSON.parse(rawText.trim());

    res.json({
      success: true,
      mode: "Gemini 3.5 Flash Automated Moderation",
      analysis: parsedAnalysis
    });

  } catch (err: any) {
    console.error("Gemini moderation scan failed:", err);
    res.status(500).json({ error: "AI scan failed", details: err?.message || err });
  }
});


// ==========================================
// VITE OR STATIC SERVING INTEGRATION
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving compiled static production files from dist/");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=========================================`);
    console.log(`  Student Hub & Marketplace Live Server `);
    console.log(`  Running on http://localhost:${PORT}    `);
    console.log(`=========================================`);
  });
}

startServer();
