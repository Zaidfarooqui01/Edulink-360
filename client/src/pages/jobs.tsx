import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import JobCard from "@/components/job-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Filter, MapPin, Clock, Building } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Jobs() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({
    type: "",
    location: "",
    experience: ""
  });

  const { data: jobs, isLoading } = useQuery({
    queryKey: ["/api/jobs", filters],
  });

  const { data: applications } = useQuery({
    queryKey: ["/api/applications"],
  });

  const applyMutation = useMutation({
    mutationFn: async (jobId: string) => {
      const res = await apiRequest("POST", "/api/applications", {
        jobId,
        status: "pending"
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      toast({
        title: "Application Submitted",
        description: "Your application has been submitted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit application.",
        variant: "destructive",
      });
    },
  });

  if (!user) return null;

  const appliedJobIds = new Set(applications?.map((app: any) => app.jobId) || []);

  return (
    <div className="min-h-screen bg-background" data-testid="jobs-page">
      <Navigation />
      
      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <Card className="elevation-1 sticky top-4" data-testid="filters-sidebar">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Filter className="mr-2" size={20} />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium mb-2 block">Job Type</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="internship"
                      checked={filters.type === "internship"}
                      onCheckedChange={(checked) => 
                        setFilters(prev => ({ ...prev, type: checked ? "internship" : "" }))
                      }
                      data-testid="filter-internship"
                    />
                    <Label htmlFor="internship" className="text-sm">Internship</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="full-time"
                      checked={filters.type === "full-time"}
                      onCheckedChange={(checked) => 
                        setFilters(prev => ({ ...prev, type: checked ? "full-time" : "" }))
                      }
                      data-testid="filter-full-time"
                    />
                    <Label htmlFor="full-time" className="text-sm">Full-time</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="part-time"
                      checked={filters.type === "part-time"}
                      onCheckedChange={(checked) => 
                        setFilters(prev => ({ ...prev, type: checked ? "part-time" : "" }))
                      }
                      data-testid="filter-part-time"
                    />
                    <Label htmlFor="part-time" className="text-sm">Part-time</Label>
                  </div>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium mb-2 block">Location</Label>
                <Select
                  value={filters.location}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, location: value }))}
                >
                  <SelectTrigger data-testid="filter-location">
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Locations</SelectItem>
                    <SelectItem value="Remote">Remote</SelectItem>
                    <SelectItem value="San Francisco">San Francisco</SelectItem>
                    <SelectItem value="New York">New York</SelectItem>
                    <SelectItem value="Seattle">Seattle</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-sm font-medium mb-2 block">Experience Level</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="entry"
                      checked={filters.experience === "entry"}
                      onCheckedChange={(checked) => 
                        setFilters(prev => ({ ...prev, experience: checked ? "entry" : "" }))
                      }
                      data-testid="filter-entry"
                    />
                    <Label htmlFor="entry" className="text-sm">Entry Level</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="mid"
                      checked={filters.experience === "mid"}
                      onCheckedChange={(checked) => 
                        setFilters(prev => ({ ...prev, experience: checked ? "mid" : "" }))
                      }
                      data-testid="filter-mid"
                    />
                    <Label htmlFor="mid" className="text-sm">Mid Level</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="senior"
                      checked={filters.experience === "senior"}
                      onCheckedChange={(checked) => 
                        setFilters(prev => ({ ...prev, experience: checked ? "senior" : "" }))
                      }
                      data-testid="filter-senior"
                    />
                    <Label htmlFor="senior" className="text-sm">Senior Level</Label>
                  </div>
                </div>
              </div>
              
              <Button
                className="w-full"
                onClick={() => setFilters({ type: "", location: "", experience: "" })}
                variant="outline"
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Jobs List */}
        <div className="lg:col-span-3">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold flex items-center">
                <Briefcase className="mr-2" />
                Job Opportunities
              </h1>
              <p className="text-muted-foreground" data-testid="jobs-count">
                {jobs ? `Showing ${jobs.length} opportunities` : "Loading..."}
              </p>
            </div>
            <Select>
              <SelectTrigger className="w-48" data-testid="sort-jobs">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="match">Best Match</SelectItem>
                <SelectItem value="salary">Salary: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="p-6">
                  <div className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-1/2 mb-4"></div>
                    <div className="h-16 bg-muted rounded mb-4"></div>
                    <div className="flex space-x-2">
                      <div className="h-6 bg-muted rounded w-16"></div>
                      <div className="h-6 bg-muted rounded w-16"></div>
                      <div className="h-6 bg-muted rounded w-16"></div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : !jobs || jobs.length === 0 ? (
            <Card className="p-8">
              <div className="text-center">
                <Briefcase className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No jobs found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your filters to see more opportunities.
                </p>
                <Button 
                  variant="outline"
                  onClick={() => setFilters({ type: "", location: "", experience: "" })}
                >
                  Clear All Filters
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {jobs.map((job: any) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onApply={() => applyMutation.mutate(job.id)}
                  isApplied={appliedJobIds.has(job.id)}
                  isApplying={applyMutation.isPending}
                />
              ))}
            </div>
          )}
          
          {jobs && jobs.length > 0 && (
            <div className="text-center mt-8">
              <Button variant="outline" className="px-8" data-testid="button-load-more">
                Load More Jobs
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
