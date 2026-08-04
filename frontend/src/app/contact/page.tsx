import Galaxy from "@/components/Galaxy";
import BorderGlow from "@/components/BorderGlow";

export default function ContactPage() {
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
        <h1 className="text-4xl font-heading font-bold text-white mb-8">Contact Us</h1>
        
        <div className="space-y-6 text-sm leading-relaxed">
          <p>
            Have a question about dedicating a star or need help with your certificate? Our interstellar support team is here to assist you.
          </p>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Email Us</h2>
            <p className="text-gray-400 mb-6">
              Our support team typically responds within 24-48 hours.
            </p>
            <a href="mailto:dinggwee03@gmail.com" className="text-gold-400 font-bold hover:text-gold-300 text-lg">
              dinggwee03@gmail.com
            </a>
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-500 italic">
              "To the stars who listen— and the dreams that are answered."
            </p>
          </div>
        </div>
          </div>
        </BorderGlow>
      </div>
    </div>
  );
}
