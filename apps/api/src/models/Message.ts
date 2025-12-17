import mongoose, { Document, Schema, Types } from "mongoose";
import { Chat } from "./Chat";
import { User } from "./User";

export interface ReadReceipt {
  userId: Types.ObjectId;
  readAt: Date;
}

export interface IMessage extends Document {
  sender: Types.ObjectId;
  chatId: Types.ObjectId;
  content: string;
  readBy: ReadReceipt[];
  createdAt: Date;
  updatedAt: Date;
  markAsRead(userId: string): void;
  isReadBy(userId: string): boolean;
}

const readReceiptSchema = new Schema<ReadReceipt>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    readAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const messageSchema = new Schema<IMessage>(
  {
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Message must have a sender"],
      index: true,
    },
    chatId: {
      type: Schema.Types.ObjectId,
      ref: "Chat",
      required: [true, "Message must belong to a chat"],
      index: true,
    },
    content: {
      type: String,
      required: [true, "Message content is required"],
      trim: true,
      maxlength: [5000, "Message content cannot exceed 5000 characters"],
    },
    readBy: {
      type: [readReceiptSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient message retrieval by chat and date
messageSchema.index({ chatId: 1, createdAt: -1 });
// Index for sender queries
messageSchema.index({ sender: 1 });

// Pre-save hook to validate sender and chat
messageSchema.pre("save", async function (next) {
  if (this.isNew) {
    // Validate sender exists
    const sender = await User.findById(this.sender);
    if (!sender) {
      return next(new Error("Sender does not exist"));
    }

    // Validate chat exists
    const chat = await Chat.findById(this.chatId);
    if (!chat) {
      return next(new Error("Chat does not exist"));
    }

    // Validate sender is a participant of the chat
    const isParticipant = chat.participants.some(
      (p: Types.ObjectId) => p.toString() === this.sender.toString()
    );
    if (!isParticipant) {
      return next(new Error("Sender must be a participant of the chat"));
    }
  }
  next();
});

// Post-save hook to update chat's lastMessage
messageSchema.post("save", async function () {
  if (this.isNew) {
    await Chat.findByIdAndUpdate(this.chatId, {
      lastMessage: this._id,
      lastMessageAt: this.createdAt,
    });
  }
});

// Instance method to mark message as read by a user
messageSchema.methods.markAsRead = function (userId: string): void {
  const userIdObj = new Types.ObjectId(userId);
  // Check if already read by this user
  const existingRead = this.readBy.find(
    (receipt: ReadReceipt) => receipt.userId.toString() === userId
  );
  if (!existingRead) {
    this.readBy.push({
      userId: userIdObj,
      readAt: new Date(),
    });
  }
};

// Instance method to check if message is read by a user
messageSchema.methods.isReadBy = function (userId: string): boolean {
  return this.readBy.some(
    (receipt: ReadReceipt) => receipt.userId.toString() === userId
  );
};

export const Message = mongoose.model<IMessage>("Message", messageSchema);

