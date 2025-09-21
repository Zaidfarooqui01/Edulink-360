import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import EventCard from "@/components/event-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Trophy, Users, Clock, MapPin, Plus } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Events() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: events, isLoading } = useQuery({
    queryKey: ["/api/events"],
  });

  const registerMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const res = await apiRequest("POST", `/api/events/${eventId}/register`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Registration Successful",
        description: "You have successfully registered for the event.",
      });
    },
    onError: () => {
      toast({
        title: "Registration Failed",
        description: "Failed to register for the event. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (!user) return null;

  const categorizeEvents = (events: any[]) => {
    const now = new Date();
    return {
      upcoming: events?.filter(event => new Date(event.startDate) > now) || [],
      ongoing: events?.filter(event => {
        const start = new Date(event.startDate);
        const end = event.endDate ? new Date(event.endDate) : start;
        return start <= now && end >= now;
      }) || [],
      past: events?.filter(event => {
        const end = event.endDate ? new Date(event.endDate) : new Date(event.startDate);
        return end < now;
      }) || []
    };
  };

  const categorizedEvents = events ? categorizeEvents(events) : { upcoming: [], ongoing: [], past: [] };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'quiz':
        return <Trophy className="text-primary" size={20} />;
      case 'hackathon':
        return <Trophy className="text-secondary" size={20} />;
      case 'webinar':
        return <Calendar className="text-success" size={20} />;
      case 'workshop':
        return <Users className="text-accent" size={20} />;
      default:
        return <Calendar className="text-primary" size={20} />;
    }
  };

  return (
    <div className="min-h-screen bg-background" data-testid="events-page">
      <Navigation />
      
      <div className="max-w-6xl mx-auto p-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center">
              <Calendar className="mr-2" />
              Events
            </h1>
            <p className="text-muted-foreground">
              Discover and participate in educational and networking events
            </p>
          </div>
          {(user.role === "university" || user.role === "admin") && (
            <Button data-testid="button-create-event">
              <Plus className="mr-2" size={16} />
              Create Event
            </Button>
          )}
        </div>

        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upcoming" data-testid="tab-upcoming">
              Upcoming ({categorizedEvents.upcoming.length})
            </TabsTrigger>
            <TabsTrigger value="ongoing" data-testid="tab-ongoing">
              Ongoing ({categorizedEvents.ongoing.length})
            </TabsTrigger>
            <TabsTrigger value="past" data-testid="tab-past">
              Past ({categorizedEvents.past.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="mt-6">
            {categorizedEvents.upcoming.length === 0 ? (
              <Card className="p-8">
                <div className="text-center">
                  <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No upcoming events</h3>
                  <p className="text-muted-foreground">
                    Check back later for new events and opportunities.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categorizedEvents.upcoming.map((event: any) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onRegister={() => registerMutation.mutate(event.id)}
                    isRegistering={registerMutation.isPending}
                    isRegistered={event.participants?.includes(user.id)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="ongoing" className="mt-6">
            {categorizedEvents.ongoing.length === 0 ? (
              <Card className="p-8">
                <div className="text-center">
                  <Clock className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No ongoing events</h3>
                  <p className="text-muted-foreground">
                    There are no events currently in progress.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categorizedEvents.ongoing.map((event: any) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onRegister={() => registerMutation.mutate(event.id)}
                    isRegistering={registerMutation.isPending}
                    isRegistered={event.participants?.includes(user.id)}
                    status="ongoing"
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="past" className="mt-6">
            {categorizedEvents.past.length === 0 ? (
              <Card className="p-8">
                <div className="text-center">
                  <Trophy className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No past events</h3>
                  <p className="text-muted-foreground">
                    Your event history will appear here.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categorizedEvents.past.map((event: any) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onRegister={() => {}}
                    isRegistering={false}
                    isRegistered={event.participants?.includes(user.id)}
                    status="past"
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Event Statistics */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4" data-testid="stat-total-events">
            <div className="flex items-center space-x-2">
              <Calendar className="text-primary" size={20} />
              <div>
                <p className="text-sm text-muted-foreground">Total Events</p>
                <p className="text-2xl font-bold">{events?.length || 0}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4" data-testid="stat-registered-events">
            <div className="flex items-center space-x-2">
              <Users className="text-success" size={20} />
              <div>
                <p className="text-sm text-muted-foreground">Registered</p>
                <p className="text-2xl font-bold">
                  {events?.filter((e: any) => e.participants?.includes(user.id)).length || 0}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4" data-testid="stat-upcoming-events">
            <div className="flex items-center space-x-2">
              <Clock className="text-secondary" size={20} />
              <div>
                <p className="text-sm text-muted-foreground">Upcoming</p>
                <p className="text-2xl font-bold">{categorizedEvents.upcoming.length}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4" data-testid="stat-completed-events">
            <div className="flex items-center space-x-2">
              <Trophy className="text-accent" size={20} />
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{categorizedEvents.past.length}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
