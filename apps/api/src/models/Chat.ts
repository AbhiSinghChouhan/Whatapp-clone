import mongoose, { Document, Schema, Types } from "mongoose";
import { User } from "./User";

export interface IChat extends Document {
  participants: Types.ObjectId[];
  lastMessage?: Types.ObjectId;
  lastMessageAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  getOtherParticipant(userId: string): Types.ObjectId | null;
}

export interface IChatModel extends mongoose.Model<IChat> {
  findOrCreateChat(userId1: string, userId2: string): Promise<IChat>;
}

const chatSchema = new Schema<IChat>(
  {
    participants: {
      type: [Schema.Types.ObjectId],
      ref: "User",
      required: [true, "Chat must have participants"],
      validate: {
        validator: function (participants: Types.ObjectId[]) {
          // Ensure exactly 2 participants for one-on-one chats
          return participants.length === 2;
        },
        message: "Chat must have exactly 2 participants for one-on-one chat",
      },
    },
    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: "Message",
    },
    lastMessageAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
// Compound index for finding chats by participants (order-independent)
chatSchema.index({ participants: 1 });
// Index for sorting chats by recent activity
chatSchema.index({ lastMessageAt: -1 });

// Pre-save hook to validate participants exist
chatSchema.pre("save", async function (next) {
  if (this.isNew || this.isModified("participants")) {
    // Check if all participants exist
    const participants = await User.find({
      _id: { $in: this.participants },
    });
    if (participants.length !== this.participants.length) {
      return next(new Error("One or more participants do not exist"));
    }

    // Check for duplicate chats between same two users (order-independent)
    const sortedParticipants = this.participants
      .map((p) => p.toString())
      .sort();
    const existingChat = await mongoose.model("Chat").findOne({
      participants: { $all: this.participants, $size: 2 },
    });
    if (existingChat && existingChat._id.toString() !== this._id.toString()) {
      return next(new Error("Chat already exists between these participants"));
    }
  }
  next();
});

// Instance method to get the other participant
chatSchema.methods.getOtherParticipant = function (
  userId: string
): Types.ObjectId | null {
  const otherParticipant = this.participants.find(
    (p: Types.ObjectId) => p.toString() !== userId
  );
  return otherParticipant || null;
};

// Static method to find or create a chat between two users
chatSchema.statics.findOrCreateChat = async function (
  userId1: string,
  userId2: string
) {
  // Normalize user IDs to ObjectIds
  const user1Id = new Types.ObjectId(userId1);
  const user2Id = new Types.ObjectId(userId2);

  // Find existing chat (order-independent)
  let chat = await this.findOne({
    participants: { $all: [user1Id, user2Id], $size: 2 },
  });

  if (!chat) {
    // Create new chat
    chat = await this.create({
      participants: [user1Id, user2Id],
    });
  }

  return chat;
};

export const Chat = mongoose.model<IChat, IChatModel>("Chat", chatSchema);

