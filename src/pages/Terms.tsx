import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";

export const Terms = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          <Card className="p-8 space-y-8">
            <h1 className="text-4xl font-bold">Terms of Service</h1>
            
            <div className="space-y-6 text-muted-foreground">
              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Acceptance of Terms</h2>
                <p>
                  By accessing and using 60-Second Story Coach, you accept and agree to be bound by 
                  the terms and provision of this agreement.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Service Description</h2>
                <p>
                  60-Second Story Coach is an AI-powered service that helps users create polished 
                  professional narratives, story archetypes, and LinkedIn invite notes based on 
                  provided personal and professional information.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">User Responsibilities</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Provide accurate and truthful information</li>
                  <li>Use generated content responsibly and ethically</li>
                  <li>Respect intellectual property rights</li>
                  <li>Not use the service for any unlawful purposes</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Content Ownership</h2>
                <p>
                  You retain ownership of the personal information you provide. The generated 
                  stories and content are provided for your use. We reserve the right to use 
                  anonymized data to improve our services.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Limitations of Liability</h2>
                <p>
                  60-Second Story Coach is provided "as is" without warranties. We are not liable 
                  for any outcomes resulting from the use of generated content in professional settings.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Contact Information</h2>
                <p>
                  For questions about these Terms of Service, please contact us at 
                  terms@60secondstorycoach.com
                </p>
              </section>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};