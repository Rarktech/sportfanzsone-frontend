import getTopConversationsData from "@/lib/getTopConversationsData";
import TopConversationsSectionClient from "./TopConversationsSectionClient";

const TopConversationsSection = async () => {
      try {
    const { conversations } = await getTopConversationsData();
    return <TopConversationsSectionClient initialPosts={conversations || []} />;
  } catch (error) {
    console.error("Error fetching top conversations:", error);
    return (
      <section className="font-medium bg-gray-800 text-center py-20 text-red-500">
        Failed to load top conversations. Please try again later.
      </section>
    );
  }
};

export default TopConversationsSection;
