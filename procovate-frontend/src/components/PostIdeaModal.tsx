import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Lightbulb, MessageSquare } from "lucide-react";
import { createCommunityPost } from "@/lib/api";

interface PostIdeaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPostCreated: () => void;
}

const PostIdeaModal = ({ open, onOpenChange, onPostCreated }: PostIdeaModalProps) => {
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "idea",
    tags: [] as string[],
    projectId: null as number | null,
    author: "Anonymous User" // In a real app, this would come from auth
  });
  const [newTag, setNewTag] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = [
    { value: "idea", label: "💡 Project Idea", icon: Lightbulb },
    { value: "discussion", label: "💬 Discussion", icon: MessageSquare },
    { value: "feedback", label: "📝 Feedback Request", icon: MessageSquare },
    { value: "collaboration", label: "🤝 Looking for Team", icon: MessageSquare }
  ];

  const suggestedTags = [
    "AI", "ML", "Blockchain", "IoT", "Web Development", "Mobile App", 
    "Game Development", "Healthcare", "FinTech", "EdTech", "Hackathon", 
    "Open Source", "Research", "Startup", "Beginner Friendly"
  ];

  const handleAddTag = (tag: string) => {
    if (tag && !formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
    }
    setNewTag("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      await createCommunityPost({
        user: formData.author,
        title: formData.title,
        message: `${formData.content}\n\nCategory: ${formData.category}\nTags: ${formData.tags.join(', ')}`,
        project_id: formData.projectId
      });

      // Reset form
      setFormData({
        title: "",
        content: "",
        category: "idea",
        tags: [],
        projectId: null,
        author: "Anonymous User"
      });

      onPostCreated();
      onOpenChange(false);
    } catch (error) {
      console.error("Error creating post:", error);
      // In a real app, show error toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card/95 backdrop-blur-xl border-white/10">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Plus className="w-6 h-6 text-primary" />
            Share Your Idea
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          {/* Author Name */}
          <div className="space-y-2">
            <Label htmlFor="author" className="text-sm font-semibold text-foreground">
              Your Name
            </Label>
            <Input
              id="author"
              value={formData.author}
              onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
              placeholder="Enter your name"
              className="bg-background/50 border-white/10"
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-foreground">Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
            >
              <SelectTrigger className="bg-background/50 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    <div className="flex items-center gap-2">
                      <category.icon className="w-4 h-4" />
                      {category.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-semibold text-foreground">
              Title *
            </Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Give your post a catchy title..."
              className="bg-background/50 border-white/10"
              required
            />
          </div>

          {/* Content */}
          <div className="space-y-2">
            <Label htmlFor="content" className="text-sm font-semibold text-foreground">
              Description *
            </Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Describe your idea, ask your question, or share your thoughts..."
              className="bg-background/50 border-white/10 min-h-[120px]"
              required
            />
          </div>

          {/* Tags */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground">Tags</Label>
            
            {/* Current Tags */}
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag) => (
                  <Badge
                    key={tag}
                    className="bg-primary/20 text-primary border-primary/30 pr-1"
                  >
                    {tag}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 ml-1 hover:bg-red-500/20"
                      onClick={() => handleRemoveTag(tag)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            )}

            {/* Add Custom Tag */}
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add a custom tag..."
                className="bg-background/50 border-white/10 flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag(newTag);
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => handleAddTag(newTag)}
                disabled={!newTag.trim()}
                className="border-white/10 hover:border-primary/50"
              >
                Add
              </Button>
            </div>

            {/* Suggested Tags */}
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Suggested tags:</Label>
              <div className="flex flex-wrap gap-2">
                {suggestedTags
                  .filter(tag => !formData.tags.includes(tag))
                  .slice(0, 10)
                  .map((tag) => (
                    <Button
                      key={tag}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddTag(tag)}
                      className="border-white/10 hover:border-primary/50 text-xs"
                    >
                      {tag}
                    </Button>
                  ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-white/5">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-white/10 hover:border-primary/50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !formData.title.trim() || !formData.content.trim()}
              className="bg-primary hover:bg-primary-glow text-primary-foreground"
            >
              {isSubmitting ? "Posting..." : "Post Idea"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PostIdeaModal;