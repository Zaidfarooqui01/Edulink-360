import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import ProfileSidebar from "@/components/profile-sidebar";
import ActivityFeed from "@/components/activity-feed";
import AchievementsChart from "@/components/achievements-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Calendar, Trophy, Briefcase, Users, FileImage, Video, FileText } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: posts } = useQuery({
    queryKey: ["/api/posts"],
  });

  const { data: events } = useQuery({
    queryKey: ["/api/events"],
  });

  const { data: jobs } = useQuery({
    queryKey: ["/api/jobs"],
  });

  if (!user) return null;

  const upcomingEvents = events?.slice(0, 2) || [];
  const recommendedJobs = jobs?.slice(0, 2) || [];

  return (
    <div className="min-h-screen bg-background" data-testid="dashboard-page">
      <Navigation />
      
      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar */}
        <div className="lg:col-span-1">
          <ProfileSidebar user={user} />
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Activity Feed */}
          <ActivityFeed posts={posts || []} />

          {/* Upcoming Events */}
          <Card className="elevation-1" data-testid="upcoming-events">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl">Upcoming Events</CardTitle>
              <Button variant="ghost" size="sm" className="text-primary">
                View All
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingEvents.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  No upcoming events available
                </p>
              ) : (
                upcomingEvents.map((event: any) => (
                  <div
                    key={event.id}
                    className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:border-primary transition-colors cursor-pointer"
                    data-testid={`event-${event.id}`}
                  >
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Trophy className="text-primary" size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{event.title}</h4>
                      <p className="text-muted-foreground text-xs">
                        {new Date(event.startDate).toLocaleDateString()} • {event.location}
                      </p>
                      <p className="text-success text-xs font-medium">
                        {event.registrationOpen ? "Registration Open" : "Closed"}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Create Post */}
          <Card className="elevation-1" data-testid="create-post">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3 mb-4">
                <Avatar>
                  <AvatarImage src={user.profilePicture} />
                  <AvatarFallback>
                    {user.fullName.split(" ").map(n => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <Input
                  placeholder="Share an update, project, or achievement..."
                  className="flex-1 rounded-full"
                  data-testid="input-create-post"
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                    <FileImage className="mr-2" size={16} />
                    Photo
                  </Button>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                    <Video className="mr-2" size={16} />
                    Video
                  </Button>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                    <FileText className="mr-2" size={16} />
                    Document
                  </Button>
                </div>
                <Button className="rounded-full" data-testid="button-post">
                  Post
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Achievements & Progress */}
          <Card className="elevation-1" data-testid="achievements">
            <CardHeader>
              <CardTitle className="text-lg">Achievements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-success/10 rounded-full flex items-center justify-center">
                    <Trophy className="text-success" size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Quiz Champion</p>
                    <p className="text-xs text-muted-foreground">Top 10 in CS Quiz</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <Briefcase className="text-primary" size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Code Contributor</p>
                    <p className="text-xs text-muted-foreground">5 Projects Published</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                <h5 className="text-sm font-medium mb-2">Monthly Progress</h5>
                <AchievementsChart />
              </div>
            </CardContent>
          </Card>

          {/* Suggested Connections */}
          <Card className="elevation-1" data-testid="suggested-connections">
            <CardHeader>
              <CardTitle className="text-lg">Suggested Connections</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback>LP</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">Lisa Park</p>
                  <p className="text-xs text-muted-foreground">Data Scientist at Meta</p>
                  <p className="text-xs text-muted-foreground">3 mutual connections</p>
                </div>
                <Button size="sm" variant="outline" data-testid="button-connect">
                  Connect
                </Button>
              </div>

              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback>DK</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">David Kim</p>
                  <p className="text-xs text-muted-foreground">CS Senior at MIT</p>
                  <p className="text-xs text-muted-foreground">Stanford CS Group</p>
                </div>
                <Button size="sm" variant="outline" data-testid="button-connect">
                  Connect
                </Button>
              </div>
              
              <Button variant="ghost" className="w-full text-primary text-sm">
                View All Suggestions
              </Button>
            </CardContent>
          </Card>

          {/* Job Recommendations */}
          <Card className="elevation-1" data-testid="job-recommendations">
            <CardHeader>
              <CardTitle className="text-lg">Recommended Jobs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recommendedJobs.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  No job recommendations available
                </p>
              ) : (
                recommendedJobs.map((job: any) => (
                  <div
                    key={job.id}
                    className="p-3 border border-border rounded-lg hover:border-primary transition-colors cursor-pointer"
                    data-testid={`job-recommendation-${job.id}`}
                  >
                    <h5 className="text-sm font-medium">{job.title}</h5>
                    <p className="text-xs text-muted-foreground">{job.company} • {job.location}</p>
                    <Badge variant="secondary" className="text-xs mt-1">
                      {job.type}
                    </Badge>
                  </div>
                ))
              )}
              <Button variant="ghost" className="w-full text-primary text-sm">
                Browse All Jobs
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
