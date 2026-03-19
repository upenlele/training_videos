import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, GraduationCap, Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import VideoCard from '../components/videos/VideoCard';
import { motion } from 'framer-motion';

const CATEGORIES = ['all', 'programming', 'business_analytics'];

const CATEGORY_LABELS = {
  all: 'All Categories',
  programming: 'Programming',
  business_analytics: 'Business Analytics',
};

export default function Browse() {
  const { user } = useOutletContext();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const { data: videos = [], isLoading: loadingVideos } = useQuery({
    queryKey: ['videos'],
    queryFn: () => base44.entities.Video.filter({ is_published: true }),
  });

  const { data: purchases = [] } = useQuery({
    queryKey: ['purchases', user?.email],
    queryFn: () => base44.entities.Purchase.filter({ buyer_email: user?.email, payment_status: 'completed' }),
    enabled: !!user?.email,
  });

  const purchasedIds = new Set(purchases.map(p => p.video_id));

  const filtered = videos.filter(v => {
    const matchSearch = !search || v.title?.toLowerCase().includes(search.toLowerCase()) || v.description?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'all' || v.category === category;
    return matchSearch && matchCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-4">
          <Sparkles className="h-4 w-4" /> Premium Training Videos
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
          Learn Business Analytics and Machine Learning from <span className="text-primary">basic to advanced</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Access premium training videos. Pay once, learn forever.
        </p>
      </motion.div>

      {/* Search & Filters */}
      <div className="mb-8 space-y-4">
        <div className="relative max-w-xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search videos..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-11 h-12 rounded-full border-border/60 bg-card"
          />
        </div>
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {CATEGORIES.map(c => (
            <Button
              key={c}
              variant={category === c ? 'default' : 'outline'}
              size="sm"
              className="rounded-full capitalize text-xs h-8"
              onClick={() => setCategory(c)}
            >
              {CATEGORY_LABELS[c]}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loadingVideos ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-video rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <GraduationCap className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground">No videos found</h3>
          <p className="text-sm text-muted-foreground/70 mt-1">Try a different search or category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((video, i) => (
            <VideoCard key={video.id} video={video} isPurchased={purchasedIds.has(video.id)} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
