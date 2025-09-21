import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserPlus, Calendar, Upload, Trophy, Users, Eye } from "lucide-react";
import type { User } from "@shared/schema";

interface ProfileSidebarProps {
  user: User;
}

export default function ProfileSidebar({ user }: ProfileSidebarProps) {
  const quickActions = [
    { icon: UserPlus, label: "Find Mentors", color: "text-primary" },
    { icon: Calendar, label: "Join Events", color: "text-secondary" },
    { icon: Upload, label: "Upload Resume", color: "text-success" }
  ];

  return (
    <div className="space-y-6">
      <Card className="elevation-1" data-testid="profile-card">
        <CardContent className="p-6 text-center">
          <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary">
            <AvatarImage src={user.profilePicture} alt={user.fullName} />
            <AvatarFallback className="text-xl">
              {user.fullName.split(" ").map(n => n[0]).join("")}
            </AvatarFallback>
          </Avatar>
          <h3 className="text-xl font-semibold mb-1" data-testid="user-name">
            {user.fullName}
          </h3>
          <p className="text-muted-foreground mb-2" data-testid="user-title">
            {user.title || "No title set"}
          </p>
          <p className="text-sm text-muted-foreground mb-6" data-testid="user-institution">
            {user.institution}
          </p>
          
          <div className="space-y-3 mb-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Eye size={16} className="text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Profile Views</span>
              </div>
              <span className="text-sm font-medium" data-testid="profile-views">
                {user.profileViews || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Users size={16} className="text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Connections</span>
              </div>
              <span className="text-sm font-medium" data-testid="connections-count">
                {user.connections || 0}
              </span>
            </div>
            {user.ranking && (
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Trophy size={16} className="text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Ranking</span>
                </div>
                <span className="text-sm font-medium text-success" data-testid="user-ranking">
                  {user.ranking}
                </span>
              </div>
            )}
          </div>
          
          <Button asChild className="w-full" data-testid="view-profile-button">
            <Link href="/profile">View Full Profile</Link>
          </Button>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="elevation-1" data-testid="quick-actions">
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3">Quick Actions</h4>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <Button
                key={action.label}
                variant="ghost"
                className="w-full justify-start p-2 h-auto"
                data-testid={`quick-action-${action.label.toLowerCase().replace(" ", "-")}`}
              >
                <action.icon className={`mr-2 ${action.color}`} size={16} />
                <span className="text-sm">{action.label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
