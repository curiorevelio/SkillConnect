import { Navigation } from "@/components/ui/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

export default function BrowseExperts() {
  const { data: experts, isLoading } = useQuery({
    queryKey: ["/api/experts"],
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Find Your Expert</h1>
          <p className="text-slate-300 text-lg">
            Browse professionals across different industries and expertise areas.
          </p>
        </div>

        {/* Filters */}
        <Card className="bg-slate-800 border-slate-700 mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-slate-50 focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>All Categories</option>
                  <option>Technology</option>
                  <option>Business</option>
                  <option>Design</option>
                  <option>Marketing</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Experience</label>
                <select className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-slate-50 focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>Any Level</option>
                  <option>5+ Years</option>
                  <option>10+ Years</option>
                  <option>15+ Years</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Price Range</label>
                <select className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-slate-50 focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>Any Price</option>
                  <option>$50 - $100</option>
                  <option>$100 - $200</option>
                  <option>$200+</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Availability</label>
                <select className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-slate-50 focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>Any Time</option>
                  <option>This Week</option>
                  <option>Next Week</option>
                  <option>This Month</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Expert Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="bg-slate-800 border-slate-700">
                  <CardContent className="p-6">
                    <div className="flex items-center mb-4">
                      <Skeleton className="w-16 h-16 rounded-full mr-4" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <Skeleton className="h-16 w-full mb-4" />
                    <div className="flex gap-2 mb-4">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-6 w-12" />
                      <Skeleton className="h-6 w-20" />
                    </div>
                    <div className="flex justify-between items-center">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-10 w-24" />
                    </div>
                  </CardContent>
                </Card>
              ))
            : experts?.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-slate-400 text-lg">No experts found. Be the first to join as an expert!</p>
                  <Button 
                    className="mt-4" 
                    onClick={() => window.location.href = "/api/login"}
                  >
                    Become an Expert
                  </Button>
                </div>
              ) : (
                experts?.map((expert) => (
                  <Card
                    key={expert.id}
                    className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-colors"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <img
                          src={`https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=face&auto=format`}
                          alt="Expert"
                          className="w-16 h-16 rounded-full object-cover mr-4"
                        />
                        <div>
                          <h3 className="text-xl font-semibold">Expert Professional</h3>
                          <p className="text-slate-400">{expert.title}</p>
                          <div className="flex items-center mt-1">
                            <div className="flex text-yellow-400 text-sm">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className="h-4 w-4 fill-current" />
                              ))}
                            </div>
                            <span className="text-slate-400 text-sm ml-2">
                              {Number(expert.rating).toFixed(1)} ({expert.reviewCount} reviews)
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-slate-300 mb-4 text-sm line-clamp-3">
                        {expert.bio || "Experienced professional ready to help you grow your career and skills."}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {expert.skills?.slice(0, 3).map((skill, index) => (
                          <Badge key={index} className="bg-primary text-white">
                            {skill}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-primary">
                          ${Number(expert.hourlyRate).toFixed(0)}/hour
                        </span>
                        <Button asChild>
                          <Link href={`/expert/${expert.id}`}>View Profile</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
        </div>

        {/* Load More */}
        {experts && experts.length > 0 && (
          <div className="text-center mt-12">
            <Button variant="outline" className="border-slate-600 text-slate-300">
              Load More Experts
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
