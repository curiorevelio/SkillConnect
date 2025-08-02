import { Navigation } from "@/components/ui/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Calendar, Clock, Users, Target, TrendingUp, Star } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function SeekerDashboard() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/seeker/stats"],
    enabled: isAuthenticated,
  });

  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ["/api/seeker/bookings"],
    enabled: isAuthenticated,
  });

  const { data: goals, isLoading: goalsLoading } = useQuery({
    queryKey: ["/api/seeker/goals"],
    enabled: isAuthenticated,
  });

  const upcomingBookings = bookings?.filter(
    (booking) => new Date(booking.scheduledAt) > new Date() && booking.status === "confirmed"
  ) || [];

  const recentBookings = bookings?.filter(
    (booking) => booking.status === "completed"
  ).slice(0, 3) || [];

  if (isLoading) {
    return <div className="min-h-screen bg-slate-900" />;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Dashboard</h1>
          <p className="text-slate-300">Track your learning journey and upcoming sessions.</p>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Total Sessions</p>
                  <p className="text-2xl font-bold text-primary">
                    {statsLoading ? <Skeleton className="h-8 w-8" /> : stats?.totalSessions || 0}
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Hours Learned</p>
                  <p className="text-2xl font-bold text-emerald-500">
                    {statsLoading ? <Skeleton className="h-8 w-8" /> : stats?.hoursLearned || 0}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Experts Met</p>
                  <p className="text-2xl font-bold text-yellow-500">
                    {statsLoading ? <Skeleton className="h-8 w-8" /> : stats?.expertsMetCount || 0}
                  </p>
                </div>
                <Users className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Goal Progress</p>
                  <p className="text-2xl font-bold text-purple-500">
                    {statsLoading ? <Skeleton className="h-8 w-8" /> : `${stats?.goalProgress || 0}%`}
                  </p>
                </div>
                <Target className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Upcoming Sessions */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Upcoming Sessions</CardTitle>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/browse">Book New Session</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {bookingsLoading ? (
                  <div className="space-y-4">
                    {[...Array(2)].map((_, i) => (
                      <div key={i} className="bg-slate-900 p-4 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <Skeleton className="w-12 h-12 rounded-full" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                            <Skeleton className="h-3 w-20" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : upcomingBookings.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 mx-auto mb-4 text-slate-600" />
                    <p className="text-slate-400 mb-4">No upcoming sessions</p>
                    <Button asChild>
                      <Link href="/browse">Book Your First Session</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {upcomingBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="bg-slate-900 p-4 rounded-lg border border-slate-700"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <img
                              src={`https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=48&h=48&fit=crop&crop=face&auto=format`}
                              alt="Expert"
                              className="w-12 h-12 rounded-full object-cover"
                            />
                            <div>
                              <h3 className="font-semibold">Expert Professional</h3>
                              <p className="text-slate-400 text-sm">{booking.topic || "Consultation"}</p>
                              <p className="text-slate-400 text-sm">
                                {new Date(booking.scheduledAt).toLocaleDateString()},{" "}
                                {new Date(booking.scheduledAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              Reschedule
                            </Button>
                            <Button size="sm">Join</Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Sessions */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle>Recent Sessions</CardTitle>
              </CardHeader>
              <CardContent>
                {recentBookings.length === 0 ? (
                  <div className="text-center py-8">
                    <TrendingUp className="h-12 w-12 mx-auto mb-4 text-slate-600" />
                    <p className="text-slate-400">No completed sessions yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="bg-slate-900 p-4 rounded-lg border border-slate-700"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <img
                              src={`https://images.unsplash.com/photo-1560250097-0b93528c311a?w=48&h=48&fit=crop&crop=face&auto=format`}
                              alt="Expert"
                              className="w-12 h-12 rounded-full object-cover"
                            />
                            <div>
                              <h3 className="font-semibold">Expert Professional</h3>
                              <p className="text-slate-400 text-sm">{booking.topic || "Consultation"}</p>
                              <p className="text-slate-400 text-sm">
                                {new Date(booking.scheduledAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm">
                              Leave Review
                            </Button>
                            <Button variant="outline" size="sm">
                              Book Again
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Career Goals */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Career Goals</CardTitle>
                  <Button variant="outline" size="sm">
                    Edit Goals
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {goalsLoading ? (
                  <div className="space-y-4">
                    {[...Array(2)].map((_, i) => (
                      <div key={i} className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-2 w-full" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    ))}
                  </div>
                ) : goals?.length === 0 ? (
                  <div className="text-center py-8">
                    <Target className="h-12 w-12 mx-auto mb-4 text-slate-600" />
                    <p className="text-slate-400 mb-4">No goals set yet</p>
                    <Button variant="outline" size="sm">
                      Set Your First Goal
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {goals?.slice(0, 3).map((goal) => (
                      <div key={goal.id}>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">{goal.title}</span>
                          <span className="text-sm text-slate-400">{goal.progress}%</span>
                        </div>
                        <Progress value={goal.progress} className="h-2" />
                        {goal.targetDate && (
                          <p className="text-slate-400 text-sm mt-2">
                            Target: {new Date(goal.targetDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Learning Streak */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle>Learning Streak</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">0</div>
                <p className="text-slate-400">Days in a row</p>
                <p className="text-sm text-slate-500 mt-2">Book a session to start your streak! 🔥</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
