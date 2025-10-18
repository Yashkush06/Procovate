import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ThumbsUp,
  ThumbsDown,
  Star,
  Award,
  ExternalLink,
  Share2,
  MessageCircle,
  Calendar,
  Users,
} from "lucide-react";

interface ProjectDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: {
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
  };
}

const ProjectDetailModal = ({
  open,
  onOpenChange,
  project,
}: ProjectDetailModalProps) => {
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [likes, setLikes] = useState(project.stats.likes);
  const [dislikes, setDislikes] = useState(project.stats.dislikes);
  const [isLiking, setIsLiking] = useState(false);
  const [isDisliking, setIsDisliking] = useState(false);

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
        return 'Beginner Friendly';
      case 'intermediate':
        return 'Intermediate Level';
      case 'veteran':
        return 'Advanced/Veteran';
      default:
        return 'Difficulty Unknown';
    }
  };

  const handleLike = async () => {
    if (isLiking) return;
    
    setIsLiking(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project_id: project.project_id || Math.floor(Math.random() * 2000) + 1,
          feedback: 'upvote'
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        setLikes(result.feedback_counts.upvotes);
        setDislikes(result.feedback_counts.downvotes);
        setLiked(!liked);
        if (disliked) setDisliked(false);
      }
    } catch (error) {
      console.error('Error submitting like:', error);
      setLikes(prev => prev + 1);
      setLiked(!liked);
      if (disliked) setDisliked(false);
    } finally {
      setIsLiking(false);
    }
  };

  const handleDislike = async () => {
    if (isDisliking) return;
    
    setIsDisliking(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project_id: project.project_id || Math.floor(Math.random() * 2000) + 1,
          feedback: 'downvote'
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        setLikes(result.feedback_counts.upvotes);
        setDislikes(result.feedback_counts.downvotes);
        setDisliked(!disliked);
        if (liked) setLiked(false);
      }
    } catch (error) {
      console.error('Error submitting dislike:', error);
      setDislikes(prev => prev + 1);
      setDisliked(!disliked);
      if (liked) setLiked(false);
    } finally {
      setIsDisliking(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0 gap-0 bg-card/95 backdrop-blur-xl border-white/10">
        <ScrollArea className="max-h-[90vh]">
          <div className="p-8">
            {/* Header */}
            <DialogHeader className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  {project.difficulty_level && (
                    <div className="flex items-center gap-2">
                      <div 
                        className={`w-4 h-4 rounded-full ${getDifficultyColor(project.difficulty_level)}`}
                        title={getDifficultyLabel(project.difficulty_level)}
                      />
                      <span className="text-sm text-muted-foreground">
                        {getDifficultyLabel(project.difficulty_level)}
                      </span>
                    </div>
                  )}
                </div>
                <Badge className="bg-primary/20 text-primary border-primary/30 font-mono text-base px-4 py-1">
                  {project.matchPercentage}% match
                </Badge>
              </div>
              <DialogTitle className="text-3xl font-bold text-foreground">
                {project.title}
              </DialogTitle>

              {/* Author & Metrics Bar */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                {project.author && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span>{project.author}</span>
                  </div>
                )}
                {project.date && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{project.date}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4" />
                  <span>{project.stats.year}</span>
                </div>
              </div>
            </DialogHeader>

            <Separator className="my-6 bg-white/5" />

            {/* Award Badge */}
            {project.badge && (
              <div className="flex items-center gap-3 mb-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
                <Award className="w-5 h-5 text-primary flex-shrink-0" />
                <span className="text-primary font-medium">{project.badge}</span>
              </div>
            )}

            {/* Technical Tags */}
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide">
                Technologies
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag, index) => (
                  <Badge
                    key={index}
                    className={`${tag.color} border-0 text-sm px-3 py-1`}
                  >
                    {tag.label}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator className="my-6 bg-white/5" />

            {/* Project Details Grid */}
            {(project.estimated_duration || project.prerequisites) && (
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {project.estimated_duration && (
                  <div className="glass-card rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-foreground mb-2 uppercase tracking-wide">
                      Estimated Duration
                    </h4>
                    <p className="text-primary font-medium">{project.estimated_duration}</p>
                  </div>
                )}
                
                {project.prerequisites && project.prerequisites.length > 0 && (
                  <div className="glass-card rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-foreground mb-2 uppercase tracking-wide">
                      Prerequisites
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {project.prerequisites.map((prereq, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                          {prereq}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Full Project Write-up */}
            <div className="space-y-6 mb-8">
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  Project Overview
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {project.description}
                </p>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  Problem Statement
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {project.enhanced_problem_statement || project.problemStatement || "This project addresses key challenges in its domain through innovative technological solutions."}
                </p>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  Solution Approach
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {project.enhanced_solution || project.solution || "The solution leverages modern technologies and best practices to create an effective and scalable approach to the problem."}
                </p>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  Future Scope & Enhancements
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {project.enhanced_future_scope || project.futureScope || "Future enhancements could include additional features, performance optimizations, and integration with emerging technologies."}
                </p>
              </div>

              {project.learning_outcomes && project.learning_outcomes.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">
                    Learning Outcomes
                  </h3>
                  <ul className="text-muted-foreground leading-relaxed space-y-2">
                    {project.learning_outcomes.map((outcome, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Source & Links */}
            {(project.githubUrl || project.demoUrl) && (
              <>
                <Separator className="my-6 bg-white/5" />
                <div className="mb-8">
                  <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide">
                    Project Links
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {project.githubUrl && (
                      <Button
                        variant="outline"
                        className="border-white/10 hover:border-primary/50"
                        asChild
                      >
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2"
                        >
                          <ExternalLink className="w-4 h-4" />
                          View Source Code
                        </a>
                      </Button>
                    )}
                    {project.demoUrl && (
                      <Button
                        className="bg-primary hover:bg-primary-glow"
                        asChild
                      >
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Live Demo
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </>
            )}

            <Separator className="my-6 bg-white/5" />

            {/* Footer CTAs */}
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`gap-2 ${liked ? "text-green-500" : ""} hover:text-green-500 hover:bg-green-500/10`}
                    onClick={handleLike}
                    disabled={isLiking}
                  >
                    <ThumbsUp className={`w-4 h-4 ${isLiking ? 'animate-pulse' : ''}`} />
                    <span>{likes > 1000 ? `${Math.floor(likes/1000)}k` : likes}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`gap-2 ${disliked ? "text-red-500" : ""} hover:text-red-500 hover:bg-red-500/10`}
                    onClick={handleDislike}
                    disabled={isDisliking}
                  >
                    <ThumbsDown className={`w-4 h-4 ${isDisliking ? 'animate-pulse' : ''}`} />
                    <span>{dislikes}</span>
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-white/10 hover:border-primary/50 gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </Button>
                <Button
                  className="bg-primary hover:bg-primary-glow gap-2"
                  size="sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  Join Discussion
                </Button>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default ProjectDetailModal;
