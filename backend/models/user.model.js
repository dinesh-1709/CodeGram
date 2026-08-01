import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    githubUsername: {
      type: String,
      required: false,
      default: "",
    },
    bio: {
      type: String,
    },
    posts:[{
      type:mongoose.Schema.Types.ObjectId,
      ref:"Post"
    }],
    followers:[{
      type:mongoose.Schema.Types.ObjectId,
      ref:"User"
    }],
    following:[{
      type:mongoose.Schema.Types.ObjectId,
      ref:"User"
    }]
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
