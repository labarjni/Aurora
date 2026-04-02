import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { getComments, addComment } from '@/utils/storage'

interface CommentSectionProps {
    postId: string
    onCommentAdded: () => void
}

export function CommentSection({ postId, onCommentAdded }: CommentSectionProps) {
    const [comments, setComments] = useState<any[]>([])
    const [newComment, setNewComment] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')
    const { user } = useAuth()

    useEffect(() => {
        loadComments()
    }, [postId])

    const loadComments = async () => {
        const data = await getComments(postId)
        setComments(data)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user || !newComment.trim()) return

        setIsLoading(true)
        setError('')

        try {
            await addComment(newComment, user.id, postId)
            setNewComment('')
            await loadComments()
            onCommentAdded()
        } catch (err: any) {
            setError(err.message || 'Комментарий не прошёл модерацию')
        }

        setIsLoading(false)
    }

    return (
        <div className="mt-4 pt-4 border-t border-[#81A1C1]/20">
            <div className="space-y-3 max-h-96 overflow-y-auto mb-4">
                {comments.map((comment) => (
                    <div key={comment.id} className="bg-[#2E3440]/30 rounded-lg p-3">
                        <Link href={`/profile/${comment.user?.username}`} className="text-sm font-medium text-[#88C0D0] hover:underline">
                            @{comment.user?.username}
                        </Link>
                        <p className="text-sm mt-1 text-[#E5E9F0]">{comment.content}</p>
                    </div>
                ))}
                {comments.length === 0 && (
                    <p className="text-[#81A1C1] text-sm text-center py-4">Нет комментариев</p>
                )}
            </div>

            {user && (
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Написать комментарий..."
                        disabled={isLoading}
                        className="flex-1 px-4 py-2 bg-[#2E3440] border border-[#81A1C1] rounded-lg focus:outline-none focus:border-[#88C0D0] transition-colors text-[#E5E9F0] text-sm disabled:opacity-50"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !newComment.trim()}
                        className="px-4 py-2 bg-[#81A1C1] text-[#2E3440] rounded-lg hover:opacity-90 transition text-sm disabled:opacity-50"
                    >
                        {isLoading ? 'Проверка...' : 'Отправить'}
                    </button>
                </form>
            )}
            {error && <p className="text-[#BF616A] text-sm mt-2">{error}</p>}
        </div>
    )
}