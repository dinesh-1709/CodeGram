import mongoose from "mongoose";
import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import Comment from "../models/comment.model.js";

export const addPost = async (req, res) => {
  try {
    const { title, code, language, repoLink, caption } = req.body;
    const userId = req.id;
    if (!title || !code || !language || !caption) {
      return res.status(400).json({ message: "All required fields (title, code, language, caption) must be provided", success: false });
    }
    const post = await Post.create({
      title,
      code,
      language,
      repoLink: repoLink || "",
      caption,
      author: userId,
    });
    const user = await User.findById(userId);

    if (user) {
      user.posts.push(post._id);
      await user.save();
    }
    await post.populate({ path: "author", select: "-password" });
    return res.status(201).json({
      message: "Post created successfully",
      success: true,
      post,
    });
  } catch (error) {
    console.error("Add Post Error:", error);
    return res.status(500).json({ message: "Failed to create post", success: false });
  }
};
export const getAllPost = async (req, res) => {
  try {

    const userId = req.id;

    const posts = await Post.find()
      .populate("author")
      .populate({
        path: "comments",
        populate: {
          path: "author",
          select: "username fullName githubUsername bio"
        }
      })
      .lean();

    const updatedPosts = posts.map((post) => {

      const isLiked = post.likes?.some(
        id => id.toString() === userId
      );

      return {
        ...post,
        likesCount: post.likes?.length || 0,
        isLiked,
        commentsCount: post.comments?.length || 0
      };
    });

    return res.status(200).json({
      success: true,
      posts: updatedPosts,
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch posts",
    });
  }
};
export const toggleLike = async(req,res)=>{
    try {

        const postId = req.params.id;
        const userId = req.id;

        const post = await Post.findById(postId);

        if(!post){
            return res.status(404).json({
                success:false,
                message:"Post not found"
            })
        }

        const alreadyLiked = post.likes.some(
            id => id.toString() === userId
        );

        if(alreadyLiked){
            post.likes.pull(userId);
        }
        else{
            post.likes.push(userId);
        }

        await post.save();

        return res.status(200).json({
            success:true,
            liked:!alreadyLiked,
            likesCount:post.likes.length
        })

    } catch (error) {
        console.error("Toggle Like Error:", error);
        return res.status(500).json({ message: "Failed to toggle like", success: false });
    }
}
export const deletePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.id; // from auth middleware

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (post.author.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this post",
      });
    }

    await Post.findByIdAndDelete(postId);
    await Comment.deleteMany({ post: postId });
    await User.findByIdAndUpdate(userId, { $pull: { posts: postId } });

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Delete Post Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const addComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.id;
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required",
      });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const comment = await Comment.create({
      post: postId,
      author: userId,
      text,
    });

    post.comments.push(comment._id);
    await post.save();

    await comment.populate({
      path: "author",
      select: "username fullName githubUsername bio",
    });

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment,
    });
  } catch (error) {
    console.error("Add Comment Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const post = await Post.findById(comment.post);
    const isCommentAuthor = comment.author.toString() === userId.toString();
    const isPostAuthor = post && post.author.toString() === userId.toString();

    if (!isCommentAuthor && !isPostAuthor) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this comment",
      });
    }

    await Comment.findByIdAndDelete(commentId);

    if (post) {
      post.comments.pull(commentId);
      await post.save();
    }

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("Delete Comment Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getPostComments = async (req, res) => {
  try {
    const postId = req.params.id;
    const comments = await Comment.find({ post: postId })
      .populate("author", "username fullName githubUsername bio")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      comments,
    });
  } catch (error) {
    console.error("Get Comments Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
