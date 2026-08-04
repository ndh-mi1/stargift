export default function RefundPage() {
  return (
    <div className="min-h-screen bg-space-950 pt-32 pb-24 text-gray-300">
      <div className="max-w-3xl mx-auto px-6">
        <h1 className="text-4xl font-heading font-bold text-white mb-8">Refund Policy</h1>
        
        <div className="space-y-6 text-sm leading-relaxed">
          <p>Last updated: August 2026</p>
          
          <h2 className="text-xl font-bold text-white mt-8 mb-4">Current Testing Phase</h2>
          <p>
            Please note that Stargift is currently operating in a <strong>testing and development phase</strong>. All transactions are simulated using the Stripe Test Environment. No actual money is charged, and therefore, no real refunds are issued at this time.
          </p>

          <h2 className="text-xl font-bold text-white mt-8 mb-4">Future Policy Overview</h2>
          <p>
            Once the service is officially launched with live transactions, our refund policy will be updated with specific terms regarding:
          </p>
          <ul className="list-disc pl-6 space-y-2 mt-4 text-gray-400">
            <li>The timeframe within which you can request a refund.</li>
            <li>Conditions regarding the "unboxing" or viewing of the digital certificate.</li>
            <li>How non-refundable payment gateway fees (such as Stripe's processing fees) will be handled.</li>
          </ul>

          <p className="mt-8">
            Since the star names are symbolic and generated instantly as digital assets, our live policy will likely have strict conditions to prevent abuse of the service while ensuring fair treatment for genuine mistakes.
          </p>
        </div>
      </div>
    </div>
  );
}
