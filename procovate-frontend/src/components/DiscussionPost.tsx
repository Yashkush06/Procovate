import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageCircle, CornerUpLeft } from "lucide-react";

interface DiscussionPostProps {
  author: {
    name: string;
    avatar: string;
  };
  date: string;
  title: string;
  content: string;
  replies: number;
  tags: Array<{ label: string; color: string }>;
}

const DiscussionPost = ({
  author,
  date,
  title,
  content,
  replies,
  tags,
}: DiscussionPostProps) => {
  return (
    <div className="glass-card rounded-xl p-6 hover:bg-card-glass/90 transition-colors">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold flex-shrink-0">
          {author.avatar}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <span className="font-semibold text-foreground">{author.name}</span>
            <span className="text-xs text-muted-foreground">{date}</span>
            {tags.map((tag, index) => (
              <Badge key={index} className={`${tag.color} border-0 text-xs`}>
                {tag.label}
              </Badge>
            ))}
          </div>
          
          <h4 className="text-lg font-semibold text-foreground mb-2">{title}</h4>
          <p className="text-muted-foreground text-sm mb-4">{content}</p>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
              <MessageCircle className="w-4 h-4 mr-2" />
              {replies} replies
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
              <CornerUpLeft className="w-4 h-4 mr-2" />
              Reply
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiscussionPost;
