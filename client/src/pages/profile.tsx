import { useParams } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Camera, MapPin, Calendar, Trophy, Star, Medal, GraduationCap, Building, Edit, Plus, MessageCircle, UserPlus } from "lucide-react";

export default function Profile() {
  const { user: currentUser } = useAuth();
  const params = useParams();
  const userId = params.id || currentUser?.id;

  const { data: user } = useQuery({
    queryKey: ["/api/users", userId],
    enabled: !!userId && userId !== currentUser?.id,
  });

  const { data: userPosts } = useQuery({
    queryKey: ["/api/posts", userId],
  });

  const profileUser = userId === currentUser?.id ? currentUser : user;
  const isOwnProfile = userId === currentUser?.id;

  if (!profileUser) {
    return (
      <div className="min-h-screen bg-background" data-testid="profile-loading">
        <Navigation />
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <h3 className="text-lg font-medium mb-2">Loading profile...</h3>
            <p className="text-muted-foreground">Please wait while we load the profile information.</p>
          </div>
        </div>
      </div>
    );
  }

  const achievements = [
    { icon: Trophy, title: "Dean's List", description: "Fall 2023", color: "text-success" },
    { icon: Medal, title: "Hackathon Winner", description: "Stanford TreeHacks 2023", color: "text-primary" },
    { icon: Star, title: "Top Contributor", description: "Open Source Project", color: "text-secondary" }
  ];

  const skills = [
    { name: "JavaScript", level: 90 },
    { name: "Python", level: 85 },
    { name: "React", level: 80 },
    { name: "Node.js", level: 75 },
    { name: "Machine Learning", level: 70 }
  ];

  const projects = [
    {
      title: "AI Study Assistant",
      description: "Machine learning model that helps students optimize their study schedules based on their learning patterns.",
      technologies: ["Python", "TensorFlow", "React"],
      image: "https://images.unsplash.com/photo-1555255707-c07966088b7b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200"
    },
    {
      title: "Campus Connect",
      description: "Social platform connecting students across different universities for academic collaboration.",
      technologies: ["React", "Node.js", "MongoDB"],
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200"
    }
  ];

  return (
    <div className="min-h-screen bg-background" data-testid="profile-page">
      <Navigation />
      
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        
        {/* Profile Header */}
        <Card className="elevation-1 overflow-hidden" data-testid="profile-header">
          {/* Cover Photo */}
          <div 
            className="h-48 bg-gradient-to-r from-primary to-secondary relative"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1562774053-701939374585?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=400')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            {isOwnProfile && (
              <Button size="sm" variant="secondary" className="absolute top-4 right-4">
                <Camera className="mr-2" size={16} />
                Edit Cover
              </Button>
            )}
          </div>
          
          {/* Profile Info */}
          <CardContent className="p-6 relative">
            <div className="flex flex-col md:flex-row items-center md:items-end space-y-4 md:space-y-0 md:space-x-6">
              <Avatar className="w-32 h-32 border-4 border-card shadow-lg -mt-16 md:-mt-20">
                <AvatarImage src={profileUser.profilePicture} />
                <AvatarFallback className="text-2xl">
                  {profileUser.fullName.split(" ").map(n => n[0]).join("")}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-bold mb-2" data-testid="profile-name">
                  {profileUser.fullName}
                </h1>
                <p className="text-lg text-muted-foreground mb-2">
                  {profileUser.title || "No title set"}
                </p>
                <div className="flex items-center justify-center md:justify-start text-muted-foreground mb-4">
                  <Building className="mr-2" size={16} />
                  <span>{profileUser.institution}</span>
                  {profileUser.location && (
                    <>
                      <span className="mx-2">•</span>
                      <MapPin className="mr-1" size={16} />
                      <span>{profileUser.location}</span>
                    </>
                  )}
                </div>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-4">
                  {profileUser.skills?.slice(0, 3).map((skill: string) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-muted-foreground">
                  <span>{profileUser.connections || 0} connections</span>
                  <span>{profileUser.profileViews || 0} profile views</span>
                  <span>{userPosts?.length || 0} posts</span>
                </div>
              </div>
              
              <div className="flex flex-col space-y-2">
                {isOwnProfile ? (
                  <Button data-testid="button-edit-profile">
                    <Edit className="mr-2" size={16} />
                    Edit Profile
                  </Button>
                ) : (
                  <>
                    <Button data-testid="button-connect">
                      <UserPlus className="mr-2" size={16} />
                      Connect
                    </Button>
                    <Button variant="outline" data-testid="button-message">
                      <MessageCircle className="mr-2" size={16} />
                      Message
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* About Section */}
            <Card className="elevation-1" data-testid="about-section">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>About</CardTitle>
                {isOwnProfile && (
                  <Button size="sm" variant="ghost">
                    <Edit size={16} />
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {profileUser.bio || "No bio available yet."}
                </p>
              </CardContent>
            </Card>

            {/* Experience Section */}
            <Card className="elevation-1" data-testid="experience-section">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Experience</CardTitle>
                {isOwnProfile && (
                  <Button size="sm" variant="ghost">
                    <Plus size={16} />
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Building className="text-primary" size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">Software Development Intern</h4>
                      <p className="text-muted-foreground">TechCorp Inc.</p>
                      <p className="text-sm text-muted-foreground">Jun 2023 - Aug 2023 • 3 months</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Developed and maintained web applications using React and Node.js. 
                        Collaborated with senior developers on feature implementation and bug fixes.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Projects Section */}
            <Card className="elevation-1" data-testid="projects-section">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Projects</CardTitle>
                {isOwnProfile && (
                  <Button size="sm" variant="ghost">
                    <Plus size={16} />
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projects.map((project, index) => (
                    <div key={index} className="border border-border rounded-lg p-4 hover:border-primary transition-colors">
                      <img 
                        src={project.image} 
                        alt={project.title}
                        className="w-full h-32 object-cover rounded-lg mb-3"
                      />
                      <h4 className="font-semibold mb-2">{project.title}</h4>
                      <p className="text-sm text-muted-foreground mb-3">{project.description}</p>
                      <div className="flex items-center space-x-2">
                        {project.technologies.map((tech) => (
                          <Badge key={tech} variant="outline" className="text-xs">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            
            {/* Skills Section */}
            <Card className="elevation-1" data-testid="skills-section">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Skills</CardTitle>
                {isOwnProfile && (
                  <Button size="sm" variant="ghost">
                    <Edit size={16} />
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                {skills.map((skill) => (
                  <div key={skill.name}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium">{skill.name}</span>
                      <span className="text-xs text-muted-foreground">{skill.level}%</span>
                    </div>
                    <Progress value={skill.level} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Achievements Section */}
            <Card className="elevation-1" data-testid="achievements-section">
              <CardHeader>
                <CardTitle>Achievements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {achievements.map((achievement, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center">
                      <achievement.icon className={`${achievement.color}`} size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{achievement.title}</p>
                      <p className="text-xs text-muted-foreground">{achievement.description}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Education Section */}
            <Card className="elevation-1" data-testid="education-section">
              <CardHeader>
                <CardTitle>Education</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-lg flex items-center justify-center">
                    <GraduationCap className="text-white" size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold">Bachelor of Science</h4>
                    <p className="text-muted-foreground">Computer Science</p>
                    <p className="text-sm text-muted-foreground">{profileUser.institution}</p>
                    <p className="text-sm text-muted-foreground">2021 - 2025</p>
                    <p className="text-sm text-muted-foreground">GPA: 3.8/4.0</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
