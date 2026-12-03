import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { getGoogleMapsDirectionsUrl, getGoogleMapsEmbedUrl } from '@/config/business';
import { useStoreSettings } from '@/context/StoreSettingsContext';
import { apiClient } from '@/services/api';

export default function Support() {
  const { settings, openWhatsApp } = useStoreSettings();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitEnquiry = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      toast.error('Please fill in your name, phone number, and message.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiClient.post('/enquiries', {
        name,
        phone,
        email,
        message,
        channel: 'contact_form',
      });
      if (res.data.success) {
        toast.success('Enquiry received! Our team will reach out shortly.');
        setName('');
        setPhone('');
        setEmail('');
        setMessage('');
      }
    } catch {
      toast.error('Could not submit enquiry. Please message us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header className="rounded-3xl bg-navy-900 p-8 text-white shadow-lift md:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brass-400">
          {settings.shopName} • Customer Care &amp; Store Visit
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold md:text-4xl">
          Contact Us &amp; Visit Our Okhla Showroom
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
          Have a question about waist sizing, fabric stretch, wholesale orders, or wash care? Send us an enquiry below or connect instantly on WhatsApp.
        </p>
      </header>

      {/* Contact Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/80">
          <Phone className="h-5 w-5 text-brass-600" />
          <h2 className="mt-3 text-sm font-bold text-navy-900">WhatsApp &amp; Phone</h2>
          <p className="mt-1 text-sm font-semibold text-slate-700">{settings.whatsappDisplay}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/80">
          <Mail className="h-5 w-5 text-brass-600" />
          <h2 className="mt-3 text-sm font-bold text-navy-900">Store Email</h2>
          <p className="mt-1 text-sm text-slate-700">{settings.email}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/80">
          <Clock className="h-5 w-5 text-brass-600" />
          <h2 className="mt-3 text-sm font-bold text-navy-900">Store Hours</h2>
          <p className="mt-1 text-sm text-slate-700">{settings.hours}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/80">
          <MapPin className="h-5 w-5 text-brass-600" />
          <h2 className="mt-3 text-sm font-bold text-navy-900">Address</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">{settings.address}</p>
        </div>
      </section>

      {/* Enquiry Form + Google Maps */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Enquiry Form */}
        <section className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/80 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-navy-900">Send an Enquiry</h2>
          <p className="mt-1 text-xs text-slate-500">
            Enquiries are logged directly in our store dashboard for prompt follow-up.
          </p>

          <form onSubmit={handleSubmitEnquiry} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700" htmlFor="enq-name">
                Full Name *
              </label>
              <input
                id="enq-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700" htmlFor="enq-phone">
                  Phone / WhatsApp Number *
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700" htmlFor="enq-email">
                  Email (optional)
                </label>
                <input
                  id="enq-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700" htmlFor="enq-msg">
                Message / Fit &amp; Size Question *
              </label>
              <textarea
                id="enq-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us the jeans fit, colour, or waist size you are looking for..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button type="submit" disabled={submitting} className="btn-primary flex-1">
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Submit Enquiry'}
              </button>
              <button
                type="button"
                onClick={() =>
                  openWhatsApp({
                    message:
                      message.trim() ||
                      'Hello KGN GARMENTS, I would like to enquire about your jeans collection.',
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1FB858]"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </button>
            </div>
          </form>
        </section>

        {/* Google Map */}
        <section
          id="store-map"
          className="scroll-mt-32 flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-200/80"
        >
          <div className="p-6 pb-4">
            <h2 className="font-serif text-2xl font-bold text-navy-900">Find Us in Batla House</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{settings.mapsAddress}</p>
            <a
              href={getGoogleMapsDirectionsUrl(settings.mapsAddress)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-accent mt-4 text-xs"
            >
              <Navigation className="h-3.5 w-3.5" />
              Get Directions on Google Maps
            </a>
          </div>
          <div className="min-h-[300px] flex-1 bg-slate-100">
            <iframe
              title="KGN GARMENTS Batla House Okhla Map"
              src={getGoogleMapsEmbedUrl(settings.mapsAddress)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[300px] w-full border-0"
            />
          </div>
        </section>
      </div>

      {/* Store Policies */}
      <section id="shipping" className="scroll-mt-32 rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200/80">
        <h2 className="font-serif text-xl font-bold text-navy-900">Delivery &amp; Size Exchange Policy</h2>
        <div className="mt-3 space-y-2 text-sm text-slate-600">
          <p>
            Orders of ₹{settings.freeDeliveryThreshold} or more qualify for complimentary delivery. Orders below that include a standard ₹{settings.standardDeliveryCharge} delivery fee.
          </p>
          <p>
            Need a different waist size? Unwashed jeans with tags intact can be exchanged in-store at Muradi Road, Batla House, Okhla, New Delhi within 7 days of delivery.
          </p>
        </div>
        <div className="mt-5">
          <Link to="/products" className="btn-primary">
            Explore All Jeans
          </Link>
        </div>
      </section>
    </div>
  );
}
