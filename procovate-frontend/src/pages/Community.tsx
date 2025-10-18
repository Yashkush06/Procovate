import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import SplineBackground from "@/components/SplineBackground";
import DiscussionPost from "@/components/DiscussionPost";
import PostIdeaModal from "@/components/PostIdeaModal";
import { Plus, MessageSquare, Lightbulb, Users } from "lucide-react";
import { getCommunityPosts } from "@/lib/api";

const Community = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [communityPosts, setCommunityPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const tabs = ["All", "Discussions", "Ideas"];

  const loadCommunityPosts = async () => {
    setLoading(true);
    try {
      const response = await getCommunityPosts();
      setCommunityPosts(response.posts || []);
    } catch (error) {
      console.error("Error loading community posts:", error);
      setCommunityPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommunityPosts();
  }, []);

  const handlePostCreated = () => {
    loadCommunityPosts(); // Refresh posts after creating a new one
  };

  const stats = [
    { icon: MessageSquare, value: communityPosts.length.toString(), label: "Posts" },
    { icon: Lightbulb, value: communityPosts.reduce((acc, post) => acc + (post.reply_count || 0), 0).toString(), label: "Replies" },
    { icon: Users, value: new Set(communityPosts.map(post => post.user)).size.toString(), label: "Active Users" },
  ];

  const posts = [
    {
      author: { name: "ramandeep singh", avatar: "r" },
      date: "9/10/2025",
      title: "Procovate",
      content: "hello how are u",
      replies: 1,
      tags: [
        { label: "Project #1", color: "bg-primary/20 text-primary border-primary/30" },
        { label: "Project", color: "bg-tech-blockchain/20 text-tech-blockchain" },
      ],
    },
    {
      author: { name: "alice_dev", avatar: "a" },
      date: "9/10/2025",
      title: "Amazing blockchain project!",
      content:
        "This project really helped me understand blockchain development. The code is well-structured and documented.",
      replies: 1,
      tags: [
        { label: "Project #1", color: "bg-primary/20 text-primary border-primary/30" },
        { label: "Project", color: "bg-tech-blockchain/20 text-tech-blockchain" },
      ],
    },
    {
      author: { name: "bob_coder", avatar: "b" },
      date: "8/16/2025",
      title: "Great for learning",
      content:
        "Perfect for beginners who want to learn blockchain with Python. Highly recommended!",
      replies: 1,
      tags: [
        { label: "Project #1", color: "bg-primary/20 text-primary border-primary/30" },
        { label: "Project", color: "bg-tech-blockchain/20 text-tech-blockchain" },
      ],
    },
    {
      author: { name: "charlie_tech", avatar: "c" },
      date: "8/16/2025",
      title: "Looking for hackathon team",
      content:
        "Hi everyone! Looking for teammates for the upcoming blockchain hackathon. I have Python and Solidity experience.",
      replies: 1,
      tags: [{ label: "Discussion", color: "bg-tech-ai/20 text-tech-ai" }],
    },
    {
      author: { name: "diana_ai", avatar: "d" },
      date: "8/9/2025",
      title: "Impressive ML implementation",
      content:
        "The machine learning model in this project achieves great accuracy. Love the use of TensorFlow!",
      replies: 0,
      tags: [
        { label: "Project #2", color: "bg-primary/20 text-primary border-primary/30" },
        { label: "Project", color: "bg-tech-blockchain/20 text-tech-blockchain" },
      ],
    },
  ];

  return (
    <div className="min-h-screen pt-24">
      <SplineBackground />
      
      <div className="container mx-auto px-6 py-12 max-w-5xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4">
            <span className="text-primary">Innovators'</span> Hub
          </h1>
          <p className="text-xl text-muted-foreground mb-6">
            Share ideas, get feedback, and connect with fellow innovators
          </p>
          
          <Button 
            className="bg-primary hover:bg-primary-glow text-primary-foreground rounded-xl"
            onClick={() => setPostModalOpen(true)}
          >
            <Plus className="w-5 h-5 mr-2" />
            Post Idea
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="glass-card rounded-xl p-6 text-center">
              <stat.icon className="w-8 h-8 text-primary mx-auto mb-2" />
              <div className="text-3xl font-bold text-foreground mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-3 mb-8">
          {tabs.map((tab) => (
            <Button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full ${
                activeTab === tab
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/50 hover:bg-secondary"
              }`}
            >
              {tab}
            </Button>
          ))}
        </div>

        {/* Posts */}
        <div className="space-y-4 mb-8">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading posts...</p>
            </div>
          ) : communityPosts.length > 0 ? (
            communityPosts.map((post) => (
              <DiscussionPost 
                key={post.post_id} 
                author={{ name: post.user, avatar: post.user.charAt(0).toLowerCase() }}
                date={new Date(post.timestamp).toLocaleDateString()}
                title={post.title}
                content={post.message}
                replies={post.reply_count || 0}
                tags={[
                  { label: "Community", color: "bg-primary/20 text-primary border-primary/30" }
                ]}
              />
            ))
          ) : (
            posts.map((post, index) => (
              <DiscussionPost key={index} {...post} />
            ))
          )}
        </div>

        {/* Load More */}
        <div className="text-center">
          <Button
            variant="outline"
            className="border-white/10 hover:border-primary/50 px-12"
            onClick={loadCommunityPosts}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh Posts"}
          </Button>
        </div>

        {/* Post Idea Modal */}
        <PostIdeaModal
          open={postModalOpen}
          onOpenChange={setPostModalOpen}
          onPostCreated={handlePostCreated}
        />
      </div>
    </div>
  );
};

export default Community;
