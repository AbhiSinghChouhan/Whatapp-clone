import bcrypt from "bcrypt";
import { User } from "../models/User";
import { Chat } from "../models/Chat";
import { Message } from "../models/Message";

const SALT_ROUNDS = 10;

interface SeedData {
  users: string[];
  chats: string[];
}

export const seedDatabase = async (): Promise<SeedData> => {
  console.log("🌱 Starting database seed...");

  // Clear existing data (optional - comment out if you want to keep existing data)
  await Message.deleteMany({});
  await Chat.deleteMany({});
  await User.deleteMany({});
  console.log("✅ Cleared existing data");

  // Create test users with Indian names and phone numbers
  const users = await Promise.all([
    User.create({
      phone: "+918269691631",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Abhi Singh Chouhan",
      status: "active",
    }),
    User.create({
      phone: "+919876543210",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Aayush Yogii",
      status: "active",
    }),
    User.create({
      phone: "+919876543211",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Aayushi",
      status: "active",
    }),
    User.create({
      phone: "+919876543212",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Abhi",
      status: "active",
    }),
    User.create({
      phone: "+919876543213",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Abhi",
      status: "active",
    }),
    User.create({
      phone: "+919876543214",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "abhi mumma",
      status: "active",
    }),
    User.create({
      phone: "+919876543215",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Amit Kumar",
      status: "active",
    }),
    User.create({
      phone: "+919876543216",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Anjali Sharma",
      status: "active",
    }),
    User.create({
      phone: "+919876543217",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Arjun Patel",
      status: "active",
    }),
    User.create({
      phone: "+919876543218",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Bhavya Reddy",
      status: "active",
    }),
    User.create({
      phone: "+919876543219",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Chetan Mehta",
      status: "active",
    }),
    User.create({
      phone: "+919876543220",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Divya Nair",
      status: "active",
    }),
    User.create({
      phone: "+919876543221",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Gaurav Singh",
      status: "active",
    }),
    User.create({
      phone: "+919876543222",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Kavya Iyer",
      status: "active",
    }),
    User.create({
      phone: "+919876543223",
      password: await bcrypt.hash("password123", SALT_ROUNDS),
      name: "Rahul Verma",
      status: "active",
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  const userIds = users.map((u) => u._id.toString());

  // Create multiple chats between different users
  const chat1 = await Chat.findOrCreateChat(userIds[0], userIds[1]); // Abhi Singh <-> Aayush
  const chat2 = await Chat.findOrCreateChat(userIds[0], userIds[2]); // Abhi Singh <-> Aayushi
  const chat3 = await Chat.findOrCreateChat(userIds[0], userIds[3]); // Abhi Singh <-> Abhi
  const chat4 = await Chat.findOrCreateChat(userIds[0], userIds[5]); // Abhi Singh <-> Amit
  const chat5 = await Chat.findOrCreateChat(userIds[1], userIds[6]); // Aayush <-> Anjali
  const chat6 = await Chat.findOrCreateChat(userIds[2], userIds[7]); // Aayushi <-> Arjun
  const chat7 = await Chat.findOrCreateChat(userIds[3], userIds[8]); // Abhi <-> Bhavya
  const chat8 = await Chat.findOrCreateChat(userIds[4], userIds[9]); // Abhi <-> Chetan

  const chats = [chat1, chat2, chat3, chat4, chat5, chat6, chat7, chat8];
  console.log(`✅ Created ${chats.length} chats`);

  // Create messages for chat1 (Abhi Singh <-> Aayush)
  const messages1 = await Promise.all([
    Message.create({
      sender: userIds[0],
      chatId: chat1._id,
      content: "Hey Aayush! How are you?",
    }),
    Message.create({
      sender: userIds[1],
      chatId: chat1._id,
      content: "Hi Abhi! I'm doing great, thanks!",
    }),
    Message.create({
      sender: userIds[0],
      chatId: chat1._id,
      content: "That's wonderful to hear!",
    }),
  ]);

  // Mark some messages as read
  messages1[0].markAsRead(userIds[1]);
  messages1[1].markAsRead(userIds[0]);
  await Promise.all(messages1.map((m) => m.save()));

  // Update chat1 with last message
  chat1.lastMessage = messages1[messages1.length - 1]._id;
  chat1.lastMessageAt = messages1[messages1.length - 1].createdAt;
  await chat1.save();

  // Create messages for chat2 (Abhi Singh <-> Aayushi)
  const messages2 = await Promise.all([
    Message.create({
      sender: userIds[0],
      chatId: chat2._id,
      content: "Hi Aayushi! What's up?",
    }),
    Message.create({
      sender: userIds[2],
      chatId: chat2._id,
      content: "Hello! Not much, just working.",
    }),
    Message.create({
      sender: userIds[0],
      chatId: chat2._id,
      content: "Same here! Let's catch up soon.",
    }),
  ]);

  messages2[0].markAsRead(userIds[2]);
  messages2[1].markAsRead(userIds[0]);
  await Promise.all(messages2.map((m) => m.save()));

  chat2.lastMessage = messages2[messages2.length - 1]._id;
  chat2.lastMessageAt = messages2[messages2.length - 1].createdAt;
  await chat2.save();

  // Create messages for chat3 (Abhi Singh <-> Abhi)
  const messages3 = await Promise.all([
    Message.create({
      sender: userIds[3],
      chatId: chat3._id,
      content: "Hey! How's it going?",
    }),
    Message.create({
      sender: userIds[0],
      chatId: chat3._id,
      content: "All good! How about you?",
    }),
  ]);

  messages3[0].markAsRead(userIds[0]);
  await Promise.all(messages3.map((m) => m.save()));

  chat3.lastMessage = messages3[messages3.length - 1]._id;
  chat3.lastMessageAt = messages3[messages3.length - 1].createdAt;
  await chat3.save();

  // Create messages for chat4 (Abhi Singh <-> Amit)
  const messages4 = await Promise.all([
    Message.create({
      sender: userIds[5],
      chatId: chat4._id,
      content: "Hi Abhi! Long time no see!",
    }),
    Message.create({
      sender: userIds[0],
      chatId: chat4._id,
      content: "Hey Amit! Yes, it's been a while.",
    }),
    Message.create({
      sender: userIds[5],
      chatId: chat4._id,
      content: "We should meet up soon!",
    }),
  ]);

  messages4[0].markAsRead(userIds[0]);
  messages4[1].markAsRead(userIds[5]);
  await Promise.all(messages4.map((m) => m.save()));

  chat4.lastMessage = messages4[messages4.length - 1]._id;
  chat4.lastMessageAt = messages4[messages4.length - 1].createdAt;
  await chat4.save();

  // Create messages for chat5 (Aayush <-> Anjali)
  const messages5 = await Promise.all([
    Message.create({
      sender: userIds[6],
      chatId: chat5._id,
      content: "Hey Aayush! How are you doing?",
    }),
    Message.create({
      sender: userIds[1],
      chatId: chat5._id,
      content: "Hi Anjali! I'm good, thanks for asking!",
    }),
  ]);

  messages5[0].markAsRead(userIds[1]);
  await Promise.all(messages5.map((m) => m.save()));

  chat5.lastMessage = messages5[messages5.length - 1]._id;
  chat5.lastMessageAt = messages5[messages5.length - 1].createdAt;
  await chat5.save();

  // Create messages for chat6 (Aayushi <-> Arjun)
  const messages6 = await Promise.all([
    Message.create({
      sender: userIds[2],
      chatId: chat6._id,
      content: "Hello Arjun!",
    }),
    Message.create({
      sender: userIds[7],
      chatId: chat6._id,
      content: "Hi Aayushi! What's up?",
    }),
  ]);

  messages6[0].markAsRead(userIds[7]);
  await Promise.all(messages6.map((m) => m.save()));

  chat6.lastMessage = messages6[messages6.length - 1]._id;
  chat6.lastMessageAt = messages6[messages6.length - 1].createdAt;
  await chat6.save();

  // Create messages for chat7 (Abhi <-> Bhavya)
  const messages7 = await Promise.all([
    Message.create({
      sender: userIds[8],
      chatId: chat7._id,
      content: "Hey Abhi! How's everything?",
    }),
    Message.create({
      sender: userIds[3],
      chatId: chat7._id,
      content: "Hi Bhavya! All good here!",
    }),
  ]);

  messages7[0].markAsRead(userIds[3]);
  await Promise.all(messages7.map((m) => m.save()));

  chat7.lastMessage = messages7[messages7.length - 1]._id;
  chat7.lastMessageAt = messages7[messages7.length - 1].createdAt;
  await chat7.save();

  // Create messages for chat8 (Abhi <-> Chetan)
  const messages8 = await Promise.all([
    Message.create({
      sender: userIds[4],
      chatId: chat8._id,
      content: "Hi Chetan!",
    }),
    Message.create({
      sender: userIds[9],
      chatId: chat8._id,
      content: "Hello Abhi! How can I help?",
    }),
  ]);

  messages8[0].markAsRead(userIds[9]);
  await Promise.all(messages8.map((m) => m.save()));

  chat8.lastMessage = messages8[messages8.length - 1]._id;
  chat8.lastMessageAt = messages8[messages8.length - 1].createdAt;
  await chat8.save();

  const totalMessages = messages1.length + messages2.length + messages3.length + messages4.length + messages5.length + messages6.length + messages7.length + messages8.length;
  console.log(`✅ Created ${totalMessages} messages`);

  console.log("🌱 Database seed completed successfully!");

  return {
    users: userIds,
    chats: chats.map((c) => c._id.toString()),
  };
};

// Run seed if this file is executed directly
if (require.main === module) {
  import("../config/database")
    .then(({ connectDatabase }) => connectDatabase())
    .then(() => seedDatabase())
    .then(() => {
      console.log("✅ Seed completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Seed failed:", error);
      process.exit(1);
    });
}

