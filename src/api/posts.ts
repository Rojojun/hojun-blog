import type { Post } from "../model/Posts"
import { apiClient } from "./client"

export const getPosts = async (): Promise<Post[]> => {
  const response = await apiClient.get<Post[]>('/posts')
  return response.data
}
