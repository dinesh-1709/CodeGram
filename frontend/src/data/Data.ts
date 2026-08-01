
import { useSelector } from "react-redux";
import store from "@/redux/store";
import axios from "axios";

export interface User {
  _id: string;
  id?: string;
  fullName: string;
  username: string;
  githubUsername: string;
  bio?: string;
  avatar?: string;
  followers?: string[];
  following?: string[];
  postsCount?: number;
}

export interface Comment {
  _id: string;
  post: string;
  author: {
    _id: string;
    username: string;
    fullName: string;
    githubUsername?: string;
    bio?: string;
  };
  text: string;
  createdAt: string;
}

export interface Post {
  _id: string;
  author: {
    _id: string;
    username: string;
    fullName: string;
    githubUsername?: string;
    bio?: string;
  };
  code: string;
  language: string;
  title: string;
  caption: string;
  timestamp?: string;
  commentsCount: number;
  comments?: Comment[];
  likesCount: number;
  isLiked: boolean;
}

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const getSuggestedUsers = async () => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/api/auth/getUsers`,
      { withCredentials: true }
    );
    return res.data.users || [];
  } catch (error) {
    console.error("Failed to fetch suggested users:", error);
    return [];
  }
};

export const getAllPosts = async () => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/api/post/getPost`,
      { withCredentials: true }
    );
    return res.data.posts || [];
  } catch (error) {
    console.error("Failed to fetch posts:", error);
    return [];
  }
};

export const getGithubRepos = async (username: string) => {
  if (!username) return [];
  try {
    const res = await axios.get(`https://api.github.com/users/${username}/repos`);
    return res.data;
  } catch (error) {
    console.error("Failed to fetch github repos:", error);
    return [];
  }
};