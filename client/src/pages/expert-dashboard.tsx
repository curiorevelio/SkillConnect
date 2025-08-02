import { Navigation } from "@/components/ui/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DollarSign, Calendar, Star, Eye, TrendingUp, BarChart3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function ExpertDashboard() {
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
    queryKey: ["/api/expert/stats"],
    enabled: isAuthenticated,
  });

  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ["/api/expert/bookings"],
    enabled: isAuthenticated,
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ["/api/expert/reviews"],
    enabled: isAuthenticated,
  });

  const { data: expertProfile } = useQuery({
    queryKey: ["/api/expert/profile"],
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
          <h1 className="text-3xl font-bold mb-2">Expert Dashboard</h1>
          <p className="text-slate-300">Manage your services and upcoming sessions.</p>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Total Earnings</p>
                  <p className="text-2xl font-bold text-emerald-500">
                    {statsLoading ? <Skeleton className="h-8 w-16" /> : `$${stats?.totalEarnings || 0}`}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Sessions This Month</p>
                  <p className="text-2xl font-bold text-primary">
                    {statsLoading ? <Skeleton className="h-8 w-8" /> : stats?.sessionsThisMonth || 0}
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
                  <p className="text-slate-400 text-sm">Rating</p>
                  <p className="text-2xl font-bold text-yellow-500">
                    {statsLoading ? <Skeleton className="h-8 w-8" /> : (stats?.rating || 0).toFixed(1)}
                  </p>
                </div>
                <Star className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Profile Views</p>
                  <p className="text-2xl font-bold text-purple-500">
                    {statsLoading ? <Skeleton className="h-8 w-8" /> : stats?.profileViews || 0}
                  </p>
                </div>
                <Eye className="h-8 w-8 text-purple-500" />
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
                  <Button variant="outline" size="sm">
                    Manage Schedule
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
                    <p className="text-slate-500 text-sm">Sessions will appear here when clients book with you.</p>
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
                              src={`https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=48&h=48&fit=crop&crop=face&auto=format`}
                              alt="Client"
                              className="w-12 h-12 rounded-full object-cover"
                            />
                            <div>
                              <h3 className="font-semibold">Client</h3>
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
                            <span className="text-emerald-500 text-sm font-medium">
                              ${Number(booking.totalAmount).toFixed(0)}
                            </span>
                            <Button size="sm">Join</Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Bookings */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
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
                              src={`https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=48&h=48&fit=crop&crop=face&auto=format`}
                              alt="Client"
                              className="w-12 h-12 rounded-full object-cover"
                            />
                            <div>
                              <h3 className="font-semibold">Client</h3>
                              <p className="text-slate-400 text-sm">{booking.topic || "Consultation"}</p>
                              <p className="text-slate-400 text-sm">
                                Completed {new Date(booking.scheduledAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-emerald-500 text-sm font-medium">
                              ${Number(booking.totalAmount).toFixed(0)}
                            </span>
                            <span className="bg-emerald-600 text-white px-2 py-1 rounded text-xs">
                              Paid
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Earnings Chart */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle>Earnings Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-slate-900 rounded-lg border border-slate-700">
                  <div className="text-center">
                    <BarChart3 className="h-16 w-16 mx-auto mb-4 text-slate-600" />
                    <p className="text-slate-400">Earnings chart will display here</p>
                    <p className="text-slate-500 text-sm mt-2">Complete more sessions to see your progress</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  Set Availability
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Star className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Update Rates
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  View Analytics
                </Button>
              </CardContent>
            </Card>

            {/* Recent Reviews */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle>Recent Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                {reviewsLoading ? (
                  <div className="space-y-4">
                    {[...Array(2)].map((_, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex items-center">
                          <Skeleton className="w-8 h-8 rounded-full mr-3" />
                          <div className="space-y-1">
                            <Skeleton className="h-3 w-20" />
                            <Skeleton className="h-2 w-16" />
                          </div>
                        </div>
                        <Skeleton className="h-12 w-full" />
                      </div>
                    ))}
                  </div>
                ) : reviews?.length === 0 ? (
                  <div className="text-center py-8">
                    <Star className="h-12 w-12 mx-auto mb-4 text-slate-600" />
                    <p className="text-slate-400">No reviews yet</p>
                    <p className="text-slate-500 text-sm mt-2">Complete sessions to receive reviews</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews?.slice(0, 3).map((review) => (
                      <div key={review.id}>
                        <div className="flex items-center mb-2">
                          <img
                            src={`https://images.unsplash.com/photo-1494790108755-2616b612b647?w=32&h=32&fit=crop&crop=face&auto=format`}
                            alt="Reviewer"
                            className="w-8 h-8 rounded-full object-cover mr-3"
                          />
                          <div>
                            <h4 className="font-medium text-sm">Client</h4>
                            <div className="flex text-yellow-400 text-xs">
                              {[...Array(review.rating)].map((_, i) => (
                                <Star key={i} className="h-3 w-3 fill-current" />
                              ))}
                            </div>
                          </div>
                        </div>
                        <p className="text-slate-300 text-sm">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Profile Completion */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle>Profile Completion</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Overall Progress</span>
                    <span className="text-sm text-primary">
                      {expertProfile ? "85%" : "25%"}
                    </span>
                  </div>
                  <Progress value={expertProfile ? 85 : 25} className="h-2" />
                  <div className="text-xs text-slate-400 space-y-1">
                    <p>✓ Account setup</p>
                    {expertProfile ? (
                      <>
                        <p>✓ Expert profile created</p>
                        <p>✓ Bio and experience</p>
                        <p className="text-yellow-500">→ Add services and availability</p>
                      </>
                    ) : (
                      <p className="text-yellow-500">→ Complete your expert profile</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
