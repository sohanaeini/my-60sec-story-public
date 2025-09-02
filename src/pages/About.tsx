import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Target, Users, Zap } from "lucide-react";

export const About = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold">About 60-Second Story Coach</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Transform your professional story into a powerful, memorable narrative that opens doors.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 text-center space-y-4">
              <div className="bg-primary-light rounded-full p-3 w-12 h-12 mx-auto flex items-center justify-center">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Clear Purpose</h3>
              <p className="text-muted-foreground">
                Helps professionals articulate their value clearly and confidently in any situation.
              </p>
            </Card>

            <Card className="p-6 text-center space-y-4">
              <div className="bg-primary-light rounded-full p-3 w-12 h-12 mx-auto flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">For Everyone</h3>
              <p className="text-muted-foreground">
                Whether you're starting your career or are an experienced professional, we help you shine.
              </p>
            </Card>

            <Card className="p-6 text-center space-y-4">
              <div className="bg-primary-light rounded-full p-3 w-12 h-12 mx-auto flex items-center justify-center">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Instant Results</h3>
              <p className="text-muted-foreground">
                Get your polished story, archetype, and LinkedIn tools in under 2 minutes.
              </p>
            </Card>
          </div>

          <Card className="p-8">
            <h2 className="text-2xl font-bold mb-4">The Problem We Solve</h2>
            <p className="text-muted-foreground mb-6">
              Most professionals struggle to introduce themselves effectively. They either ramble on without focus, 
              undersell their achievements, or freeze up entirely. This costs opportunities in interviews, networking 
              events, and LinkedIn outreach.
            </p>
            
            <h2 className="text-2xl font-bold mb-4">Our Solution</h2>
            <p className="text-muted-foreground">
              The 60-Second Story Coach uses AI to transform rough self-introductions into three powerful outputs: 
              a polished 60-second narrative, a story archetype that affirms your professional identity, and a 
              LinkedIn-ready invite note. The result? Confidence, clarity, and connections.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
};