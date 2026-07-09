'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import MarketingNavbar from '@/components/layout/MarketingNavbar';
import MarketingFooter from '@/components/layout/MarketingFooter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { siteConfig } from '@/lib/config';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

export default function ContactPage() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success('Message sent! We will get back to you soon.');
      setLoading(false);
    }, 1000);
  };

  return (
    <>
      <MarketingNavbar />
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold">Contact Us</h1>
        <p className="mt-3 text-lg text-muted-foreground">We&apos;d love to hear from you</p>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <Card className="border-white/10 bg-card/60">
            <CardContent className="space-y-6 p-6">
              <div className="flex items-center gap-3"><Mail className="h-5 w-5 text-violet-600" /><span>{siteConfig.email}</span></div>
              <div className="flex items-center gap-3"><Phone className="h-5 w-5 text-violet-600" /><span>{siteConfig.phone}</span></div>
              <div className="flex items-center gap-3"><MapPin className="h-5 w-5 text-violet-600" /><span>{siteConfig.address}</span></div>
              <div className="flex items-center gap-3"><Clock className="h-5 w-5 text-violet-600" /><span>{siteConfig.openingHours}</span></div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-card/60">
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><Label>Name</Label><Input required className="mt-1" /></div>
                <div><Label>Email</Label><Input type="email" required className="mt-1" /></div>
                <div><Label>Message</Label><Textarea required className="mt-1 min-h-[120px]" /></div>
                <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-violet-600 to-indigo-600">
                  {loading ? 'Sending...' : 'Send Message'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}
