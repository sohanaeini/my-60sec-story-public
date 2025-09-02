import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";

export const Privacy = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          <Card className="p-8 space-y-8">
            <h1 className="text-4xl font-bold">Privacy Policy</h1>
            
            <div className="space-y-6 text-muted-foreground">
              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Information We Collect</h2>
                <p>
                  When you use 60-Second Story Coach, we collect the story information you provide 
                  to generate your personalized narrative. This includes your background, experience, 
                  and career goals as entered in our forms.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">How We Use Your Information</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>To generate your personalized 60-second story and archetype</li>
                  <li>To create your LinkedIn invite note</li>
                  <li>To improve our AI models and service quality</li>
                  <li>To provide customer support when needed</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Data Storage and Security</h2>
                <p>
                  Your story data is processed securely and stored temporarily to generate your results. 
                  We implement industry-standard security measures to protect your information.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Third-Party Services</h2>
                <p>
                  We use OpenAI's API to process and generate your story content. By using our service, 
                  you acknowledge that your input may be processed by these third-party services in 
                  accordance with their privacy policies.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-foreground mb-3">Contact Us</h2>
                <p>
                  If you have any questions about this Privacy Policy, please contact us at 
                  privacy@60secondstorycoach.com
                </p>
              </section>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};