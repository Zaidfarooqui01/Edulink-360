import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Briefcase, MapPin, Clock, Heart, ExternalLink } from "lucide-react";
import type { Job } from "@shared/schema";

interface JobCardProps {
  job: Job;
  onApply: () => void;
  isApplied: boolean;
  isApplying: boolean;
}

export default function JobCard({ job, onApply, isApplied, isApplying }: JobCardProps) {
  const getCompanyInitial = (company: string) => {
    return company.charAt(0).toUpperCase();
  };

  const getCompanyColor = (company: string) => {
    const colors = [
      "from-blue-500 to-blue-600",
      "from-green-500 to-green-600", 
      "from-purple-500 to-purple-600",
      "from-red-500 to-red-600",
      "from-yellow-500 to-yellow-600"
    ];
    const index = company.length % colors.length;
    return colors[index];
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  return (
    <Card className="elevation-1 hover:elevation-2 transition-all cursor-pointer" data-testid={`job-card-${job.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4 flex-1">
            {/* Company Logo */}
            <Avatar className="w-12 h-12">
              <div className={`w-full h-full bg-gradient-to-br ${getCompanyColor(job.company)} rounded-full flex items-center justify-center`}>
                <span className="text-white font-bold text-lg">
                  {getCompanyInitial(job.company)}
                </span>
              </div>
              <AvatarFallback>
                {getCompanyInitial(job.company)}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-1" data-testid="job-title">
                {job.title}
              </h3>
              <p className="text-muted-foreground mb-2" data-testid="job-company">
                {job.company} • {job.location}
              </p>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2" data-testid="job-description">
                {job.description}
              </p>
              
              <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                <span className="flex items-center">
                  <Briefcase className="mr-1" size={14} />
                  {job.type}
                </span>
                <span className="flex items-center">
                  <MapPin className="mr-1" size={14} />
                  {job.location.includes("Remote") ? "Remote" : "On-site"}
                </span>
                <span className="flex items-center">
                  <Clock className="mr-1" size={14} />
                  {job.createdAt ? formatDate(new Date(job.createdAt)) : "Recently"}
                </span>
              </div>
              
              <div className="flex items-center space-x-2 flex-wrap">
                {job.skills?.slice(0, 3).map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-xs">
                    {skill}
                  </Badge>
                ))}
                {job.skills && job.skills.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{job.skills.length - 3} more
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end space-y-2 ml-4">
            <Button
              onClick={onApply}
              disabled={isApplied || isApplying}
              className="min-w-[100px]"
              data-testid={`apply-button-${job.id}`}
            >
              {isApplying ? "Applying..." : isApplied ? "Applied" : "Apply Now"}
            </Button>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" data-testid={`save-job-${job.id}`}>
                <Heart size={16} />
              </Button>
              <Button variant="ghost" size="sm" data-testid={`view-job-${job.id}`}>
                <ExternalLink size={16} />
              </Button>
            </div>
          </div>
        </div>
        
        {job.applications && job.applications.length > 0 && (
          <div className="mt-4 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              {job.applications.length} {job.applications.length === 1 ? "application" : "applications"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
