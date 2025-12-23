import { PublicProfile } from '@/components/PublicProfile';

export default async function ProfilePage({ params }: { params: { id: string } }) {
    const { id } = await params;
    const userId = parseInt(id);

    if (isNaN(userId)) {
        return <div>Invalid User ID</div>;
    }

    return <PublicProfile userId={userId} />;
}
