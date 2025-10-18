import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThumbsUp, ThumbsDown, Star, Award } from "lucide-react";
import ProjectDetailModal from "./ProjectDetailModal";

interface ProjectCardProps {
  project_id?: number;
  title: string;
  description: string;
  matchPercentage: number;
  tags: Array<{ label: string; color: string }>;
  stats: {
    likes: number;
    dislikes: number;
    year: number;
  };
  badge?: string;
  image?: string;
  author?: string;
  team?: string[];
  date?: string;
  problemStatement?: string;
  solution?: string;
  futureScope?: string;
  githubUrl?: string;
  demoUrl?: string;
  difficulty_level?: 'beginner' | 'intermediate' | 'veteran';
  enhanced_problem_statement?: string;
  enhanced_solution?: string;
  enhanced_future_scope?: string;
  learning_outcomes?: string[];
  prerequisites?: string[];
  estimated_duration?: string;
}

const ProjectCard = (props: ProjectCardProps) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [likes, setLikes] = useState(props.stats.likes);
  const [dislikes, setDislikes] = useState(props.stats.dislikes);
  const [isLiking, setIsLiking] = useState(false);
  const [isDisliking, setIsDisliking] = useState(false);
  
  const {
    title,
    description,
    matchPercentage,
    tags,
    stats,
    badge,
    difficulty_level,
  } = props;

  const getDifficultyColor = (level?: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-500';
      case 'intermediate':
        return 'bg-yellow-500';
      case 'veteran':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getDifficultyLabel = (level?: string) => {
    switch (level) {
      case 'beginner':
        return 'Beginner';
      case 'intermediate':
        return 'Intermediate';
      case 'veteran':
        return 'Veteran';
      default:
        return 'Unknown';
    }
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent modal from opening
    if (isLiking) return;
    
    setIsLiking(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project_id: props.project_id || Math.floor(Math.random() * 2000) + 1, // Fallback for mock data
          feedback: 'upvote'
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        setLikes(result.feedback_counts.upvotes);
        setDislikes(result.feedback_counts.downvotes);
      }
    } catch (error) {
      console.error('Error submitting like:', error);
      // Optimistic update on error
      setLikes(prev => prev + 1);
    } finally {
      setIsLiking(false);
    }
  };

  const handleDislike = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent modal from opening
    if (isDisliking) return;
    
    setIsDisliking(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project_id: props.project_id || Math.floor(Math.random() * 2000) + 1, // Fallback for mock data
          feedback: 'downvote'
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        setLikes(result.feedback_counts.upvotes);
        setDislikes(result.feedback_counts.downvotes);
      }
    } catch (error) {
      console.error('Error submitting dislike:', error);
      // Optimistic update on error
      setDislikes(prev => prev + 1);
    } finally {
      setIsDisliking(false);
    }
  };

  return (
    <>
      <div className="glass-card-hover rounded-xl p-6 group">
      {/* Header with Difficulty Indicator */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2 flex-1">
          {difficulty_level && (
            <div className="flex items-center gap-1">
              <div 
                className={`w-3 h-3 rounded-full ${getDifficultyColor(difficulty_level)}`}
                title={`${getDifficultyLabel(difficulty_level)} Level`}
              />
            </div>
          )}
          <h3 
            className="text-xl font-semibold text-foreground hover:text-primary transition-colors cursor-pointer flex-1"
            onClick={() => setModalOpen(true)}
          >
            {title}
          </h3>
        </div>
        <Badge className="bg-primary/20 text-primary border-primary/30 font-mono">
          {matchPercentage}% match
        </Badge>
      </div>

      {/* Description */}
      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
        {description}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {tags.map((tag, index) => (
          <Badge
            key={index}
            className={`${tag.color} border-0 text-xs`}
          >
            {tag.label}
          </Badge>
        ))}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
        <span className="flex items-center gap-1">
          <Star className="w-3 h-3" />
          {stats.year}
        </span>
      </div>

      {/* Badge */}
      {badge && (
        <div className="flex items-center gap-2 mb-4 text-primary text-xs">
          <Award className="w-4 h-4" />
          <span>{badge}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {likes > 1000 ? `${Math.floor(likes/1000)}k` : likes} likes
          </span>
          <span className="text-sm text-muted-foreground">
            {dislikes} dislikes
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 hover:text-green-500 hover:bg-green-500/10"
            onClick={handleLike}
            disabled={isLiking}
          >
            <ThumbsUp className={`w-4 h-4 ${isLiking ? 'animate-pulse' : ''}`} />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 hover:text-red-500 hover:bg-red-500/10"
            onClick={handleDislike}
            disabled={isDisliking}
          >
            <ThumbsDown className={`w-4 h-4 ${isDisliking ? 'animate-pulse' : ''}`} />
          </Button>
        </div>
      </div>
    </div>

      <ProjectDetailModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        project={props}
      />
    </>
  );
};

export default ProjectCard;
