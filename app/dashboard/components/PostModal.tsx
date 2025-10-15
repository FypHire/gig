'use client'

import React, { useState } from 'react'
import { X, Heart, MessageCircle, Share2, Bookmark } from 'lucide-react'
import { timeAgo } from '../../utils/dateUtils'

interface Comment {
  id: string
  author: string
  username: string
  content: string
  createdAt: Date
  likes: number
}

interface PostModalProps {
  post: {
    id: string
    author: string
    username: string
    content: string
    postType?: 'post' | 'job' | 'gig'
    createdAt: Date
    likes: number
    comments: number
    image?: string
  } | null
  onClose: () => void
}

export default function PostModal({ post, onClose }: PostModalProps) {
  const [commentText, setCommentText] = useState('')
  const [comments, setComments] = useState<Comment[]>([
    {
      id: '1',
      author: 'Mike Johnson',
      username: 'mikej',
      content: 'This is awesome! Congrats! 🎉',
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
      likes: 5,
    },
    {
      id: '2',
      author: 'Emma Davis',
      username: 'emmad',
      content: 'Really inspiring! Keep it up 💪',
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      likes: 3,
    },
  ])
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [likeCount, setLikeCount] = useState(post?.likes || 0)

  if (!post) return null

  const handleComment = () => {
    if (commentText.trim()) {
      const newComment: Comment = {
        id: `comment-${Date.now()}`,
        author: 'You',
        username: 'you',
        content: commentText,
        createdAt: new Date(),
        likes: 0,
      }
      setComments([newComment, ...comments])
      setCommentText('')
    }
  }

  const handleLike = () => {
    setIsLiked(!isLiked)
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm overflow-y-auto p-4 scrollbar-hide">
      <div className="w-full max-w-2xl bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl my-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-light/50 dark:border-border-dark/50 sticky top-0 bg-surface-light dark:bg-surface-dark rounded-t-2xl z-10">
          <h2 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark">Post</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-background-light dark:hover:bg-background-dark transition-colors"
          >
            <X size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
          </button>
        </div>

        {/* Original Post */}
        <div className="p-4 border-b border-border-light/50 dark:border-border-dark/50">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center flex-shrink-0">
              <span className="text-base font-bold text-white">{post.author[0]}</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                <span className="font-bold text-sm text-text_primary-light dark:text-text_primary-dark">
                  {post.author}
                </span>
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                  @{post.username}
                </span>
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">·</span>
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                  {timeAgo(post.createdAt)}
                </span>
                {post.postType && post.postType !== 'post' && (
                  <>
                    <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">·</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      post.postType === 'job' 
                        ? 'bg-accent/20 text-accent' 
                        : 'bg-gradient-to-r from-primary/20 to-accent/20 text-primary'
                    }`}>
                      {post.postType === 'job' ? '💼 Job' : '⚡ Gig'}
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm md:text-base text-text_primary-light dark:text-text_primary-dark whitespace-pre-wrap mb-3">
                {post.content}
              </p>
              {post.image && (
                <div className="mb-3 rounded-xl overflow-hidden border border-border-light/50 dark:border-border-dark/50">
                  <img src={post.image} alt="Post" className="w-full h-auto" />
                </div>
              )}
              {/* Action Buttons */}
              <div className="flex items-center gap-6 pt-2">
                <button className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors">
                  <MessageCircle size={18} />
                  <span className="text-sm">{comments.length}</span>
                </button>
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-2 transition-colors ${
                    isLiked ? 'text-red-500' : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500'
                  }`}
                >
                  <Heart size={18} className={isLiked ? 'fill-current' : ''} />
                  <span className="text-sm">{likeCount}</span>
                </button>
                <button className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark hover:text-accent transition-colors">
                  <Share2 size={18} />
                </button>
                <button
                  onClick={() => setIsSaved(!isSaved)}
                  className={`flex items-center gap-2 transition-colors ${
                    isSaved ? 'text-accent' : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-accent'
                  }`}
                >
                  <Bookmark size={18} className={isSaved ? 'fill-current' : ''} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Comment Input */}
        <div className="p-4 border-b border-border-light/50 dark:border-border-dark/50">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
              <span className="text-base font-bold text-white">Y</span>
            </div>
            <div className="flex-1">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Post your reply..."
                className="w-full bg-transparent text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark text-sm resize-none focus:outline-none mb-2"
                rows={2}
              />
              <div className="flex justify-end">
                <button
                  onClick={handleComment}
                  disabled={!commentText.trim()}
                  className="px-4 py-1.5 bg-primary text-black text-sm font-bold rounded-full hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Reply
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Comments List */}
        <div className="max-h-96 overflow-y-auto scrollbar-hide">
          {comments.length > 0 ? (
            comments.map((comment) => (
              <div key={comment.id} className="p-4 border-b border-border-light/50 dark:border-border-dark/50 hover:bg-background-light/50 dark:hover:bg-background-dark/50 transition-colors">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-white">{comment.author[0]}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="font-bold text-sm text-text_primary-light dark:text-text_primary-dark">
                        {comment.author}
                      </span>
                      <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                        @{comment.username}
                      </span>
                      <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">·</span>
                      <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                        {timeAgo(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-text_primary-light dark:text-text_primary-dark mb-2">
                      {comment.content}
                    </p>
                    <div className="flex items-center gap-4">
                      <button className="flex items-center gap-1 text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors text-xs">
                        <MessageCircle size={14} />
                      </button>
                      <button className="flex items-center gap-1 text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500 transition-colors text-xs">
                        <Heart size={14} />
                        <span>{comment.likes}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center">
              <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm">
                No comments yet. Be the first to reply!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
