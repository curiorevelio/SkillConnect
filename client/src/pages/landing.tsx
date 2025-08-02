import { Navigation } from "@/components/ui/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Calendar, TrendingUp, Star } from "lucide-react";
import { Link } from "wouter";

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Product Manager",
    content: "The career guidance I received helped me transition into product management. The expert was incredibly knowledgeable and supportive.",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b647?w=64&h=64&fit=crop&crop=face",
  },
  {
    name: "Michael Rodriguez",
    role: "Software Engineer",
    content: "Amazing platform! I found the perfect mentor for my startup journey. The booking process was seamless and the session was incredibly valuable.",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=face",
  },
  {
    name: "Jessica Wong",
    role: "Marketing Director",
    content: "ExpertConnect connected me with industry leaders who provided insights I couldn't find anywhere else. Highly recommend!",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop&crop=face",
  },
];

const features = [
  {
    icon: Shield,
    title: "Verified Experts",
    description: "All our experts are thoroughly vetted professionals with proven track records in their fields.",
  },
  {
    icon: Calendar,
    title: "Easy Booking",
    description: "Schedule sessions instantly with our intuitive booking system. No back-and-forth emails.",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    description: "Set goals, track your sessions, and monitor your professional development journey.",
  },
];

export default function Landing() {
  const handleGetStarted = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50">
      <Navigation />

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 opacity-90"></div>
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1556761175-b413da4baf72?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        ></div>

        <div className="relative max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6">
              Connect with{" "}
              <span className="text-primary">Expert Professionals</span>
            </h1>
            <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto">
              Book personalized sessions with industry experts. Get guidance, mentorship, and professional services from verified professionals.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button asChild size="lg" className="text-lg font-semibold">
                <Link href="/browse">Find an Expert</Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-lg font-semibold border-slate-600 text-slate-300 hover:text-slate-50 hover:border-slate-500"
                onClick={handleGetStarted}
              >
                Become an Expert
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why Choose ExpertConnect?</h2>
            <p className="text-xl text-slate-300 max-w-2xl mx-auto">
              Professional growth made simple with verified experts and seamless booking.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature) => (
              <Card key={feature.title} className="bg-slate-900 border-slate-700">
                <CardContent className="text-center p-6">
                  <div className="bg-primary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-slate-300">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">What Our Users Say</h2>
            <p className="text-xl text-slate-300">
              Join thousands of professionals who've accelerated their careers.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="bg-slate-800 border-slate-700">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full object-cover mr-4"
                    />
                    <div>
                      <h4 className="font-semibold">{testimonial.name}</h4>
                      <p className="text-sm text-slate-400">{testimonial.role}</p>
                    </div>
                  </div>
                  <div className="flex mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-slate-300">{testimonial.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4 text-white">Ready to accelerate your career?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of professionals who are already growing with expert guidance.
          </p>
          <Button
            size="lg"
            className="bg-white text-primary hover:bg-gray-100 text-lg font-semibold"
            onClick={handleGetStarted}
          >
            Get Started Today
          </Button>
        </div>
      </section>
    </div>
  );
}
