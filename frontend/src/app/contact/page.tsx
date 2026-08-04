export default function ContactPage() {
  return (
    <div className="min-h-screen bg-space-950 pt-32 pb-24 text-gray-300">
      <div className="max-w-3xl mx-auto px-6">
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
    </div>
  );
}
