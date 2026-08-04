import Galaxy from "@/components/Galaxy";
import BorderGlow from "@/components/BorderGlow";

export const metadata = {
  title: "Privacy Policy | Stargift",
};

export default function PrivacyPage() {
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
        <h1 className="text-4xl font-heading font-bold text-white mb-8">Privacy Policy</h1>
        
        <div className="space-y-6 text-sm leading-relaxed">
          <p>Last updated: August 2026</p>
          
          <h2 className="text-xl font-bold text-white mt-8 mb-4">1. Information We Collect</h2>
          <p>
            When you name a star or create an account on Stargift, we collect personal information necessary to provide the service. This may include your name, email address, and the specific details you choose for your star dedication (e.g., the recipient's name and message).
          </p>

          <h2 className="text-xl font-bold text-white mt-8 mb-4">2. Payment Processing</h2>
          <p>
            All payment transactions are securely processed through our third-party payment provider, Stripe. We do not store or process your credit card information directly on our servers.
          </p>

          <h2 className="text-xl font-bold text-white mt-8 mb-4">3. Public Registry</h2>
          <p>
            Depending on your privacy settings during checkout, your star dedication may be visible in our public registry. You have the option to keep your dedication private, meaning it will only be accessible via the unique link provided to you.
          </p>

          <h2 className="text-xl font-bold text-white mt-8 mb-4">4. Third-Party Analytics</h2>
          <p>
            We use tools like Google Analytics to understand how visitors interact with our website. This helps us improve the user experience. These tools may use cookies to collect anonymous usage data.
          </p>
        </div>
          </div>
        </BorderGlow>
      </div>
    </div>
  );
}
