import Galaxy from "@/components/Galaxy";
import BorderGlow from "@/components/BorderGlow";

export const metadata = {
  title: "Cookie Policy | Stargift",
  description: "Information about how we use cookies on our website.",
};

export default function CookiePolicyPage() {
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
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-8">Cookie Policy</h1>
        
        <div className="prose prose-invert prose-gold max-w-none space-y-6 text-gray-300">
          <p>
            <strong>Last Updated: {new Date().toLocaleDateString()}</strong>
          </p>

          <h2>1. What Are Cookies</h2>
          <p>
            Cookies are small text files that are placed on your computer or mobile device when you visit a website. They are widely used to make websites work more efficiently and provide information to the owners of the site.
          </p>

          <h2>2. How We Use Cookies</h2>
          <p>
            We use cookies for the following purposes:
          </p>
          <ul>
            <li><strong>Essential Cookies:</strong> Required for the operation of our website, such as managing your shopping cart and secure checkout process (Stripe).</li>
            <li><strong>Analytics Cookies:</strong> We use Google Analytics (GA4) to understand how visitors interact with our website, helping us improve the user experience. These cookies collect information anonymously.</li>
            <li><strong>Authentication Cookies:</strong> To remember your login state and keep your session secure (Supabase).</li>
          </ul>

          <h2>3. Managing Cookies</h2>
          <p>
            Most web browsers allow you to control cookies through their settings preferences. However, if you limit the ability of websites to set cookies, you may worsen your overall user experience, since it will no longer be personalized to you. It may also stop you from saving customized settings like login information.
          </p>

          <h2>4. Updates to This Policy</h2>
          <p>
            We may update this Cookie Policy from time to time. We encourage you to periodically review this page for the latest information on our cookie practices.
          </p>

          <h2>5. Contact Us</h2>
          <p>
            If you have any questions about our use of cookies, please contact us at <strong>dinggwee03@gmail.com</strong>.
          </p>
        </div>
          </div>
        </BorderGlow>
      </div>
    </div>
  );
}
