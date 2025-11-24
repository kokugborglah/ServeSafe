export interface LegalDocument {
  id: string;
  title: string;
  content: string; // Storing as HTML/Markdown-like string for simple rendering
}

export const LEGAL_DOCS: Record<string, LegalDocument> = {
  faq: {
    id: 'faq',
    title: 'Frequently Asked Questions',
    content: `
      <div class="space-y-8">
        <section>
          <h3 class="text-xl font-bold text-slate-900 mb-3">General Platform</h3>
          <div class="space-y-4">
            <div>
              <h4 class="font-bold text-blue-700">What is ServeSafe Marketplace?</h4>
              <p class="text-slate-600">ServeSafe is a digital marketplace connecting service seekers ("Clients") with independent professionals ("Providers"). We use AI to help you find fair prices and an Escrow system to ensure money is only paid when work is completed to your satisfaction.</p>
            </div>
            <div>
              <h4 class="font-bold text-blue-700">Is ServeSafe available in my area?</h4>
              <p class="text-slate-600">We operate primarily in Ghana. You can use our AI-powered map search to find providers specifically in your neighborhood. Use the <strong>"Verified Only"</strong> filter on the search page to find providers who have passed our ID verification checks.</p>
            </div>
            <div>
              <h4 class="font-bold text-blue-700">How do I stay updated?</h4>
              <p class="text-slate-600">We have an integrated <strong>Notification System</strong> (Bell icon). You will receive real-time alerts for quote updates, work completion, and payment confirmations.</p>
            </div>
          </div>
        </section>

        <section>
          <h3 class="text-xl font-bold text-slate-900 mb-3">Payments & Wallet</h3>
          <div class="space-y-4">
            <div>
              <h4 class="font-bold text-blue-700">How do I pay for services?</h4>
              <p class="text-slate-600">You must load funds into your ServeSafe Wallet. We use <strong>Paystack</strong> to securely process payments via Mobile Money (MTN, Vodafone, AirtelTigo) and Credit/Debit Cards.</p>
            </div>
            <div>
              <h4 class="font-bold text-blue-700">What currency do you use?</h4>
              <p class="text-slate-600">All transactions are processed in <strong>Ghanaian Cedis (GHS)</strong>.</p>
            </div>
            <div>
              <h4 class="font-bold text-blue-700">What is the Fee Structure?</h4>
              <p class="text-slate-600">We use an <strong>All-Inclusive Pricing</strong> model. The price you see on a quote is exactly what you pay. There are no hidden fees added at checkout. This price includes the provider's rate and the platform service fees.</p>
            </div>
            <div>
              <h4 class="font-bold text-blue-700">Is my money safe?</h4>
              <p class="text-slate-600">Yes. When you accept a quote, funds are moved to a secure <strong>Escrow</strong> account. The provider is <em>not</em> paid until you click "Approve & Release Funds" after the work is done.</p>
            </div>
            <div>
              <h4 class="font-bold text-blue-700">Where can I get a receipt?</h4>
              <p class="text-slate-600">A digital <strong>Payment Receipt</strong> is generated automatically upon releasing funds from Escrow. This receipt details the service date, provider, and total amount paid (GHS).</p>
            </div>
          </div>
        </section>

        <section>
          <h3 class="text-xl font-bold text-slate-900 mb-3">For Service Providers</h3>
          <div class="space-y-4">
            <div>
              <h4 class="font-bold text-blue-700">How do I improve my profile?</h4>
              <p class="text-slate-600">You can use our <strong>AI Profile Generator</strong> during onboarding to automatically create a professional bio and list of skills based on your role. Verified providers (Blue Shield) also appear higher in search results.</p>
            </div>
             <div>
              <h4 class="font-bold text-blue-700">How do ratings work?</h4>
              <p class="text-slate-600">Clients rate you (1-5 stars) after every completed job. Your profile displays your average rating and total job count. Consistently high ratings (4.5+) improve your visibility.</p>
            </div>
            <div>
              <h4 class="font-bold text-blue-700">How do I get paid?</h4>
              <p class="text-slate-600">Once a client releases funds, your earnings (Base Rate minus Platform Fee) are instantly credited to your Provider Wallet. You can withdraw to Mobile Money or Bank Account.</p>
            </div>
          </div>
        </section>
      </div>
    `
  },
  terms: {
    id: 'terms',
    title: 'Terms and Conditions',
    content: `
      <div class="space-y-6">
        <p class="text-sm text-slate-500">Last Updated: November 24, 2025</p>
        
        <section>
          <h3 class="text-lg font-bold text-slate-900">1. Acceptance of Terms</h3>
          <p class="text-slate-700">By accessing or using ServeSafe Marketplace ("Platform," "we," "us," or "our"), you agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, you may not use the Platform.</p>
        </section>

        <section>
          <h3 class="text-lg font-bold text-slate-900">2. Definitions</h3>
          <ul class="list-disc pl-5 text-slate-700 space-y-1">
            <li><strong>"Client":</strong> A registered user seeking to purchase services.</li>
            <li><strong>"Provider":</strong> An independent contractor offering services.</li>
            <li><strong>"Escrow":</strong> The secure holding mechanism for funds between payment and service completion.</li>
            <li><strong>"All-Inclusive Price":</strong> The final amount charged to Clients (GHS), including all platform fees.</li>
          </ul>
        </section>

        <section>
          <h3 class="text-lg font-bold text-slate-900">3. Financial Terms</h3>
          <p class="text-slate-700 font-semibold">Dual-Sided Commission Model:</p>
          <p class="text-slate-700">ServeSafe operates on a 10/10 fee split presented as a single inclusive price:</p>
          <ol class="list-decimal pl-5 text-slate-700 space-y-1">
            <li>Client Fee: 10% added to Provider's base rate</li>
            <li>Provider Fee: 10% deducted from Provider's base rate</li>
            <li>Platform Revenue: 20% total</li>
          </ol>
          <p class="text-slate-700 mt-2"><strong>Wallet System:</strong> Clients must load funds via Paystack (Mobile Money/Card). Funds are held in Escrow until service completion.</p>
        </section>

        <section>
          <h3 class="text-lg font-bold text-slate-900">4. Dispute Resolution</h3>
          <p class="text-slate-700">If a Client refuses to release funds, the Platform Administrator will review evidence (chat logs, photos). The Administrator's decision is final and binding.</p>
        </section>

        <section>
          <h3 class="text-lg font-bold text-slate-900">5. Limitation of Liability</h3>
          <p class="text-slate-700 uppercase text-sm">The platform is provided "AS IS". We do not guarantee service quality or provider reliability. Our liability is limited to the fees paid in the last 12 months or GHS 500.00.</p>
        </section>
      </div>
    `
  },
  privacy: {
    id: 'privacy',
    title: 'Privacy Policy',
    content: `
      <div class="space-y-6">
        <p class="text-sm text-slate-500">Last Updated: November 24, 2025</p>

        <section>
          <h3 class="text-lg font-bold text-slate-900">1. Information We Collect</h3>
          <ul class="list-disc pl-5 text-slate-700 space-y-1">
             <li><strong>Registration:</strong> Name, email, phone, password.</li>
             <li><strong>Provider Data:</strong> Credentials, ID verification, portfolio images.</li>
             <li><strong>Transaction:</strong> Payment history, chat messages, location data.</li>
          </ul>
        </section>

        <section>
          <h3 class="text-lg font-bold text-slate-900">2. How We Use Information</h3>
          <p class="text-slate-700">We use data to process Escrow payments, verify identities, improve AI recommendations (anonymized), and comply with legal obligations.</p>
        </section>

        <section>
          <h3 class="text-lg font-bold text-slate-900">3. Data Sharing</h3>
          <p class="text-slate-700">We share necessary data with:</p>
          <ul class="list-disc pl-5 text-slate-700">
            <li><strong>Paystack:</strong> To process payments.</li>
            <li><strong>Google:</strong> Anonymized queries for Maps & AI analysis.</li>
            <li><strong>Legal Authorities:</strong> If required by law.</li>
          </ul>
        </section>
      </div>
    `
  },
  aup: {
    id: 'aup',
    title: 'Acceptable Use Policy',
    content: `
       <div class="space-y-6">
        <p class="text-sm text-slate-500">Last Updated: November 24, 2025</p>
        
        <section>
          <h3 class="text-lg font-bold text-slate-900">Prohibited Conduct</h3>
          <p class="text-slate-700">You may NOT use ServeSafe to:</p>
          <ul class="list-disc pl-5 text-slate-700 space-y-1">
            <li>Solicit off-platform transactions to avoid fees.</li>
            <li>Offer illegal services (drugs, weapons, unlicensed medical work).</li>
            <li>Harass, threaten, or discriminate against users.</li>
            <li>Create fake accounts or manipulate reviews.</li>
          </ul>
        </section>

        <section>
          <h3 class="text-lg font-bold text-slate-900">Enforcement</h3>
          <p class="text-slate-700">Violations result in content removal, account suspension, or permanent banning. Serious violations involving safety will be reported to law enforcement.</p>
        </section>
       </div>
    `
  },
  cookies: {
    id: 'cookies',
    title: 'Cookie Policy',
    content: `
      <div class="space-y-6">
        <p class="text-sm text-slate-500">Last Updated: November 24, 2025</p>
        
        <section>
          <h3 class="text-lg font-bold text-slate-900">Types of Cookies We Use</h3>
          <ul class="list-disc pl-5 text-slate-700 space-y-2">
            <li><strong>Strictly Necessary:</strong> Authentication tokens to keep you logged in.</li>
            <li><strong>Functional:</strong> Storing language and currency preferences (e.g., GHS).</li>
            <li><strong>Analytics:</strong> Google Analytics to understand platform usage.</li>
          </ul>
        </section>
        
        <p class="text-slate-700">You can control cookies via your browser settings, but disabling necessary cookies may break platform functionality.</p>
      </div>
    `
  },
  client_agreement: {
    id: 'client_agreement',
    title: 'User Agreement (Clients)',
    content: `
      <div class="space-y-6">
        <p class="text-sm text-slate-500">Last Updated: November 24, 2025</p>
        <section>
           <h3 class="text-lg font-bold text-slate-900">Responsibilities</h3>
           <p class="text-slate-700">As a Client, you agree to maintain sufficient Wallet balance, treat Providers with respect, and approve completed work in a timely manner.</p>
        </section>
        <section>
           <h3 class="text-lg font-bold text-slate-900">Pricing & Payments</h3>
           <p class="text-slate-700">The price displayed is <strong>All-Inclusive (GHS)</strong>. It includes the Provider's rate and all platform fees. You are not charged twice.</p>
        </section>
         <section>
           <h3 class="text-lg font-bold text-slate-900">Escrow Release</h3>
           <p class="text-slate-700">You must release funds when work is completed. If you do not dispute a completed job within 7 days, funds are automatically released. A payment receipt is issued upon release.</p>
        </section>
        <section>
           <h3 class="text-lg font-bold text-slate-900">Reviews</h3>
           <p class="text-slate-700">You agree to provide honest reviews and star ratings (1-5) based on your actual experience.</p>
        </section>
      </div>
    `
  },
  provider_agreement: {
    id: 'provider_agreement',
    title: 'User Agreement (Service Providers)',
    content: `
      <div class="space-y-6">
        <p class="text-sm text-slate-500">Last Updated: November 24, 2025</p>
        <section>
           <h3 class="text-lg font-bold text-slate-900">Independent Contractor</h3>
           <p class="text-slate-700">You are an independent contractor, not an employee of ServeSafe. You are responsible for your own taxes and insurance.</p>
        </section>
        <section>
           <h3 class="text-lg font-bold text-slate-900">Fee Acknowledgement</h3>
           <p class="text-slate-700">You acknowledge that a <strong>10% Provider Fee</strong> will be deducted from your base rate. The Client pays a higher All-Inclusive price.</p>
        </section>
         <section>
           <h3 class="text-lg font-bold text-slate-900">Ratings & Performance</h3>
           <p class="text-slate-700">Your profile rating is calculated as an average of all client reviews. Consistent poor ratings (below 3.0) may result in account suspension.</p>
        </section>
         <section>
           <h3 class="text-lg font-bold text-slate-900">AI Tools</h3>
           <p class="text-slate-700">The platform provides AI-powered tools to assist with profile creation (Bio/Skills) and messaging. You are responsible for verifying the accuracy of any AI-generated content on your profile.</p>
        </section>
      </div>
    `
  }
};