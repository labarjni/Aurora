import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'

export function CreatePost() {
    const [content, setContent] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')
    const { user } = useAuth()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user || !content.trim()) return

        setIsLoading(true)
        setError('')

        const res = await fetch('/api/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content, userId: user.id }),
        })

        const data = await res.json()

        if (res.ok) {
            setContent('')
            window.location.reload()
        } else {
            setError(data.error || 'Ошибка публикации')
        }

        setIsLoading(false)
    }

    return (
        <div className="bg-[#3B4252] rounded-2xl p-6 shadow-lg">
            <form onSubmit={handleSubmit}>
        <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Что нового?"
            className="w-full px-4 py-2 bg-[#2E3440] border border-[#81A1C1] rounded-lg focus:outline-none focus:border-[#88C0D0] transition-colors text-[#E5E9F0] resize-none mb-3"
            rows={3}
        />
                {error && <p className="text-[#BF616A] text-sm mb-3">{error}</p>}
                <button type="submit" disabled={isLoading} className="w-full py-2 bg-[#88C0D0] text-[#2E3440] font-semibold rounded-lg hover:opacity-90 transition">
                    {isLoading ? 'Проверка...' : 'Опубликовать'}
                </button>
            </form>
        </div>
    )
}