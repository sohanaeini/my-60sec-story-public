import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const examples = [
  {
    type: "Early Career",
    archetype: { emoji: "🛠️", label: "The Builder" },
    story: `"Hi, I'm Sarah Johnson, a Computer Science graduate from Stanford with a passion for machine learning. During my internship at DataCorp, I developed an algorithm that improved customer prediction accuracy by 35%, directly impacting $2M in revenue. I've mastered Python, TensorFlow, and data visualization tools through hands-on projects. I'm seeking a Software Engineer role where I can combine my technical skills with my drive to solve complex problems and create meaningful impact."`,
    linkedin: `Hi [Name], I'm Sarah, a CS grad passionate about ML. I'd love to connect and learn about opportunities in your network. Looking forward to connecting!`
  },
  {
    type: "Experienced Professional", 
    archetype: { emoji: "🌍", label: "The Visionary" },
    story: `"Hi, I'm Michael Chen, a Senior Product Manager with 8 years in fintech and healthcare technology. I led the development of a digital payment platform that processed over $1B in transactions and reduced customer onboarding time by 60%. My expertise spans strategic planning, team leadership, and turning complex user needs into intuitive products. I'm exploring VP of Product opportunities where I can scale impactful solutions and mentor the next generation of product leaders."`,
    linkedin: `Hi [Name], I'm Michael, a Product leader focused on fintech innovation. I'd love to connect and share insights about scaling digital products. Looking forward to it!`
  }
];

export const Examples = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold">Story Examples</h1>
            <p className="text-xl text-muted-foreground">
              See how others have transformed their introductions into compelling narratives
            </p>
          </div>

          <div className="space-y-8">
            {examples.map((example, index) => (
              <Card key={index} className="p-8 shadow-elevated">
                <div className="grid lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary">{example.type}</Badge>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{example.archetype.emoji}</span>
                        <span className="font-semibold">{example.archetype.label}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold mb-2">60-Second Story</h3>
                        <div className="bg-muted/30 rounded-lg p-4 text-sm italic">
                          {example.story}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">LinkedIn Invite Note</h3>
                      <div className="bg-muted/30 rounded-lg p-4 text-sm">
                        {example.linkedin}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {example.linkedin.length} characters
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <div className="space-y-4">
              <p className="text-muted-foreground">Ready to create your own compelling story?</p>
              <Button asChild variant="hero" size="lg">
                <Link to="/build">Create Your Story →</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};