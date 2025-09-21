import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Users, UserPlus, UserCheck, UserX } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Network() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: connections } = useQuery({
    queryKey: ["/api/connections"],
  });

  const { data: connectionRequests } = useQuery({
    queryKey: ["/api/connections/requests"],
  });

  const { data: searchResults } = useQuery({
    queryKey: ["/api/users/search", searchQuery],
    enabled: searchQuery.length > 2,
  });

  const sendConnectionMutation = useMutation({
    mutationFn: async (recipientId: string) => {
      const res = await apiRequest("POST", "/api/connections", { recipientId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      toast({
        title: "Connection Request Sent",
        description: "Your connection request has been sent successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send connection request.",
        variant: "destructive",
      });
    },
  });

  const updateConnectionMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "accepted" | "rejected" }) => {
      const res = await apiRequest("PUT", `/api/connections/${id}`, { status });
      return res.json();
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/connections/requests"] });
      toast({
        title: status === "accepted" ? "Connection Accepted" : "Connection Rejected",
        description: `You have ${status} the connection request.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update connection request.",
        variant: "destructive",
      });
    },
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background" data-testid="network-page">
      <Navigation />
      
      <div className="max-w-6xl mx-auto p-4">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">My Network</h1>
          <p className="text-muted-foreground">
            Connect with professionals, students, and alumni in your field
          </p>
        </div>

        <Tabs defaultValue="connections" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="connections" data-testid="tab-connections">
              <Users className="mr-2" size={16} />
              Connections ({connections?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="requests" data-testid="tab-requests">
              <UserPlus className="mr-2" size={16} />
              Requests ({connectionRequests?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="discover" data-testid="tab-discover">
              <Search className="mr-2" size={16} />
              Discover
            </TabsTrigger>
            <TabsTrigger value="search" data-testid="tab-search">
              <Search className="mr-2" size={16} />
              Search
            </TabsTrigger>
          </TabsList>

          <TabsContent value="connections" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Connections</CardTitle>
              </CardHeader>
              <CardContent>
                {!connections || connections.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No connections yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Start connecting with people in your network to build professional relationships.
                    </p>
                    <Button variant="outline">Find People to Connect</Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {connections.map((connection: any) => (
                      <div
                        key={connection.id}
                        className="p-4 border border-border rounded-lg hover:border-primary transition-colors"
                        data-testid={`connection-${connection.id}`}
                      >
                        <div className="flex items-center space-x-3 mb-3">
                          <Avatar>
                            <AvatarImage src={connection.profilePicture} />
                            <AvatarFallback>
                              {connection.fullName.split(" ").map((n: string) => n[0]).join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <h4 className="font-medium">{connection.fullName}</h4>
                            <p className="text-sm text-muted-foreground">{connection.title}</p>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3">{connection.institution}</p>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" className="flex-1">
                            Message
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1">
                            View Profile
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Connection Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {!connectionRequests || connectionRequests.length === 0 ? (
                  <div className="text-center py-8">
                    <UserPlus className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No pending requests</h3>
                    <p className="text-muted-foreground">
                      You don't have any pending connection requests at the moment.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {connectionRequests.map((request: any) => (
                      <div
                        key={request.id}
                        className="flex items-center justify-between p-4 border border-border rounded-lg"
                        data-testid={`request-${request.id}`}
                      >
                        <div className="flex items-center space-x-4">
                          <Avatar>
                            <AvatarFallback>
                              {request.requester?.fullName?.split(" ").map((n: string) => n[0]).join("") || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h4 className="font-medium">{request.requester?.fullName || "Unknown User"}</h4>
                            <p className="text-sm text-muted-foreground">{request.requester?.title}</p>
                            <p className="text-xs text-muted-foreground">{request.requester?.institution}</p>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            onClick={() => updateConnectionMutation.mutate({ id: request.id, status: "accepted" })}
                            disabled={updateConnectionMutation.isPending}
                            data-testid={`button-accept-${request.id}`}
                          >
                            <UserCheck className="mr-2" size={16} />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateConnectionMutation.mutate({ id: request.id, status: "rejected" })}
                            disabled={updateConnectionMutation.isPending}
                            data-testid={`button-reject-${request.id}`}
                          >
                            <UserX className="mr-2" size={16} />
                            Decline
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="discover" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Discover People</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Discover new connections</h3>
                  <p className="text-muted-foreground mb-4">
                    Find people based on your interests, industry, and educational background.
                  </p>
                  <Button variant="outline">Browse Recommendations</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="search" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Search People</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                    <Input
                      placeholder="Search by name, institution, or role..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                      data-testid="input-search-people"
                    />
                  </div>
                </div>

                {searchQuery.length <= 2 ? (
                  <div className="text-center py-8">
                    <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Search for people</h3>
                    <p className="text-muted-foreground">
                      Enter at least 3 characters to start searching for people to connect with.
                    </p>
                  </div>
                ) : !searchResults || searchResults.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No results found</h3>
                    <p className="text-muted-foreground">
                      Try searching with different keywords or check your spelling.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {searchResults.map((person: any) => (
                      <div
                        key={person.id}
                        className="p-4 border border-border rounded-lg hover:border-primary transition-colors"
                        data-testid={`search-result-${person.id}`}
                      >
                        <div className="flex items-center space-x-3 mb-3">
                          <Avatar>
                            <AvatarImage src={person.profilePicture} />
                            <AvatarFallback>
                              {person.fullName.split(" ").map((n: string) => n[0]).join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <h4 className="font-medium">{person.fullName}</h4>
                            <p className="text-sm text-muted-foreground">{person.title}</p>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3">{person.institution}</p>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => sendConnectionMutation.mutate(person.id)}
                            disabled={sendConnectionMutation.isPending}
                            data-testid={`button-connect-${person.id}`}
                          >
                            <UserPlus className="mr-2" size={16} />
                            Connect
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1">
                            View Profile
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
