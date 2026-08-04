export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-space-950 pt-32 pb-24 text-gray-300">
      <div className="max-w-3xl mx-auto px-6">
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
    </div>
  );
}
