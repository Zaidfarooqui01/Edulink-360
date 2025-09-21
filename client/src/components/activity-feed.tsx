import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Heart, MessageCircle, Share, MoreHorizontal, Briefcase, Trophy, Users } from "lucide-react";
import type { Post } from "@shared/schema";

interface ActivityFeedProps {
  posts: Post[];
}

export default function ActivityFeed({ posts }: ActivityFeedProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'project':
        return Briefcase;
      case 'achievement':
        return Trophy;
      default:
        return Users;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'project':
        return "text-primary";
      case 'achievement':
        return "text-success";
      default:
        return "text-muted-foreground";
    }
  };

  const formatTimeAgo = (date: Date | string) => {
    const now = new Date();
    const postDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - postDate.getTime());
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "1 day ago";
    return `${diffDays} days ago`;
  };

  // Mock activity data for demonstration
  const mockActivities = [
    {
      id: "1",
      user: {
        name: "Sarah Wilson",
        avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b100?w=150&h=150&fit=crop&crop=face",
        title: "Software Engineer at Google"
      },
      type: "project",
      content: "Just completed an AI-powered study assistant that helps students optimize their learning schedules! 🤖",
      timeAgo: "2 hours ago",
      likes: 24,
      comments: 8,
      shares: 3
    },
    {
      id: "2", 
      user: {
        name: "Michael Chen",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
        title: "Senior Developer at Microsoft"
      },
      type: "job",
      content: "We're hiring! Software Engineering Intern position open at Microsoft for Summer 2024. Great opportunity for CS students!",
      timeAgo: "4 hours ago",
      likes: 42,
      comments: 15,
      shares: 12
    },
    {
      id: "3",
      user: {
        name: "Dr. Emily Rodriguez",
        avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
        title: "Professor at Stanford University"
      },
      type: "event",
      content: "Excited to announce our upcoming webinar on 'Career Transitions in Tech' this Friday! Register now to secure your spot.",
      timeAgo: "1 day ago", 
      likes: 18,
      comments: 5,
      shares: 7
    }
  ];

  const activities = posts.length > 0 ? posts : mockActivities;

  return (
    <Card className="elevation-1" data-testid="activity-feed">
      <CardHeader>
        <CardTitle className="text-xl">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No activity yet</h3>
            <p className="text-muted-foreground">
              Connect with people and start sharing updates to see activity here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity: any) => (
              <div
                key={activity.id}
                className="flex items-start space-x-3 p-3 hover:bg-muted/50 rounded-lg transition-colors"
                data-testid={`activity-${activity.id}`}
              >
                <Avatar>
                  <AvatarImage src={activity.user?.avatar || activity.authorId} />
                  <AvatarFallback>
                    {activity.user?.name?.split(" ").map((n: string) => n[0]).join("") || "U"}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <p className="text-sm font-medium">
                      {activity.user?.name || "Unknown User"}
                    </p>
                    {activity.type && (
                      <Badge variant="secondary" className="text-xs">
                        {activity.type}
                      </Badge>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {activity.timeAgo || (activity.createdAt ? formatTimeAgo(activity.createdAt) : "Recently")}
                    </p>
                  </div>
                  
                  {activity.user?.title && (
                    <p className="text-xs text-muted-foreground mb-2">{activity.user.title}</p>
                  )}
                  
                  <p className="text-sm mb-3">
                    {activity.content}
                  </p>
                  
                  {activity.type === 'project' && (
                    <div className="mt-2 p-3 bg-muted rounded-lg">
                      <h4 className="font-medium text-sm">AI-Powered Study Assistant</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Built a machine learning model to help students optimize their study schedules...
                      </p>
                    </div>
                  )}
                  
                  {activity.type === 'job' && (
                    <div className="mt-2 p-3 bg-primary/10 rounded-lg">
                      <h4 className="font-medium text-sm">Software Engineering Intern - Microsoft</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Summer 2024 internship opportunity for CS students...
                      </p>
                    </div>
                  )}
                  
                  {activity.type === 'event' && (
                    <div className="mt-2 p-3 bg-secondary/10 rounded-lg">
                      <h4 className="font-medium text-sm">Career Transition in Tech</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Join us this Friday for insights on switching careers in technology...
                      </p>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-4 mt-3">
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                      <Heart size={16} className="mr-1" />
                      <span className="text-xs">{activity.likes || 0}</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                      <MessageCircle size={16} className="mr-1" />
                      <span className="text-xs">{activity.comments || 0}</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                      <Share size={16} className="mr-1" />
                      <span className="text-xs">{activity.shares || 0}</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground">
                      <MoreHorizontal size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="text-center mt-6">
          <Button variant="ghost" className="text-primary" data-testid="view-all-activities">
            View All Activities
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
