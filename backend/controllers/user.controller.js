import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { fullName, email, password, githubUsername, bio, username } = req.body;
    if (!fullName || !email || !password || !username) {
      return res.status(400).json({
        message: "Full name, email, username, and password are required",
        success: false,
      });
    }

    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: "Email already registered", success: false });
    }

    const usernameExists = await User.findOne({ username });
    if (usernameExists) {
      return res.status(400).json({ message: "Username is already taken", success: false });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email,
      password: hashPassword,
      githubUsername: githubUsername || "",
      bio: bio || "",
      username,
    });

    const token = jwt.sign({ userId: user._id }, process.env.SECRET_KEY, {
      expiresIn: "1d",
    });

    const cookieOptions = {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 1 * 24 * 60 * 60 * 1000,
    };

    const safeUser = user.toObject();
    delete safeUser.password;

    return res
      .status(201)
      .cookie("token", token, cookieOptions)
      .cookie("cookie", token, cookieOptions)
      .json({
        user: safeUser,
        success: true,
        message: "User created successfully",
      });
  } catch (error) {
    console.error("Register Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Server Error", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required", success: false });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "User not found", success: false });
    }
    const comparePassword = await bcrypt.compare(password, user.password);
    if (!comparePassword) {
      return res.status(400).json({ message: "Password is incorrect", success: false });
    }

    const token = jwt.sign({ userId: user._id }, process.env.SECRET_KEY, {
      expiresIn: "1d",
    });

    const populatedUser = await User.findById(user._id)
      .select("-password")
      .populate("followers", "username fullName")
      .populate("following", "username fullName");

    const cookieOptions = {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 1 * 24 * 60 * 60 * 1000,
    };

    return res
      .status(200)
      .cookie("token", token, cookieOptions)
      .cookie("cookie", token, cookieOptions)
      .json({ user: populatedUser, success: true, message: "Logged in successfully" });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

export const logout = async (_, res) => {
  try {
    const cookieOptions = {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 0,
    };
    return res
      .cookie("token", "", cookieOptions)
      .cookie("cookie", "", cookieOptions)
      .json({
        message: "Logged out successfully.",
        success: true,
      });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({ message: "Server Error", success: false });
  }
};

export const getProfile = async (req, res) => {
  try {
    const identifier = req.params.id;
    let user;

    if (mongoose.Types.ObjectId.isValid(identifier)) {
      user = await User.findById(identifier)
        .select("-password")
        .populate({ path: "posts", options: { sort: { createdAt: -1 } } })
        .populate("followers", "username fullName")
        .populate("following", "username fullName");
    }

    if (!user) {
      user = await User.findOne({ username: identifier })
        .select("-password")
        .populate({ path: "posts", options: { sort: { createdAt: -1 } } })
        .populate("followers", "username fullName")
        .populate("following", "username fullName");
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      message: "Profile fetched successfully",
      user,
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const currentUserId = req.id;
    const users = await User.find({ _id: { $ne: currentUserId } })
      .select("-password")
      .lean();

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

export const followOrUnfollow = async (req, res) => {
  try {
    const followerId = req.id; // current logged-in user
    const targetUserId = req.params.id; // user to follow/unfollow

    if (followerId.toString() === targetUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow/unfollow yourself",
      });
    }

    const follower = await User.findById(followerId);
    const targetUser = await User.findById(targetUserId);

    if (!follower || !targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isFollowing = follower.following.includes(targetUserId);

    if (isFollowing) {
      // Unfollow
      follower.following.pull(targetUserId);
      targetUser.followers.pull(followerId);
      await follower.save();
      await targetUser.save();

      return res.status(200).json({
        success: true,
        message: "Unfollowed successfully",
        following: false,
      });
    } else {
      // Follow
      follower.following.push(targetUserId);
      targetUser.followers.push(followerId);
      await follower.save();
      await targetUser.save();

      return res.status(200).json({
        success: true,
        message: "Followed successfully",
        following: true,
      });
    }
  } catch (error) {
    console.error("Follow/Unfollow Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
export const updateProfile = async (req, res) => {
  try {
    const { fullName, username, bio, githubUsername } = req.body;

    if (!fullName || !username) {
      return res.status(400).json({
        success: false,
        message: "Full name and username are required",
      });
    }

    // ✅ USE req.id (set by middleware)
    const updatedUser = await User.findByIdAndUpdate(
      req.id,
      {
        fullName,
        username,
        bio,
        githubUsername,
      },
      { new: true }
    ).select("-password");

    return res.status(200).json({
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const searchUser = async(req,res) =>{
  try {
    const query = req.query.q;

    // if query empty
    if (!query) {
      return res.status(200).json([]);
    }

    // search users
    const users = await User.find({
      username: {
        $regex: query,
        $options: "i",
      },
    })
      .select("username profilePic")
      .limit(10);

    res.status(200).json(users);
    } catch (error) {
        console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
    }
};