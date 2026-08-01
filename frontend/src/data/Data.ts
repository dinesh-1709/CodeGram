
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

export const currentUser = () => {
   const user = useSelector((store)=>store.auth.user)
   return
};

export const getSuggestedUsers = async () => {
  const res = await axios.get(
    `${import.meta.env.VITE_API_URL}/api/auth/getUsers`,
    { withCredentials: true }
  );

  return res.data.users; // ✅ return only users
};
export const getAllPosts = async()=>{
  const res = await axios.get("${import.meta.env.VITE_API_URL}/api/post/getPost",
    {withCredentials:true}
  )
  return res.data.posts;
}

export const getGithubRepos = async(username) =>{
  const res = await axios.get(`https://api.github.com/users/${username}/repos`)
  return res.data
}