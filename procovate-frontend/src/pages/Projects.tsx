import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SplineBackground from "@/components/SplineBackground";
import ProjectCard from "@/components/ProjectCard";
import AdvancedFilters, { type FilterOptions } from "@/components/AdvancedFilters";
import { Search } from "lucide-react";
import { searchProjects, type Project } from "@/lib/api";

const Projects = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || "");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [appliedFilters, setAppliedFilters] = useState<FilterOptions | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [currentQuery, setCurrentQuery] = useState("");
  const handleSearchRef = useRef<typeof handleSearch>();

  const filters = ["All", "AI", "IoT", "Blockchain", "Robotics", "Healthcare"];

  const handleSearch = useCallback(async (query?: string, isLoadMore: boolean = false, currentProjectsLength: number = 0) => {
    const searchTerm = query || searchQuery || "latest projects";
    
    if (!isLoadMore) {
      setLoading(true);
      setProjects([]);
      setCurrentQuery(searchTerm);
    } else {
      setLoadingMore(true);
    }
    
    setError(null);
    
    // Update URL parameters
    if (searchTerm !== "latest projects") {
      setSearchParams({ search: searchTerm });
    } else {
      setSearchParams({});
    }
    
    console.log("🔍 Searching for:", searchTerm);
    
    try {
      const offset = isLoadMore ? currentProjectsLength : 0;
      const response = await searchProjects(searchTerm, 10, offset);
      console.log("✅ Search response:", response);
      console.log("📊 Projects found:", response?.projects?.length || 0);
      
      if (response && response.projects && response.projects.length > 0) {
        if (isLoadMore) {
          setProjects(prev => [...prev, ...response.projects]);
        } else {
          setProjects(response.projects);
        }
        
        setHasMore(response.query_info?.has_more || false);
        console.log("🎯 Projects set in state:", response.projects.length);
        
        // Log LLM enhancement if available
        if (response.llm_enhancement) {
          console.log("🤖 LLM Enhancement:", response.llm_enhancement);
        }
      } else {
        console.log("⚠️ No projects found in response");
        if (!isLoadMore) {
          setProjects([]);
        }
        setHasMore(false);
      }
    } catch (err) {
      console.error("❌ Search error:", err);
      setError(`Backend connection failed. Showing sample projects.`);
      if (!isLoadMore) {
        setProjects([]); // Clear projects to show mock data
      }
      setHasMore(false);
      console.log("📋 Will show mock data as fallback");
    } finally {
      if (isLoadMore) {
        setLoadingMore(false);
      } else {
        setLoading(false);
      }
    }
  }, [searchQuery, setSearchParams]);

  // Store handleSearch in ref for useEffect
  handleSearchRef.current = handleSearch;

  // Load initial projects safely - don't crash if backend is down
  useEffect(() => {
    const loadInitialProjects = async () => {
      try {
        console.log("🚀 Loading initial projects...");
        const initialQuery = searchParams.get('search') || "latest projects";
        if (handleSearchRef.current) {
          await handleSearchRef.current(initialQuery);
        }
      } catch (error) {
        console.log("⚠️ Initial load failed, showing mock data:", error);
        setLoading(false);
        setError(null);
        setProjects([]);
      }
    };
    
    // Add a small delay to prevent immediate crash
    const timer = setTimeout(loadInitialProjects, 100);
    return () => clearTimeout(timer);
  }, [searchParams]);

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    if (filter === "All") {
      handleSearch("latest projects");
    } else {
      handleSearch(filter.toLowerCase() + " projects");
    }
  };

  const handleLoadMore = () => {
    if (currentQuery && !loadingMore && hasMore) {
      handleSearch(currentQuery, true, projects.length);
    }
  };

  const handleApplyFilters = (filters: FilterOptions) => {
    setAppliedFilters(filters);
    
    // Build search query from filters
    const searchTerms = [
      ...filters.domains,
      ...filters.technologies,
      ...filters.languages,
      ...filters.achievements
    ];
    
    const searchQuery = searchTerms.length > 0 ? searchTerms.join(' ') : 'latest projects';
    handleSearch(searchQuery);
  };

  const handleClearFilters = () => {
    setAppliedFilters(null);
    handleSearch("latest projects");
  };

  // Filter and sort projects based on applied filters
  const filteredAndSortedProjects = appliedFilters ? 
    projects
      .filter(project => {
        // Year filter
        if (project.created_year < appliedFilters.yearRange.min || 
            project.created_year > appliedFilters.yearRange.max) {
          return false;
        }
        
        // Rating filter
        if (project.rating < appliedFilters.minRating) {
          return false;
        }
        
        return true;
      })
      .sort((a, b) => {
        switch (appliedFilters.sortBy) {
          case 'rating':
            return b.rating - a.rating;
          case 'year':
            return b.created_year - a.created_year;
          case 'likes':
            return b.likes - a.likes;
          default:
            return (b.match_score || 0) - (a.match_score || 0);
        }
      })
    : projects;

  const mockProjects = [
    {
      title: "Tech Healthcare Connect",
      description:
        "Staff movie stuff us region bag true nearly key me board all popular study consider type club really",
      matchPercentage: 51,
      tags: [
        { label: "IoT", color: "bg-tech-iot/20 text-tech-iot" },
        { label: "Automation", color: "bg-tech-robotics/20 text-tech-robotics" },
        { label: "WebApp", color: "bg-tech-web3/20 text-tech-web3" },
        { label: "VR", color: "bg-tech-cloud/20 text-tech-cloud" },
      ],
      stats: { likes: 0, dislikes: 0, year: 2024 },
      badge: "Winner of Smart India Hackathon 2024",
      author: "Sarah Chen & Team",
      date: "August 2024",
      difficulty_level: "veteran" as const,
      enhanced_problem_statement: "Healthcare facilities in rural areas lack real-time monitoring and automated systems for patient care, leading to delayed responses and inefficient resource allocation.",
      enhanced_solution: "Developed an IoT-based healthcare monitoring system that integrates smart sensors, VR training modules, and automated alert systems to improve patient care and staff efficiency.",
      enhanced_future_scope: "Integration with national healthcare databases, AI-powered predictive analytics for patient outcomes, and expansion to include telemedicine capabilities.",
      learning_outcomes: ["IoT system design", "Healthcare technology integration", "Real-time data processing", "VR application development"],
      prerequisites: ["Python programming", "IoT fundamentals", "Basic healthcare knowledge", "Database management"],
      estimated_duration: "3-6 months",
      githubUrl: "https://github.com",
      demoUrl: "https://demo.com",
    },
    {
      title: "Chain FinTech Hub",
      description:
        "Rich exist check turn project ten fiscal spend month create.",
      matchPercentage: 51,
      tags: [
        { label: "Blockchain", color: "bg-tech-blockchain/20 text-tech-blockchain" },
        { label: "Sustainability", color: "bg-tech-healthcare/20 text-tech-healthcare" },
        { label: "VR", color: "bg-tech-cloud/20 text-tech-cloud" },
        { label: "Gaming", color: "bg-tech-ai/20 text-tech-ai" },
      ],
      stats: { likes: 0, dislikes: 0, year: 2023 },
      badge: "Top 10 project at Devpost Global Hackathon",
      difficulty_level: "intermediate" as const,
      enhanced_problem_statement: "Traditional financial systems lack transparency and accessibility, creating barriers for sustainable investment and financial inclusion.",
      enhanced_solution: "A blockchain-based FinTech platform that combines sustainable finance with gaming elements to make financial services more accessible and engaging.",
      enhanced_future_scope: "Integration with DeFi protocols, expansion to mobile platforms, and implementation of AI-driven investment recommendations.",
      learning_outcomes: ["Blockchain development", "Financial technology concepts", "Smart contract programming", "Sustainable finance principles"],
      prerequisites: ["JavaScript programming", "Basic blockchain knowledge", "Financial concepts", "Web development"],
      estimated_duration: "1-3 months",
    },
    {
      title: "Insight Autonomous Bot",
      description:
        "Take I structure thank somebody A recently glass sometimes million dinner explain military challenge build camera pull page that defense south learn B...",
      matchPercentage: 50,
      tags: [
        { label: "Frontend", color: "bg-tech-web3/20 text-tech-web3" },
        { label: "Cloud", color: "bg-tech-cloud/20 text-tech-cloud" },
        { label: "Database", color: "bg-tech-security/20 text-tech-security" },
        { label: "AI", color: "bg-tech-ai/20 text-tech-ai" },
      ],
      stats: { likes: 0, dislikes: 0, year: 2025 },
      badge: "Winner of Smart India Hackathon 2024",
      difficulty_level: "beginner" as const,
      enhanced_problem_statement: "Many organizations need automated systems for data collection and analysis but lack the technical expertise to implement complex AI solutions.",
      enhanced_solution: "An autonomous bot that provides intelligent insights through a user-friendly interface, making AI accessible to non-technical users.",
      enhanced_future_scope: "Integration with more data sources, advanced machine learning models, and mobile application development.",
      learning_outcomes: ["Frontend development", "Database design", "Cloud deployment", "Basic AI concepts"],
      prerequisites: ["HTML/CSS basics", "JavaScript fundamentals", "Database concepts", "Problem-solving skills"],
      estimated_duration: "2-4 weeks",
    },
    {
      title: "Neo Cybersecurity System",
      description:
        "Project share thus bit industry security another question physical mouth hotel us ever find",
      matchPercentage: 49,
      tags: [
        { label: "AI", color: "bg-tech-ai/20 text-tech-ai" },
        { label: "Automation", color: "bg-tech-robotics/20 text-tech-robotics" },
        { label: "Blockchain", color: "bg-tech-blockchain/20 text-tech-blockchain" },
      ],
      stats: { likes: 0, dislikes: 0, year: 2024 },
      badge: "Featured in GitHub Trending Repositories",
      difficulty_level: "veteran" as const,
      enhanced_problem_statement: "Modern cybersecurity threats require advanced AI-driven detection and automated response systems to protect against sophisticated attacks.",
      enhanced_solution: "A comprehensive cybersecurity system that combines AI threat detection, blockchain-based security protocols, and automated incident response.",
      enhanced_future_scope: "Integration with quantum encryption, advanced threat intelligence, and real-time global security monitoring networks.",
      learning_outcomes: ["Cybersecurity principles", "AI/ML for security", "Blockchain security", "Automated system design"],
      prerequisites: ["Network security basics", "Python programming", "Machine learning concepts", "Blockchain fundamentals"],
      estimated_duration: "3-6 months",
    },
    {
      title: "Chain Blockchain Space",
      description:
        "Future energy throw last strong back particularly respond science art mother know recently south she",
      matchPercentage: 49,
      tags: [
        { label: "Cloud", color: "bg-tech-cloud/20 text-tech-cloud" },
        { label: "ML", color: "bg-tech-ai/20 text-tech-ai" },
        { label: "Security", color: "bg-tech-security/20 text-tech-security" },
      ],
      stats: { likes: 0, dislikes: 0, year: 2025 },
      badge: "Top 10 project at Devpost Global Hackathon",
      difficulty_level: "intermediate" as const,
      enhanced_problem_statement: "Space exploration and energy management require secure, decentralized systems for data sharing and resource allocation.",
      enhanced_solution: "A blockchain-based platform for space missions that ensures secure data transmission and efficient resource management using machine learning.",
      enhanced_future_scope: "Integration with satellite networks, advanced ML models for space weather prediction, and interplanetary communication protocols.",
      learning_outcomes: ["Blockchain development", "Cloud computing", "Machine learning", "Space technology concepts"],
      prerequisites: ["Programming fundamentals", "Basic blockchain knowledge", "Cloud platforms", "Mathematics background"],
      estimated_duration: "1-3 months",
    },
    {
      title: "Deep Web Space",
      description:
        "See education piece success adult recent source news sort bring strategy subject card case sing true.",
      matchPercentage: 49,
      tags: [
        { label: "Cloud", color: "bg-tech-cloud/20 text-tech-cloud" },
        { label: "Backend", color: "bg-tech-security/20 text-tech-security" },
        { label: "MobileApp", color: "bg-tech-web3/20 text-tech-web3" },
      ],
      stats: { likes: 0, dislikes: 0, year: 2023 },
      badge: "Featured in GitHub Trending Repositories",
      difficulty_level: "beginner" as const,
      enhanced_problem_statement: "Users need secure and efficient ways to access and organize information from various web sources while maintaining privacy.",
      enhanced_solution: "A mobile application with cloud backend that provides secure web browsing and information organization capabilities.",
      enhanced_future_scope: "Enhanced privacy features, AI-powered content curation, and integration with decentralized storage systems.",
      learning_outcomes: ["Mobile app development", "Backend API design", "Cloud deployment", "Security best practices"],
      prerequisites: ["Basic programming", "Mobile development basics", "Web technologies", "Database concepts"],
      estimated_duration: "2-4 weeks",
    },
  ];

  return (
    <div className="min-h-screen pt-24">
      <SplineBackground />
      
      <div className="container mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4">
            Discover <span className="text-primary">Projects</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl">
            Explore cutting-edge student projects across various domains. Filter by
            technology and find inspiration for your next innovation.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <div className="glass-card rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-4">
              <div className="flex-1 flex items-center gap-2 bg-background/50 rounded-xl px-4 py-3">
                <Search className="w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search projects... (e.g., 'blockchain hackathon python')"
                  className="flex-1 bg-transparent border-0 focus-visible:ring-0"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <Button 
                className="bg-primary hover:bg-primary-glow text-primary-foreground px-8"
                onClick={() => handleSearch()}
                disabled={loading}
              >
                {loading ? "Searching..." : "Search"}
              </Button>
              <AdvancedFilters
                onApplyFilters={handleApplyFilters}
                onClearFilters={handleClearFilters}
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {filters.map((filter) => (
              <Button
                key={filter}
                onClick={() => handleFilterChange(filter)}
                disabled={loading}
                className={`rounded-full whitespace-nowrap ${
                  activeFilter === filter
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/50 hover:bg-secondary text-white"
                }`}
              >
                {filter}
              </Button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Searching projects...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={() => handleSearch()} variant="outline">
              Try Again
            </Button>
          </div>
        )}

        {/* Projects Grid */}
        {!loading && !error && filteredAndSortedProjects.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {filteredAndSortedProjects.map((project) => (
              <ProjectCard 
                key={project.project_id}
                project_id={project.project_id}
                title={project.project_name}
                description={project.description}
                matchPercentage={Math.round((project.match_score || 0) * 100)}
                tags={project.tags.split(', ').map(tag => ({
                  label: tag.trim(),
                  color: "bg-primary/20 text-primary"
                }))}
                stats={{
                  likes: project.likes,
                  dislikes: project.downvotes || 0,
                  year: project.created_year
                }}
                badge={project.achievements}
                author={project.project_owner}
                difficulty_level={project.difficulty_level}
                enhanced_problem_statement={project.enhanced_problem_statement}
                enhanced_solution={project.enhanced_solution}
                enhanced_future_scope={project.enhanced_future_scope}
                learning_outcomes={project.learning_outcomes}
                prerequisites={project.prerequisites}
                estimated_duration={project.estimated_duration}
              />
            ))}
          </div>
        )}

        {/* Fallback to mock data if no API results */}
        {!loading && !error && filteredAndSortedProjects.length === 0 && projects.length === 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {mockProjects.map((project, index) => (
              <ProjectCard key={`mock-${index}`} {...project} />
            ))}
          </div>
        )}

        {/* Load More */}
        {hasMore && (filteredAndSortedProjects.length > 0 || projects.length > 0) && (
          <div className="text-center">
            <Button
              variant="outline"
              className="border-white/10 hover:border-primary/50 px-12 py-6"
              onClick={handleLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                  Loading More...
                </>
              ) : (
                "Load More Projects"
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Projects;
