import { Feed } from '@/components/Feed'
import { CreatePost } from '@/components/CreatePost'
import { useAuth } from '@/hooks/useAuth'

export default function Home() {
    const { user } = useAuth()

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {user && <CreatePost />}
            <Feed />
        </div>
    )
}