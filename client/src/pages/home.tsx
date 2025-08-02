import { Navigation } from "@/components/ui/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Calendar, Users, Target, BookOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  const { user } = useAuth();

  const { data: userProfile } = useQuery({
    queryKey: ["/api/auth/user"],
  });

  const getDashboardUrl = () => {
    return userProfile?.userType === "expert" ? "/dashboard/expert" : "/dashboard/seeker";
  };

  const quickActions = [
    {
      icon: Users,
      title: "Find Experts",
      description: "Browse and connect with verified professionals",
      href: "/browse",
      color: "bg-blue-600",
    },
    {
      icon: Calendar,
      title: "My Sessions",
      description: "View and manage your upcoming sessions",
      href: getDashboardUrl(),
      color: "bg-emerald-600",
    },
    {
      icon: Target,
      title: "Set Goals",
      description: "Define and track your career objectives",
      href: getDashboardUrl(),
      color: "bg-purple-600",
    },
    {
      icon: BookOpen,
      title: "Learning Path",
      description: "Access your personalized learning journey",
      href: getDashboardUrl(),
      color: "bg-orange-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-4">
            Welcome back, {user?.firstName || "there"}! 👋
          </h1>
          <p className="text-xl text-slate-300">
            {userProfile?.userType === "expert"
              ? "Ready to share your expertise and help others grow?"
              : "Ready to accelerate your professional growth?"}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action) => (
              <Card
                key={action.title}
                className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-colors cursor-pointer"
              >
                <Link href={action.href}>
                  <CardContent className="p-6">
                    <div className={`${action.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                      <action.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{action.title}</h3>
                    <p className="text-slate-400 text-sm">{action.description}</p>
                  </CardContent>
                </Link>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Recent Activity</h2>
            <Button asChild variant="outline">
              <Link href={getDashboardUrl()}>View Dashboard</Link>
            </Button>
          </div>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-8 text-center">
              <div className="text-slate-400 mb-4">
                <Calendar className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Recent Activity</h3>
              <p className="text-slate-400 mb-6">
                {userProfile?.userType === "expert"
                  ? "Start by setting up your profile and services to begin receiving bookings."
                  : "Book your first session with an expert to get started!"}
              </p>
              <Button asChild>
                <Link href={userProfile?.userType === "expert" ? getDashboardUrl() : "/browse"}>
                  {userProfile?.userType === "expert" ? "Set Up Profile" : "Find an Expert"}
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Popular This Week */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Popular This Week</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">System Design</h3>
                <p className="text-slate-400 text-sm mb-4">
                  Learn scalable architecture patterns from senior engineers.
                </p>
                <div className="flex items-center text-sm text-slate-500">
                  <Users className="h-4 w-4 mr-1" />
                  <span>127 sessions this week</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">Career Strategy</h3>
                <p className="text-slate-400 text-sm mb-4">
                  Get personalized advice on advancing your career.
                </p>
                <div className="flex items-center text-sm text-slate-500">
                  <Users className="h-4 w-4 mr-1" />
                  <span>98 sessions this week</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">UX Design</h3>
                <p className="text-slate-400 text-sm mb-4">
                  Master user experience design with industry experts.
                </p>
                <div className="flex items-center text-sm text-slate-500">
                  <Users className="h-4 w-4 mr-1" />
                  <span>85 sessions this week</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
