import User from "../models/user.model.js";
import Message from "../models/message.model.js";

import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

const toIdString = (value) => value?.toString();

const blockedByTarget = async (myId, targetId) => {
  const blockedBy = await User.exists({
    _id: targetId,
    blockedUsers: myId,
  });
  return Boolean(blockedBy);
};

const sanitizeUser = (userDoc) => ({
  _id: userDoc._id,
  fullName: userDoc.fullName,
  profilePic: userDoc.profilePic,
  createdAt: userDoc.createdAt,
  updatedAt: userDoc.updatedAt,
});

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;
    const me = await User.findById(loggedInUserId).select("contacts blockedUsers");

    const blockedByUsers = await User.find({ blockedUsers: loggedInUserId }).select("_id");
    const blockedByIds = blockedByUsers.map((user) => user._id.toString());

    const visibleContactIds = (me.contacts || []).filter((contactId) => {
      const id = contactId.toString();
      return (
        id !== loggedInUserId.toString() &&
        !(me.blockedUsers || []).some((blockedId) => blockedId.toString() === id) &&
        !blockedByIds.includes(id)
      );
    });

    // Get saved contacts
    const savedContacts = await User.find({ _id: { $in: visibleContactIds } })
      .select("fullName profilePic createdAt updatedAt")
      .sort({ fullName: 1 });

    // Get unsaved users who have sent messages to this user
    const messageFromUsers = await Message.find({ receiverId: loggedInUserId })
      .distinct("senderId");

    const unsavedSenderIds = messageFromUsers.filter((senderId) => {
      const id = senderId.toString();
      const isContact = visibleContactIds.some((contactId) => contactId.toString() === id);
      const iBlocked = (me.blockedUsers || []).some((blockedId) => blockedId.toString() === id);
      const blockedMe = blockedByIds.includes(id);
      return !isContact && !iBlocked && !blockedMe;
    });

    const unsavedSenders = await User.find({ _id: { $in: unsavedSenderIds } })
      .select("fullName profilePic createdAt updatedAt")
      .sort({ fullName: 1 });

    // Combine and tag contacts vs pending
    const combinedUsers = [
      ...savedContacts.map((user) => ({
        ...user.toObject ? user.toObject() : user,
        isContact: true,
      })),
      ...unsavedSenders.map((user) => ({
        ...user.toObject ? user.toObject() : user,
        isContact: false,
      })),
    ].sort((a, b) => a.fullName.localeCompare(b.fullName));

    res.status(200).json(combinedUsers);
  } catch (error) {
    console.error("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const myId = req.user._id;

    const me = await User.findById(myId).select("blockedUsers");
    if ((me.blockedUsers || []).some((id) => id.toString() === userToChatId)) {
      return res.status(403).json({ message: "You blocked this user" });
    }

    if (await blockedByTarget(myId, userToChatId)) {
      return res.status(403).json({ message: "You cannot access this chat" });
    }

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    });

    res.status(200).json(messages);
  } catch (error) {
    console.log("Error in getMessages controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    const sender = await User.findById(senderId).select("blockedUsers contacts");
    if ((sender.blockedUsers || []).some((id) => id.toString() === receiverId)) {
      return res.status(403).json({ message: "You blocked this user" });
    }

    if (await blockedByTarget(senderId, receiverId)) {
      return res.status(403).json({ message: "You cannot message this user" });
    }

    // Message request guard:
    // - First outreach is allowed.
    // - Replying to an incoming request is allowed only after either side saves contact.
    const senderHasReceiverAsContact = (sender.contacts || []).some(
      (id) => id.toString() === receiverId
    );

    if (!senderHasReceiverAsContact) {
      const hasIncomingFromReceiver = await Message.exists({
        senderId: receiverId,
        receiverId: senderId,
      });

      if (hasIncomingFromReceiver) {
        const receiverSavedSender = await User.exists({
          _id: receiverId,
          contacts: senderId,
        });

        if (!receiverSavedSender) {
          return res.status(403).json({
            message: "Save contact before replying to this message request",
          });
        }
      }
    }

    let imageUrl;
    if (image) {
      // Upload base64 image to cloudinary
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
    });

    await newMessage.save();

    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.log("Error in sendMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const meId = req.user._id;
    const query = (req.query.query || "").trim();

    if (!query) {
      return res.status(200).json([]);
    }

    const me = await User.findById(meId).select("contacts blockedUsers");
    const blockedByUsers = await User.find({ blockedUsers: meId }).select("_id");
    const blockedByIds = blockedByUsers.map((user) => user._id.toString());

    const users = await User.find({
      _id: { $ne: meId },
      fullName: { $regex: query, $options: "i" },
    })
      .select("fullName profilePic createdAt updatedAt")
      .limit(20)
      .sort({ fullName: 1 });

    const result = users
      .filter((user) => {
        const id = user._id.toString();
        const iBlocked = (me.blockedUsers || []).some((blockedId) => blockedId.toString() === id);
        const blockedMe = blockedByIds.includes(id);
        return !iBlocked && !blockedMe;
      })
      .map((user) => ({
        ...sanitizeUser(user),
        isContact: (me.contacts || []).some(
          (contactId) => contactId.toString() === user._id.toString()
        ),
      }));

    res.status(200).json(result);
  } catch (error) {
    console.log("Error in searchUsers controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const addContact = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id: contactId } = req.params;

    if (toIdString(myId) === contactId) {
      return res.status(400).json({ message: "You cannot add yourself as contact" });
    }

    const [me, contactUser] = await Promise.all([
      User.findById(myId).select("contacts blockedUsers"),
      User.findById(contactId).select("blockedUsers"),
    ]);

    if (!contactUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if ((me.blockedUsers || []).some((id) => id.toString() === contactId)) {
      return res.status(400).json({ message: "Unblock user before adding contact" });
    }

    if ((contactUser.blockedUsers || []).some((id) => id.toString() === myId.toString())) {
      return res.status(403).json({ message: "You cannot add this user" });
    }

    await User.findByIdAndUpdate(myId, { $addToSet: { contacts: contactId } }, { new: true });

    res.status(200).json({ message: "Contact saved" });
  } catch (error) {
    console.log("Error in addContact controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const removeContact = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id: contactId } = req.params;

    await User.findByIdAndUpdate(myId, { $pull: { contacts: contactId } }, { new: true });
    res.status(200).json({ message: "Contact removed" });
  } catch (error) {
    console.log("Error in removeContact controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const blockUser = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id: targetId } = req.params;

    if (toIdString(myId) === targetId) {
      return res.status(400).json({ message: "You cannot block yourself" });
    }

    const targetUser = await User.findById(targetId).select("_id");
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    await Promise.all([
      User.findByIdAndUpdate(myId, {
        $addToSet: { blockedUsers: targetId },
        $pull: { contacts: targetId },
      }),
      User.findByIdAndUpdate(targetId, { $pull: { contacts: myId } }),
    ]);

    res.status(200).json({ message: "User blocked" });
  } catch (error) {
    console.log("Error in blockUser controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const unblockUser = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id: targetId } = req.params;

    await User.findByIdAndUpdate(myId, { $pull: { blockedUsers: targetId } });
    res.status(200).json({ message: "User unblocked" });
  } catch (error) {
    console.log("Error in unblockUser controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getUserPublicProfile = async (req, res) => {
  try {
    const myId = req.user._id;
    const { id: targetId } = req.params;

    const [me, user] = await Promise.all([
      User.findById(myId).select("contacts blockedUsers"),
      User.findById(targetId).select("fullName profilePic createdAt updatedAt blockedUsers"),
    ]);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const iBlocked = (me.blockedUsers || []).some((id) => id.toString() === targetId);
    const blockedMe = (user.blockedUsers || []).some((id) => id.toString() === myId.toString());

    if (blockedMe) {
      return res.status(403).json({ message: "Profile not available" });
    }

    res.status(200).json({
      ...sanitizeUser(user),
      accountStatus: "Active",
      isContact: (me.contacts || []).some((id) => id.toString() === targetId),
      isBlocked: iBlocked,
    });
  } catch (error) {
    console.log("Error in getUserPublicProfile controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};
