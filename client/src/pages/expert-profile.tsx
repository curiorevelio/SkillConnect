import { Navigation } from "@/components/ui/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Star } from "lucide-react";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingModal } from "@/components/booking-modal";
import { useState } from "react";

export default function ExpertProfile() {
  const { expertId } = useParams<{ expertId: string }>();
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  const { data: expert, isLoading } = useQuery({
    queryKey: ["/api/experts", expertId],
    enabled: !!expertId,
  });

  const { data: services } = useQuery({
    queryKey: ["/api/experts", expertId, "services"],
    enabled: !!expertId,
  });

  const { data: reviews } = useQuery({
    queryKey: ["/api/experts", expertId, "reviews"],
    enabled: !!expertId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-50">
        <Navigation />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-10 w-32 mb-6" />
          <Card className="bg-slate-800 border-slate-700 p-8 mb-8">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <Skeleton className="w-32 h-32 rounded-full" />
              <div className="flex-1 space-y-4">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-64" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-24" />
                </div>
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-10 w-32" />
              </div>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  if (!expert) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-50">
        <Navigation />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">Expert Not Found</h1>
            <p className="text-slate-400 mb-6">The expert you're looking for doesn't exist.</p>
            <Button asChild>
              <Link href="/browse">Browse Other Experts</Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50">
      <Navigation />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/browse">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Experts
          </Link>
        </Button>

        {/* Expert Header */}
        <Card className="bg-slate-800 border-slate-700 p-8 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <img
              src={expert.user?.profileImageUrl || `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop&crop=face&auto=format`}
              alt={`${expert.user?.firstName} ${expert.user?.lastName}`}
              className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover"
            />

            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">
                {expert.user?.firstName} {expert.user?.lastName}
              </h1>
              <p className="text-xl text-slate-300 mb-3">{expert.title}</p>

              <div className="flex items-center mb-4">
                <div className="flex text-yellow-400 mr-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="text-slate-300">
                  {Number(expert.rating).toFixed(1)} ({expert.reviewCount} reviews)
                </span>
                <span className="text-slate-500 mx-2">•</span>
                <span className="text-slate-300">{expert.totalSessions}+ sessions</span>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {expert.skills?.map((skill, index) => (
                  <Badge key={index} className="bg-primary text-white">
                    {skill}
                  </Badge>
                ))}
              </div>

              <div className="text-2xl font-bold text-primary mb-4">
                ${Number(expert.hourlyRate).toFixed(0)}/hour
              </div>

              <Button onClick={() => setBookingModalOpen(true)} size="lg">
                Book a Session
              </Button>
            </div>
          </div>
        </Card>

        {/* About Section */}
        <Card className="bg-slate-800 border-slate-700 p-8 mb-8">
          <h2 className="text-2xl font-bold mb-4">About</h2>
          <div className="text-slate-300 leading-relaxed space-y-4">
            {expert.bio ? (
              <p>{expert.bio}</p>
            ) : (
              <p>
                Experienced professional with {expert.totalSessions}+ successful sessions. 
                Specializing in {expert.skills?.slice(0, 3).join(", ")} and helping 
                professionals advance their careers.
              </p>
            )}
            {expert.experience && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Experience</h3>
                <p>{expert.experience}</p>
              </div>
            )}
          </div>
        </Card>

        {/* Services Section */}
        {services && services.length > 0 && (
          <Card className="bg-slate-800 border-slate-700 p-8 mb-8">
            <h2 className="text-2xl font-bold mb-6">Services</h2>
            <div className="space-y-4">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="bg-slate-900 p-4 rounded-lg border border-slate-700"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold">{service.name}</h3>
                      <p className="text-slate-400 text-sm mb-2">
                        {service.duration} minutes
                      </p>
                      {service.description && (
                        <p className="text-slate-300">{service.description}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-primary">
                        ${Number(service.price).toFixed(0)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Recent Reviews */}
        {reviews && reviews.length > 0 && (
          <Card className="bg-slate-800 border-slate-700 p-8">
            <h2 className="text-2xl font-bold mb-6">Recent Reviews</h2>
            <div className="space-y-6">
              {reviews.slice(0, 3).map((review) => (
                <div
                  key={review.id}
                  className="border-b border-slate-700 pb-6 last:border-b-0"
                >
                  <div className="flex items-center mb-3">
                    <img
                      src={`https://images.unsplash.com/photo-1494790108755-2616b612b647?w=40&h=40&fit=crop&crop=face&auto=format`}
                      alt="Reviewer"
                      className="w-10 h-10 rounded-full object-cover mr-3"
                    />
                    <div>
                      <h4 className="font-semibold">Anonymous User</h4>
                      <div className="flex items-center">
                        <div className="flex text-yellow-400 text-sm mr-2">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-current" />
                          ))}
                        </div>
                        <span className="text-slate-400 text-sm">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-slate-300">{review.comment}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </main>

      <BookingModal
        expert={expert}
        services={services || []}
        open={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
      />
    </div>
  );
}
