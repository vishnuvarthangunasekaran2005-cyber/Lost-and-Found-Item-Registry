import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileSearch,
  Lock,
  MessageSquare,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { dashboardService } from '../services/dashboardService';
import { itemService } from '../services/itemService';
import { CATEGORIES, CATEGORY_LABELS } from '../utils/constants';
import { ItemCard } from '../components/common/ItemCard';
import { ItemCardSkeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const FAQS = [
  {
    q: 'How does ReFind verify item ownership?',
    a: 'Every claim requires human review. Claimants answer the reporter’s verification question and can upload private proof (such as receipts or serial numbers) that is never publicly visible.',
  },
  {
    q: 'Are my contact details visible to the public?',
    a: 'No. Your email and phone number are never exposed on public listings. All communication happens securely inside ReFind’s authenticated real-time messaging inbox.',
  },
  {
    q: 'How does the Smart Matching Engine work?',
    a: 'Our weighted scoring engine evaluates item category, city and location proximity, incident date proximity, and keyword similarity to surface high-confidence matches automatically.',
  },
  {
    q: 'What happens when both parties confirm handover?',
    a: 'Once a claim is approved and both the finder and the owner confirm physical handover, the item transitions to RECOVERED with full audit timestamps.',
  },
];

export const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const navigate = useNavigate();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['public-stats'],
    queryFn: dashboardService.getPublicStats,
  });

  const { data: recentItems, isLoading: itemsLoading } = useQuery({
    queryKey: ['recent-public-items'],
    queryFn: itemService.getRecentPublic,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/browse${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-white dark:bg-[#0F141F] border-b border-slate-200/80 dark:border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3FF] dark:bg-[#38BDF8]/15 text-[#315EF5] dark:text-[#38BDF8] text-xs font-medium mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Lost and Found Item Registry
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#172033] dark:text-slate-50 leading-[1.12]">
              Lost something? Let&apos;s help you find it.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Report lost or found items in seconds, get matched automatically by location, date, and
              description, and verify ownership securely before handover.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="mt-8 max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-2.5 p-2 bg-[#FAF9F6] dark:bg-[#111622] border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-card">
                <div className="flex-1 flex items-center gap-2.5 px-3">
                  <Search className="h-4 w-4 text-slate-400 dark:text-[#38BDF8] shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by item name, brand, or location..."
                    className="w-full h-10 bg-transparent text-sm text-[#172033] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                  />
                </div>
                <Button type="submit" size="md" className="sm:px-6">
                  Search Registry
                </Button>
              </div>
            </form>

            {/* Primary Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to="/report?type=LOST">
                <Button variant="secondary" size="lg">
                  <PlusCircle className="h-4 w-4" />
                  Report Lost Item
                </Button>
              </Link>
              <Link to="/report?type=FOUND">
                <Button variant="outline" size="lg">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Report Found Item
                </Button>
              </Link>
            </div>
          </div>

          {/* Live Platform Stats */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Reports', value: stats?.totalReports ?? 0 },
              { label: 'Active Lost', value: stats?.activeLostReports ?? 0 },
              { label: 'Active Found', value: stats?.activeFoundReports ?? 0 },
              { label: 'Items Recovered', value: stats?.recoveredItems ?? 0 },
            ].map((stat) => (
              <Card key={stat.label} className="p-5 text-center bg-[#FAF9F6]/60">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-[#172033] mt-1.5 tabular-nums">
                  {statsLoading ? '—' : stat.value.toLocaleString()}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#172033]">Browse by Category</h2>
            <p className="text-sm text-slate-500 mt-0.5">Filter reports by item type and category</p>
          </div>
          <Link to="/browse" className="text-sm font-medium text-[#315EF5] hover:underline inline-flex items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/browse?category=${cat}`}
              className="p-4 bg-white border border-slate-200/80 rounded-xl shadow-card hover:border-[#315EF5]/50 hover:bg-[#EEF3FF]/30 transition-all text-sm font-medium text-[#172033] flex items-center justify-between"
            >
              <span>{CATEGORY_LABELS[cat]}</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>
          ))}
        </div>
      </section>

      {/* Recently Reported Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#172033]">Recently Reported Items</h2>
            <p className="text-sm text-slate-500 mt-0.5">Live listings persisted in our registry</p>
          </div>
          <Link to="/browse" className="text-sm font-medium text-[#315EF5] hover:underline inline-flex items-center gap-1">
            Explore registry <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {itemsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <ItemCardSkeleton key={i} />
            ))}
          </div>
        ) : recentItems && recentItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <Card className="p-10 text-center text-sm text-slate-500">
            No items reported yet. Be the first to submit a report.
          </Card>
        )}
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-slate-200/80 my-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-2xl font-bold text-[#172033]">How ReFind Works</h2>
            <p className="text-sm text-slate-500 mt-2">
              A structured, verifiable workflow from initial report to safe physical recovery.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                icon: FileSearch,
                step: '01',
                title: 'Submit a Report',
                desc: 'Post lost or found item details with photos and private identifying notes.',
              },
              {
                icon: Sparkles,
                step: '02',
                title: 'Smart Matching',
                desc: 'Our weighted algorithm scores category, location, date, and description overlap.',
              },
              {
                icon: ShieldCheck,
                step: '03',
                title: 'Verify Ownership',
                desc: 'Claimants answer verification questions and share private evidence for human review.',
              },
              {
                icon: MessageSquare,
                step: '04',
                title: 'Coordinate & Recover',
                desc: 'Chat in real time, meet safely, and confirm handover from both sides.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} className="p-6 bg-[#FAF9F6]/50">
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-10 w-10 rounded-xl bg-[#EEF3FF] text-[#315EF5] flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">{item.step}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#172033]">{item.title}</h3>
                  <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{item.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Safety & FAQ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <Card className="p-8 bg-[#172033] text-white border-0">
          <div className="h-10 w-10 rounded-xl bg-[#315EF5] flex items-center justify-center mb-5">
            <Lock className="h-5 w-5" />
          </div>
          <h3 className="text-xl font-bold">Built for Trust &amp; Privacy</h3>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            ReFind protects sensitive identifying details and private claim evidence so only authorized
            parties can verify ownership.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#315EF5] shrink-0" />
              No public exposure of emails, phone numbers, or serial numbers
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#315EF5] shrink-0" />
              Human-in-the-loop claim approval with full audit logging
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#315EF5] shrink-0" />
              Dual-party physical handover confirmation required for recovery
            </li>
          </ul>
        </Card>

        <div className="space-y-3">
          <h3 className="text-xl font-bold text-[#172033] mb-4">Frequently Asked Questions</h3>
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Card key={faq.q} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                >
                  <span className="text-sm font-semibold text-[#172033]">{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>
    </PublicLayout>
  );
};
