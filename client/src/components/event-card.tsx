import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Clock, Trophy, GraduationCap, Video, Users2 } from "lucide-react";
import type { Event } from "@shared/schema";

interface EventCardProps {
  event: Event;
  onRegister: () => void;
  isRegistering: boolean;
  isRegistered: boolean;
  status?: "upcoming" | "ongoing" | "past";
}

export default function EventCard({ event, onRegister, isRegistering, isRegistered, status = "upcoming" }: EventCardProps) {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'quiz':
        return Trophy;
      case 'hackathon':
        return Trophy;
      case 'webinar':
        return Video;
      case 'workshop':
        return Users2;
      default:
        return Calendar;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'quiz':
        return "text-primary";
      case 'hackathon':
        return "text-secondary";
      case 'webinar':
        return "text-success";
      case 'workshop':
        return "text-accent";
      default:
        return "text-primary";
    }
  };

  const getEventBadgeColor = (type: string) => {
    switch (type) {
      case 'quiz':
        return "bg-primary/10 text-primary";
      case 'hackathon':
        return "bg-secondary/10 text-secondary";
      case 'webinar':
        return "bg-success/10 text-success";
      case 'workshop':
        return "bg-accent/10 text-accent";
      default:
        return "bg-primary/10 text-primary";
    }
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  const formatTime = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
  };

  const getStatusBadge = () => {
    switch (status) {
      case "ongoing":
        return <Badge className="bg-success/10 text-success">Live Now</Badge>;
      case "past":
        return <Badge variant="secondary">Completed</Badge>;
      default:
        return event.registrationOpen ? (
          <Badge className="bg-success/10 text-success">Registration Open</Badge>
        ) : (
          <Badge variant="secondary">Registration Closed</Badge>
        );
    }
  };

  const EventIcon = getEventIcon(event.type);

  return (
    <Card className="elevation-1 hover:elevation-2 transition-all h-full" data-testid={`event-card-${event.id}`}>
      <CardContent className="p-6 flex flex-col h-full">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-12 h-12 ${getEventBadgeColor(event.type)} rounded-lg flex items-center justify-center`}>
            <EventIcon className={getEventColor(event.type)} size={20} />
          </div>
          {getStatusBadge()}
        </div>
        
        <h3 className="text-lg font-semibold mb-2" data-testid="event-title">
          {event.title}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-4 flex-1" data-testid="event-description">
          {event.description}
        </p>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="mr-2" size={14} />
            <span>{formatDate(event.startDate)}</span>
            {event.endDate && (
              <span> - {formatDate(event.endDate)}</span>
            )}
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Clock className="mr-2" size={14} />
            <span>{formatTime(event.startDate)}</span>
          </div>
          
          {event.location && (
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="mr-2" size={14} />
              <span>{event.location}</span>
            </div>
          )}
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Users className="mr-2" size={14} />
            <span>
              {event.participants?.length || 0} participants
              {event.maxParticipants && ` • ${event.maxParticipants} max`}
            </span>
          </div>
        </div>
        
        <div className="mt-auto">
          {status === "past" ? (
            <Button variant="outline" className="w-full" disabled>
              Event Completed
            </Button>
          ) : isRegistered ? (
            <Button variant="outline" className="w-full" disabled>
              Registered
            </Button>
          ) : !event.registrationOpen ? (
            <Button variant="outline" className="w-full" disabled>
              Registration Closed
            </Button>
          ) : event.maxParticipants && event.participants && event.participants.length >= event.maxParticipants ? (
            <Button variant="outline" className="w-full" disabled>
              Event Full
            </Button>
          ) : (
            <Button
              onClick={onRegister}
              disabled={isRegistering}
              className="w-full"
              data-testid={`register-button-${event.id}`}
            >
              {isRegistering ? "Registering..." : "Register Now"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
