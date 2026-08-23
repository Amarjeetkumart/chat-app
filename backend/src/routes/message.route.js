import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
	addContact,
	blockUser,
	getMessages,
	getUserPublicProfile,
	getUsersForSidebar,
	removeContact,
	searchUsers,
	sendMessage,
	unblockUser,
} from "../controllers/message.controller.js";

const router = express.Router();

router.get("/users", protectRoute, getUsersForSidebar);
router.get("/search-users", protectRoute, searchUsers);
router.get("/profile/:id", protectRoute, getUserPublicProfile);
router.get("/:id", protectRoute, getMessages);

router.post("/contacts/:id", protectRoute, addContact);
router.delete("/contacts/:id", protectRoute, removeContact);
router.post("/block/:id", protectRoute, blockUser);
router.post("/unblock/:id", protectRoute, unblockUser);

router.post("/send/:id", protectRoute, sendMessage);

export default router;
