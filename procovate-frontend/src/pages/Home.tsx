import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SplineBackground from "@/components/SplineBackground";
import FeatureCard from "@/components/FeatureCard";
import { Search, Sparkles, Zap, Users, TrendingUp } from "lucide-react";

const Home = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/projects?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/projects');
    }
  };

  const handleCategoryClick = (category: string) => {
    navigate(`/projects?search=${encodeURIComponent(category)}`);
  };

  const stats = [
    { value: "10K+", label: "Projects" },
    { value: "50K+", label: "Students" },
    { value: "100+", label: "Universities" },
    { value: "95%", label: "Success Rate" },
  ];

  const features = [
    {
      icon: Sparkles,
      title: "AI-Powered Search",
      description:
        "Our intelligent search understands your needs and recommends the perfect projects for you.",
    },
    {
      icon: Zap,
      title: "Real-Time Collaboration",
      description:
        "Connect with innovators worldwide and collaborate on cutting-edge projects in real-time.",
    },
    {
      icon: Users,
      title: "Thriving Community",
      description:
        "Join thousands of students sharing ideas, getting feedback, and building together.",
    },
  ];

  const techCategories = [
    "AI & ML",
    "IoT",
    "Blockchain",
    "Robotics",
    "Web3",
    "Healthcare Tech",
  ];

  return (
    <div className="min-h-screen">
      <SplineBackground />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm text-primary mb-6 animate-pulse-glow">
              <Sparkles className="w-4 h-4" />
              AI-Powered Project Discovery
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Discover Your Next{" "}
              <span className="bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                Innovation Project
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Explore thousands of student projects powered by AI. Find inspiration,
              collaborate, and bring your ideas to life.
            </p>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto mb-8">
              <div className="glass-card p-2 rounded-2xl flex items-center gap-2 glow-primary">
                <Search className="w-5 h-5 text-muted-foreground ml-3" />
                <Input
                  type="text"
                  placeholder="Search for projects or technologies..."
                  className="flex-1 bg-transparent border-0 focus-visible:ring-0 text-foreground placeholder:text-muted-foreground"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button 
                  className="bg-primary hover:bg-primary-glow text-primary-foreground rounded-xl px-8"
                  onClick={handleSearch}
                >
                  Search
                </Button>
              </div>
            </div>

            {/* Tech Categories */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {techCategories.map((category) => (
                <Button
                  key={category}
                  variant="outline"
                  className="rounded-full border-white/10 hover:border-primary/50 hover:bg-primary/10"
                  onClick={() => handleCategoryClick(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="relative py-20 px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Why Choose <span className="text-primary">Procovate</span>?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              The smartest way for students to discover, share, and collaborate on
              innovative projects
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-20">
            {features.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-8 glass-card rounded-xl hover:scale-105 transition-transform"
              >
                <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 px-6">
        <div className="container mx-auto max-w-4xl">
          <div className="glass-card rounded-3xl p-12 text-center glow-primary">
            <TrendingUp className="w-12 h-12 text-primary mx-auto mb-6 animate-float" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join thousands of innovators discovering and building amazing projects
              together.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button className="bg-primary hover:bg-primary-glow text-primary-foreground px-8 py-6 text-lg rounded-xl">
                Get Started
              </Button>
              <Button
                variant="outline"
                className="border-white/10 hover:border-primary/50 px-8 py-6 text-lg rounded-xl"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
