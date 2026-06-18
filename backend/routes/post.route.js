import express from "express"
import { addPost, getAllPost,deletePost,toggleLike, addComment, deleteComment, getPostComments } from "../controllers/post.controller.js"
import isAuthenticated from "../middleware/isAuthenticated.js";

const router = express.Router()

router.post("/create",isAuthenticated,addPost)
router.get("/getPost",isAuthenticated,getAllPost)
router.delete("/delete/:id", isAuthenticated, deletePost);
router.post("/like/:id", isAuthenticated, toggleLike);
router.post("/:id/comment/add", isAuthenticated, addComment);
router.delete("/comment/:commentId", isAuthenticated, deleteComment);
router.get("/:id/comments", isAuthenticated, getPostComments);

export default router;