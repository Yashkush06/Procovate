import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { SlidersHorizontal, X } from "lucide-react";

interface AdvancedFiltersProps {
  onApplyFilters: (filters: FilterOptions) => void;
  onClearFilters: () => void;
}

export interface FilterOptions {
  domains: string[];
  technologies: string[];
  languages: string[];
  yearRange: { min: number; max: number };
  achievements: string[];
  minRating: number;
  sortBy: string;
}

const AdvancedFilters = ({ onApplyFilters, onClearFilters }: AdvancedFiltersProps) => {
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    domains: [],
    technologies: [],
    languages: [],
    yearRange: { min: 2020, max: 2025 },
    achievements: [],
    minRating: 0,
    sortBy: "relevance"
  });

  const domains = [
    "AI", "ML", "Blockchain", "IoT", "Web Development", "Mobile", 
    "Game Development", "Bioinformatics", "Cloud Computing", "Cybersecurity", 
    "Data Science", "DevOps", "Healthcare", "FinTech", "EdTech"
  ];

  const technologies = [
    "React", "Angular", "Vue", "Django", "Flask", "Spring", "Node.js", 
    "Express", "MongoDB", "MySQL", "PostgreSQL", "Redis", "Docker", 
    "Kubernetes", "AWS", "Azure", "GCP", "Firebase", "TensorFlow", 
    "PyTorch", "OpenCV", "Unity", "Unreal"
  ];

  const languages = [
    "Python", "JavaScript", "Java", "C++", "C#", "Go", "Rust", 
    "Kotlin", "Swift", "PHP", "Ruby", "TypeScript", "HTML", "CSS", "SQL", "R"
  ];

  const achievementTypes = [
    "Hackathon Winner", "Award Winner", "Featured Project", "Open Source", 
    "Research Publication", "Startup", "Competition Finalist"
  ];

  const sortOptions = [
    { value: "relevance", label: "Relevance" },
    { value: "rating", label: "Highest Rated" },
    { value: "year", label: "Most Recent" },
    { value: "likes", label: "Most Liked" }
  ];

  const handleDomainToggle = (domain: string) => {
    setFilters(prev => ({
      ...prev,
      domains: prev.domains.includes(domain)
        ? prev.domains.filter(d => d !== domain)
        : [...prev.domains, domain]
    }));
  };

  const handleTechnologyToggle = (tech: string) => {
    setFilters(prev => ({
      ...prev,
      technologies: prev.technologies.includes(tech)
        ? prev.technologies.filter(t => t !== tech)
        : [...prev.technologies, tech]
    }));
  };

  const handleLanguageToggle = (lang: string) => {
    setFilters(prev => ({
      ...prev,
      languages: prev.languages.includes(lang)
        ? prev.languages.filter(l => l !== lang)
        : [...prev.languages, lang]
    }));
  };

  const handleAchievementToggle = (achievement: string) => {
    setFilters(prev => ({
      ...prev,
      achievements: prev.achievements.includes(achievement)
        ? prev.achievements.filter(a => a !== achievement)
        : [...prev.achievements, achievement]
    }));
  };

  const handleApplyFilters = () => {
    onApplyFilters(filters);
    setOpen(false);
  };

  const handleClearFilters = () => {
    const clearedFilters: FilterOptions = {
      domains: [],
      technologies: [],
      languages: [],
      yearRange: { min: 2020, max: 2025 },
      achievements: [],
      minRating: 0,
      sortBy: "relevance"
    };
    setFilters(clearedFilters);
    onClearFilters();
    setOpen(false);
  };

  const hasActiveFilters = filters.domains.length > 0 || 
                          filters.technologies.length > 0 || 
                          filters.languages.length > 0 || 
                          filters.achievements.length > 0 || 
                          filters.minRating > 0 ||
                          filters.sortBy !== "relevance";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className={`border-white/10 hover:border-primary/50 ${hasActiveFilters ? 'border-primary/50 bg-primary/10' : ''}`}
        >
          <SlidersHorizontal className="w-5 h-5 mr-2" />
          Advanced Filters
          {hasActiveFilters && (
            <Badge className="ml-2 bg-primary text-primary-foreground">
              {filters.domains.length + filters.technologies.length + filters.languages.length + filters.achievements.length + (filters.minRating > 0 ? 1 : 0)}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-card/95 backdrop-blur-xl border-white/10">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">Advanced Filters</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          {/* Domains */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground uppercase tracking-wide">Domains</Label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {domains.map((domain) => (
                <div key={domain} className="flex items-center space-x-2">
                  <Checkbox
                    id={`domain-${domain}`}
                    checked={filters.domains.includes(domain)}
                    onCheckedChange={() => handleDomainToggle(domain)}
                  />
                  <Label htmlFor={`domain-${domain}`} className="text-sm cursor-pointer">
                    {domain}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Technologies */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground uppercase tracking-wide">Technologies</Label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {technologies.map((tech) => (
                <div key={tech} className="flex items-center space-x-2">
                  <Checkbox
                    id={`tech-${tech}`}
                    checked={filters.technologies.includes(tech)}
                    onCheckedChange={() => handleTechnologyToggle(tech)}
                  />
                  <Label htmlFor={`tech-${tech}`} className="text-sm cursor-pointer">
                    {tech}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Programming Languages */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground uppercase tracking-wide">Programming Languages</Label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {languages.map((lang) => (
                <div key={lang} className="flex items-center space-x-2">
                  <Checkbox
                    id={`lang-${lang}`}
                    checked={filters.languages.includes(lang)}
                    onCheckedChange={() => handleLanguageToggle(lang)}
                  />
                  <Label htmlFor={`lang-${lang}`} className="text-sm cursor-pointer">
                    {lang}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground uppercase tracking-wide">Achievements</Label>
            <div className="space-y-2">
              {achievementTypes.map((achievement) => (
                <div key={achievement} className="flex items-center space-x-2">
                  <Checkbox
                    id={`achievement-${achievement}`}
                    checked={filters.achievements.includes(achievement)}
                    onCheckedChange={() => handleAchievementToggle(achievement)}
                  />
                  <Label htmlFor={`achievement-${achievement}`} className="text-sm cursor-pointer">
                    {achievement}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Year Range */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground uppercase tracking-wide">Year Range</Label>
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <Label htmlFor="min-year" className="text-xs text-muted-foreground">From</Label>
                <Input
                  id="min-year"
                  type="number"
                  min="2020"
                  max="2025"
                  value={filters.yearRange.min}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    yearRange: { ...prev.yearRange, min: parseInt(e.target.value) || 2020 }
                  }))}
                  className="bg-background/50 border-white/10"
                />
              </div>
              <div className="flex-1">
                <Label htmlFor="max-year" className="text-xs text-muted-foreground">To</Label>
                <Input
                  id="max-year"
                  type="number"
                  min="2020"
                  max="2025"
                  value={filters.yearRange.max}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    yearRange: { ...prev.yearRange, max: parseInt(e.target.value) || 2025 }
                  }))}
                  className="bg-background/50 border-white/10"
                />
              </div>
            </div>
          </div>

          {/* Minimum Rating */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground uppercase tracking-wide">Minimum Rating</Label>
            <Select
              value={filters.minRating.toString()}
              onValueChange={(value) => setFilters(prev => ({ ...prev, minRating: parseFloat(value) }))}
            >
              <SelectTrigger className="bg-background/50 border-white/10">
                <SelectValue placeholder="Any rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Any rating</SelectItem>
                <SelectItem value="3">3+ stars</SelectItem>
                <SelectItem value="4">4+ stars</SelectItem>
                <SelectItem value="4.5">4.5+ stars</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Sort By */}
        <div className="space-y-3">
          <Label className="text-sm font-semibold text-foreground uppercase tracking-wide">Sort By</Label>
          <Select
            value={filters.sortBy}
            onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value }))}
          >
            <SelectTrigger className="bg-background/50 border-white/10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-white/5">
          <Button
            variant="outline"
            onClick={handleClearFilters}
            className="border-white/10 hover:border-red-500/50 hover:text-red-500"
          >
            <X className="w-4 h-4 mr-2" />
            Clear All
          </Button>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="border-white/10 hover:border-primary/50"
            >
              Cancel
            </Button>
            <Button
              onClick={handleApplyFilters}
              className="bg-primary hover:bg-primary-glow text-primary-foreground"
            >
              Apply Filters
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdvancedFilters;