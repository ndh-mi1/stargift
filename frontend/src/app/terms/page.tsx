import Galaxy from "@/components/Galaxy";
import BorderGlow from "@/components/BorderGlow";

export const metadata = {
  title: "Terms of Service | Stargift",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-space-950 relative flex flex-col overflow-hidden text-gray-300 pt-32 pb-24">
      <div className="absolute inset-0 z-0">
        <Galaxy mouseInteraction={false} density={0.5} />
      </div>
      <div className="absolute inset-0 bg-space-950/70 backdrop-blur-sm z-0"></div>
      
      <div className="relative z-10 max-w-4xl mx-auto px-6 w-full">
        <BorderGlow
          className="glass-panel w-full"
          glowColor="40 80 80"
          backgroundColor="rgba(5, 11, 24, 0.6)"
          borderRadius={24}
        >
          <div className="p-8 md:p-12 relative overflow-hidden">
        <h1 className="text-4xl font-heading font-bold text-white mb-8">Terms of Service</h1>
        
        <div className="space-y-6 text-sm leading-relaxed">
          <p>Last updated: August 2026</p>
          
          <h2 className="text-xl font-bold text-white mt-8 mb-4">1. Nature of the Service</h2>
          <p>
            Stargift provides a novelty gift service. By using our service to "name a star," you acknowledge that you are purchasing a symbolic gift. The names assigned to stars in our registry are recorded exclusively in our private, independent database.
          </p>
          <p className="text-gold-400 font-medium">
            IMPORTANT DISCLAIMER: Our registry is not affiliated with, endorsed by, or recognized by the International Astronomical Union (IAU), NASA, or any professional astronomical organization. The star name you select will not be used in scientific journals, star charts, or by astronomers. The coordinates provided are real, but the name is purely symbolic and intended for personal dedication.
          </p>

          <h2 className="text-xl font-bold text-white mt-8 mb-4">2. Intellectual Property</h2>
          <p>
            The certificates, digital assets, and interactive maps provided are the intellectual property of Stargift. They may be shared for personal, non-commercial use, but may not be resold or reproduced for commercial purposes.
          </p>

          <h2 className="text-xl font-bold text-white mt-8 mb-4">3. User Conduct</h2>
          <p>
            When dedicating a star, you agree not to use profanity, hate speech, or inappropriate language. We reserve the right to reject or modify names that violate our community standards without prior notice.
          </p>

          <h2 className="text-xl font-bold text-white mt-8 mb-4">4. Modifications to Service</h2>
          <p>
            We reserve the right to modify or discontinue the service with or without notice. However, we strive to maintain your digital certificate and registry entry indefinitely in our database.
          </p>
        </div>
          </div>
        </BorderGlow>
      </div>
    </div>
  );
}
