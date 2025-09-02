import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { FileText, List, Clock, Users, Zap, Upload } from "lucide-react";
import { useEffect } from "react";
import { trackPageView } from "@/lib/analytics";

export const Landing = () => {
  useEffect(() => {
    trackPageView('landing');
  }, []);

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center space-y-6 mb-16">
          <Badge variant="secondary" className="mx-auto">
            <Zap className="h-3 w-3 mr-1" />
            AI-Powered Story Crafting
          </Badge>
          
          <h1 className="text-4xl md:text-6xl font-bold">
            Turn Your Story Into a{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Punchy 60-Second Pitch
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Create compelling personal narratives and LinkedIn introductions that
            capture attention and open doors to new opportunities
          </p>
        </div>

        {/* Main Action Cards */}
        <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6 max-w-6xl mx-auto mb-16">
          <Card className="p-6 shadow-elevated hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
            <div className="text-center space-y-4">
              <div className="bg-primary-light rounded-2xl p-3 w-14 h-14 mx-auto flex items-center justify-center">
                <FileText className="h-7 w-7 text-primary" />
              </div>
              
              <h3 className="text-xl font-bold">Paste Your Story</h3>
              
              <p className="text-muted-foreground text-sm">
                Already have a rough draft? Paste it here and we'll polish it into a compelling 
                60-second narrative
              </p>
              
              <Button asChild variant="default" size="default" className="w-full">
                <Link to="/build?mode=paste">
                  Paste Story →
                </Link>
              </Button>
            </div>
          </Card>

          <Card className="p-6 shadow-elevated hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
            <div className="text-center space-y-4">
              <div className="bg-yellow-100 rounded-2xl p-3 w-14 h-14 mx-auto flex items-center justify-center">
                <List className="h-7 w-7 text-yellow-600" />
              </div>
              
              <h3 className="text-xl font-bold">Guided Form</h3>
              
              <p className="text-muted-foreground text-sm">
                Start from scratch with our step-by-step form that helps you craft your 
                story from the ground up
              </p>
              
              <Button asChild variant="hero" size="default" className="w-full">
                <Link to="/build?mode=guided">
                  Build Story →
                </Link>
              </Button>
            </div>
          </Card>

          <Card className="p-6 shadow-elevated hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
            <div className="text-center space-y-4">
              <div className="bg-green-100 rounded-2xl p-3 w-14 h-14 mx-auto flex items-center justify-center">
                <Upload className="h-7 w-7 text-green-600" />
              </div>
              
              <h3 className="text-xl font-bold">Use Your Resume</h3>
              
              <p className="text-muted-foreground text-sm">
                Upload or paste your resume, and we'll craft your 60-second story from it
              </p>
              
              <Button asChild variant="hero" size="default" className="w-full">
                <Link to="/build?mode=resume">
                  Upload Resume →
                </Link>
              </Button>
            </div>
          </Card>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-16">
          <div className="text-center space-y-3">
            <Clock className="h-8 w-8 text-primary mx-auto" />
            <h4 className="font-semibold">2 minutes to complete</h4>
            <p className="text-sm text-muted-foreground">Quick and efficient process</p>
          </div>
          
          <div className="text-center space-y-3">
            <Zap className="h-8 w-8 text-primary mx-auto" />
            <h4 className="font-semibold">AI-powered refinement</h4>
            <p className="text-sm text-muted-foreground">Smart suggestions and improvements</p>
          </div>
          
          <div className="text-center space-y-3">
            <Users className="h-8 w-8 text-primary mx-auto" />
            <h4 className="font-semibold">Ready-to-use formats</h4>
            <p className="text-sm text-muted-foreground">Perfect for any professional setting</p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button asChild variant="hero" size="lg" className="px-8">
            <Link to="/build">
              Get Started →
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
};