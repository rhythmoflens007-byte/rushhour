import React, { useState, useEffect, useRef } from 'react';
import {
  BrowserRouter as Router, Routes, Route,
  useNavigate, Navigate, useLocation
} from 'react-router-dom';
import {
  motion, AnimatePresence, useScroll,
  useTransform, useSpring, useMotionValue
} from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import {
  ArrowRight, Target, Zap, Loader2, LogOut,
  ChevronRight, Globe, DollarSign, Users, Flame,
  CheckCircle, Video, Wallet, Search, Filter,
  Trophy, Star, BarChart3, Clock, Bell,
  TrendingUp, Activity, Hash, Instagram,
  Youtube, Twitter, Plus, Eye, ArrowUpRight,
  X, Upload, FileText, Sparkles
} from 'lucide-react';
import { supabase } from './supabase';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';

// ─── UTILS ─────────────────────────────────────────────────────────────────────
const cn = (...inputs) => twMerge(clsx(inputs));

// ─── ANIMATION PRESETS ─────────────────────────────────────────────────────────
const SPRING = { type: 'spring', stiffness: 380, damping: 30 };
const FADE_UP = {
  hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { ...SPRING } }
};
const STAGGER = { show: { transition: { staggerChildren: 0.1 } } };

// ─── DUMMY DATA ────────────────────────────────────────────────────────────────
const LIVE_BRIEFS = [
  { id: 1, brand: 'NOVA Sports', logo: '⚡', category: 'FITNESS', budget: '₹92,000', slots: 3, filled: 1, deadline: '4h 22m', reach: '500K+', platforms: ['IG', 'TT'], hot: true, color: '#FF2D20', brief: 'Create a 30–60s reel showing our pre-workout in a gym setting. Raw, authentic energy. No scripts.', deliverable: 'Instagram Reel + TikTok', payment: 'On verified 500K reach' },
  { id: 2, brand: 'Lumen Finance', logo: '💎', category: 'FINTECH', budget: '₹68,000', slots: 5, filled: 3, deadline: '11h 05m', reach: '200K+', platforms: ['YT', 'TW'], hot: false, color: '#FFB800', brief: 'Explainer on DeFi yields for Gen-Z. Edgy, fast-cut, max 45 seconds.', deliverable: 'YouTube Short + Tweet thread', payment: 'On verified 200K reach' },
  { id: 3, brand: 'Crest Hotels', logo: '🏛️', category: 'LUXURY', budget: '₹1,80,000', slots: 2, filled: 0, deadline: '1d 3h', reach: '1M+', platforms: ['IG', 'YT'], hot: true, color: '#7C3AED', brief: 'Cinematic property tour for our Dubai flagship. Drone + interior shots. 90s max.', deliverable: 'Instagram Reel + YouTube', payment: 'On verified 1M reach' },
  { id: 4, brand: 'Pulse Audio', logo: '🎧', category: 'TECH', budget: '₹48,000', slots: 8, filled: 5, deadline: '6h 44m', reach: '100K+', platforms: ['TT', 'IG'], hot: false, color: '#00FFB2', brief: 'Unboxing + first impressions of our new ANC headphones. Genuine reactions only.', deliverable: 'TikTok + Instagram Reel', payment: 'On verified 100K reach' },
  { id: 5, brand: 'Drift Apparel', logo: '👕', category: 'FASHION', budget: '₹75,000', slots: 4, filled: 2, deadline: '20h 10m', reach: '300K+', platforms: ['IG', 'TT'], hot: true, color: '#FF6B35', brief: 'Street-style lookbook. 3 outfits, your city, no filters. Raw editorial.', deliverable: 'Instagram carousel + Reel', payment: 'On verified 300K reach' },
  { id: 6, brand: 'NeuroStack AI', logo: '🧠', category: 'SAAS', budget: '₹1,20,000', slots: 3, filled: 1, deadline: '2d 8h', reach: '250K+', platforms: ['YT', 'LI'], hot: false, color: '#3B82F6', brief: 'Demo our productivity suite for solopreneurs. Show real workflow. 2 mins max.', deliverable: 'YouTube video + LinkedIn', payment: 'On verified 250K reach' },
];

const LEADERBOARD = [
  { rank: 1, name: 'Marcus V.', handle: '@marcusvision', avatar: 'M', earnings: '₹24,50,000', reach: '12.4M', deals: 47, verified: true, trend: '+12%', badge: '🔥', up: true },
  { rank: 2, name: 'Zara K.', handle: '@zarakontent', avatar: 'Z', earnings: '₹16,80,000', reach: '8.1M', deals: 38, verified: true, trend: '+8%', badge: '⚡', up: true },
  { rank: 3, name: 'Dev R.', handle: '@devreels', avatar: 'D', earnings: '₹14,20,000', reach: '6.7M', deals: 31, verified: true, trend: '+22%', badge: '🚀', up: true },
  { rank: 4, name: 'Aiko T.', handle: '@aikoframes', avatar: 'A', earnings: '₹11,40,000', reach: '5.2M', deals: 28, verified: false, trend: '+5%', badge: '💎', up: true },
  { rank: 5, name: 'Leo M.', handle: '@leomontage', avatar: 'L', earnings: '₹9,80,000', reach: '4.8M', deals: 24, verified: true, trend: '-2%', badge: '🎯', up: false },
  { rank: 6, name: 'Priya S.', handle: '@priyastudio', avatar: 'P', earnings: '₹8,20,000', reach: '3.9M', deals: 21, verified: true, trend: '+18%', badge: '🌟', up: true },
  { rank: 7, name: 'Kai W.', handle: '@kaiwaves', avatar: 'K', earnings: '₹7,40,000', reach: '3.1M', deals: 19, verified: false, trend: '+31%', badge: '⚡', up: true },
];

const TESTIMONIALS = [
  { name: 'Sarah Chen', role: 'Head of Growth @ NOVA Sports', text: 'We filled 3 slots in under 6 minutes. Quality of submissions was insane — better than agencies charging 10x more.', avatar: 'S', rating: 5 },
  { name: 'Marcus V.', role: 'Top Creator · ₹24L earned', text: 'Used to spend weeks chasing brand deals. Now I open RushHour in the morning and have work by noon. Changed my business model.', avatar: 'M', rating: 5 },
  { name: 'James Park', role: 'CMO @ Drift Apparel', text: 'Brief goes live, slots fill, content delivered — all in 24 hours. Our competitors have no idea what hit them.', avatar: 'J', rating: 5 },
];

const BRAND_STATS = [
  { label: 'Active Briefs', value: '3', icon: Flame, color: '#FF2D20', delta: '+1 today' },
  { label: 'Total Spent', value: '₹3.2L', icon: DollarSign, color: '#FFB800', delta: 'This month' },
  { label: 'Slots Filled', value: '11/14', icon: CheckCircle, color: '#00FFB2', delta: '78% fill rate' },
  { label: 'Total Reach', value: '4.8M', icon: Eye, color: '#7C3AED', delta: 'Verified' },
];

const EDITOR_STATS = [
  { label: 'Slots Claimed', value: '7', icon: Zap, color: '#FFB800', delta: 'All-time' },
  { label: 'Total Earned', value: '₹1.8L', icon: Wallet, color: '#00FFB2', delta: 'Lifetime' },
  { label: 'Avg Reach/Deal', value: '420K', icon: Eye, color: '#FF2D20', delta: 'Verified avg' },
  { label: 'Completion Rate', value: '96%', icon: CheckCircle, color: '#3B82F6', delta: 'On-time' },
];

const EDITOR_SUBMISSIONS = [
  { brand: 'NOVA Sports', logo: '⚡', status: 'PAID', earned: '₹92,000', reach: '614K', date: '2 days ago', color: '#00FFB2' },
  { brand: 'Drift Apparel', logo: '👕', status: 'PENDING', earned: '₹75,000', reach: '—', date: 'Submitted 6h ago', color: '#FFB800' },
  { brand: 'Lumen Finance', logo: '💎', status: 'IN REVIEW', earned: '₹68,000', reach: '230K', date: 'Yesterday', color: '#3B82F6' },
];

const PLATFORM_ICONS = { IG: Instagram, TT: Zap, YT: Youtube, TW: Twitter, LI: BarChart3, LK: Hash };

// ─── BACKGROUND ────────────────────────────────────────────────────────────────
const GlobalBackground = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 800], [0, -120]);
  const y2 = useTransform(scrollY, [0, 800], [0, 80]);
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#020203]">
      <motion.div style={{ y: y1 }} className="absolute top-[-20%] left-[-10%] w-[75%] h-[75%] rounded-full bg-[#FF2D20]/8 blur-[160px]" />
      <motion.div style={{ y: y2 }} className="absolute bottom-[-15%] right-[-10%] w-[65%] h-[65%] rounded-full bg-[#FFB800]/5 blur-[140px]" />
      <div className="absolute top-[35%] left-[40%] w-[40%] h-[40%] rounded-full bg-[#7C3AED]/4 blur-[120px]" />
      <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: `linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)`, backgroundSize: '64px 64px', maskImage: 'radial-gradient(ellipse 80% 80% at 50% 40%, black 30%, transparent 100%)' }} />
      <div className="absolute inset-0 opacity-[0.025] pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: '128px' }} />
    </div>
  );
};

// ─── MAGNETIC CURSOR ───────────────────────────────────────────────────────────
const MagneticCursor = () => {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { damping: 28, stiffness: 280 });
  const sy = useSpring(y, { damping: 28, stiffness: 280 });
  useEffect(() => {
    const move = (e) => { x.set(e.clientX - 14); y.set(e.clientY - 14); };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);
  return <motion.div style={{ left: sx, top: sy }} className="fixed w-7 h-7 rounded-full pointer-events-none z-[9999] mix-blend-difference bg-white hidden lg:block" />;
};

// ─── LIVE TICKER ───────────────────────────────────────────────────────────────
const LiveTicker = () => {
  const items = ['NODE_07_CLAIMED_ZEPTO', 'ESCROW_RELEASED: ₹1,450', 'LIQUIDITY_HEALTH: 99.8%', 'LIVE_REACH: 4.2M', 'NEW_BRIEF: CREST_HOTELS', 'SLOT_FILLED: NOVA_SPORTS', '142 BRIEFS LIVE NOW'];
  return (
    <div className="w-full bg-[#FF2D20] py-1.5 overflow-hidden z-[60] relative">
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        className="flex whitespace-nowrap"
      >
        {[...items, ...items].map((item, i) => (
          <span key={i} className="text-[8px] font-black uppercase tracking-[0.4em] text-black mx-10">• {item}</span>
        ))}
      </motion.div>
    </div>
  );
};

// ─── BUTTON ────────────────────────────────────────────────────────────────────
const Button = ({ children, variant = 'primary', size = 'md', className, ...props }) => {
  const v = {
    primary: 'bg-gradient-to-r from-[#FF2D20] to-[#FFB800] text-black shadow-[0_0_40px_rgba(255,45,32,0.25)] hover:shadow-[0_0_60px_rgba(255,45,32,0.45)]',
    secondary: 'bg-white/[0.04] border border-white/[0.1] text-white hover:bg-white/[0.08] hover:border-white/20',
    ghost: 'text-white/50 hover:text-white',
    red: 'bg-[#FF2D20]/10 border border-[#FF2D20]/30 text-[#FF2D20] hover:bg-[#FF2D20]/20',
  };
  const s = { sm: 'px-5 py-2.5 text-[9px]', md: 'px-8 py-4 text-[10px]', lg: 'px-12 py-5 text-[10px]', xl: 'px-16 py-6 text-[11px]' };
  return (
    <motion.button
      whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
      className={cn('rounded-2xl font-black uppercase tracking-[0.22em] transition-all flex items-center justify-center gap-2.5 cursor-pointer', v[variant], s[size], className)}
      {...props}
    >
      {children}
    </motion.button>
  );
};

// ─── BADGE ─────────────────────────────────────────────────────────────────────
const Badge = ({ children, color = '#FF2D20' }) => (
  <span className="px-3 py-1 rounded-full font-black uppercase tracking-widest text-[8px]"
    style={{ backgroundColor: `${color}18`, color, border: `1px solid ${color}35` }}>
    {children}
  </span>
);

// ─── STAT CARD ─────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon: Icon, color, delta, index = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.08 }}
    className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/15 transition-all"
  >
    <div className="flex items-start justify-between mb-4">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15`, border: `1px solid ${color}25` }}>
        <Icon size={18} style={{ color }} />
      </div>
      <span className="text-[7px] font-black uppercase tracking-widest text-white/20">{delta}</span>
    </div>
    <div className="font-black text-2xl text-white mb-1">{value}</div>
    <div className="text-[8px] font-black uppercase tracking-widest text-white/30">{label}</div>
  </motion.div>
);

// ─── NAVBAR ────────────────────────────────────────────────────────────────────
function Navbar({ user, profile }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

  const isDash = location.pathname === '/brand' || location.pathname === '/editor';

  return (
    <nav className={cn('fixed top-0 w-full z-50 transition-all duration-500', scrolled || isDash ? 'bg-[#020203]/80 backdrop-blur-3xl border-b border-white/[0.06]' : '')}>
      <LiveTicker />
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
        <div onClick={() => navigate('/')} className="cursor-pointer flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF2D20] to-[#FFB800] flex items-center justify-center font-black text-black text-xl shadow-[0_0_20px_rgba(255,45,32,0.35)] group-hover:rotate-12 transition-transform duration-300">R</div>
          <span className="font-bebas text-3xl tracking-[0.1em] text-white mt-0.5">RUSH<span className="text-[#FF2D20]">HOUR</span></span>
        </div>

        {!isDash && (
          <div className="hidden lg:flex items-center gap-1">
            {[['/', 'Markets'], ['/briefs', 'Live Briefs'], ['/leaderboard', 'Leaderboard'], ['/how', 'How It Works']].map(([path, label]) => (
              <button key={path} onClick={() => navigate(path)}
                className={cn('px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all',
                  location.pathname === path ? 'bg-white/10 text-white' : 'text-white/35 hover:text-white hover:bg-white/5')}>
                {label}
              </button>
            ))}
          </div>
        )}

        {isDash && (
          <div className="hidden lg:flex items-center gap-1">
            {(profile?.role === 'brand'
              ? [['/', 'Home'], ['/brand', 'Dashboard'], ['/briefs', 'Briefs']]
              : [['/', 'Home'], ['/editor', 'Dashboard'], ['/briefs', 'Browse Briefs'], ['/leaderboard', 'Leaderboard']]
            ).map(([path, label]) => (
              <button key={path} onClick={() => navigate(path)}
                className={cn('px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all',
                  location.pathname === path ? 'bg-white/10 text-white' : 'text-white/35 hover:text-white hover:bg-white/5')}>
                {label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3">
          {!user ? (
            <Button onClick={() => navigate('/auth')} size="sm">Connect <ArrowRight size={11} /></Button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00FFB2] animate-pulse" />
                <span className="text-[8px] font-black uppercase tracking-widest text-white/40">{profile?.role || 'Node'} Terminal</span>
              </div>
              <button
                onClick={() => { supabase.auth.signOut(); navigate('/'); }}
                className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/30 hover:text-[#FF2D20] hover:border-[#FF2D20]/30 transition-all">
                <LogOut size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

// ─── BRANDS MARQUEE ────────────────────────────────────────────────────────────
const BrandsMarquee = () => {
  const brands = ['NOVA Sports', 'Lumen Finance', 'Crest Hotels', 'Pulse Audio', 'Drift Apparel', 'NeuroStack', 'Axiom Labs', 'Vanta Media', 'Forge Capital', 'Luminary Co'];
  return (
    <div className="py-8 border-y border-white/[0.05] overflow-hidden relative z-10">
      <div className="absolute inset-0 bg-gradient-to-r from-[#020203] via-transparent to-[#020203] z-10 pointer-events-none" />
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
        className="flex gap-0 whitespace-nowrap"
      >
        {[...brands, ...brands].map((b, i) => (
          <div key={i} className="flex items-center gap-6 px-10 border-r border-white/[0.05]">
            <span className="text-[9px] font-black uppercase tracking-[0.35em] text-white/15">{b}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

// ─── LANDING ───────────────────────────────────────────────────────────────────
const Landing = () => {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, -60]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.3]);

  return (
    <div>
      {/* Hero */}
      <motion.section style={{ y: heroY, opacity: heroOpacity }}
        className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-28 z-10">
        <motion.div initial="hidden" animate="show" variants={STAGGER} className="flex flex-col items-center">
          <motion.div variants={FADE_UP}
            className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#FF2D20]/10 border border-[#FF2D20]/20 mb-10">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00FFB2] animate-pulse" />
            <span className="text-[#FF2D20] text-[8px] font-black tracking-[0.45em] uppercase">Attention Liquidity Protocol · Live</span>
            <span className="text-[8px] font-black text-white/25 border-l border-white/10 pl-3">142 Briefs</span>
          </motion.div>

          <div className="overflow-hidden mb-3">
            <motion.div
              initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="font-bebas text-[4.5rem] sm:text-[7rem] md:text-[10rem] lg:text-[12rem] leading-[0.8] tracking-[-0.02em] text-white uppercase"
            >
              Content is King.
            </motion.div>
          </div>
          <div className="overflow-hidden mb-14">
            <motion.div
              initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="font-bebas text-[4.5rem] sm:text-[7rem] md:text-[10rem] lg:text-[12rem] leading-[0.8] tracking-[-0.02em] uppercase"
              style={{ backgroundImage: 'linear-gradient(120deg, #FF2D20 0%, #FFB800 55%, #FF2D20 100%)', backgroundSize: '200% auto', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
            >
              Distribution is God.
            </motion.div>
          </div>

          <motion.p variants={FADE_UP} className="max-w-xl text-white/35 text-lg mb-14 font-medium leading-relaxed">
            High-frequency exchange for attention liquidity. Brands secure escrow. Editors snipe slots. Reach is verified by the protocol. Zero friction.
          </motion.p>

          <motion.div variants={FADE_UP} className="flex flex-col sm:flex-row gap-5 mb-20">
            <Button onClick={() => navigate('/auth')} size="xl">Initialize Terminal <ArrowRight size={15} /></Button>
            <Button variant="secondary" onClick={() => navigate('/briefs')} size="xl">
              <div className="w-1.5 h-1.5 rounded-full bg-[#FF2D20] animate-pulse" /> Live Briefs
            </Button>
          </motion.div>

          {/* Quick stats */}
          <motion.div variants={FADE_UP} className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl">
            {[
              { v: '₹4.2Cr+', l: 'Total Paid Out', i: DollarSign, c: '#00FFB2' },
              { v: '2,847', l: 'Active Creators', i: Users, c: '#FFB800' },
              { v: '142', l: 'Live Briefs', i: Flame, c: '#FF2D20' },
              { v: '4 min', l: 'Fastest Fill', i: Zap, c: '#7C3AED' },
            ].map(({ v, l, i: Icon, c }) => (
              <div key={l} className="flex flex-col items-center gap-2 p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                <Icon size={16} style={{ color: c }} />
                <div className="text-xl font-black text-white">{v}</div>
                <div className="text-[7px] font-black uppercase tracking-widest text-white/25">{l}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 2.5 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/15">
          <div className="w-px h-10 bg-gradient-to-b from-transparent to-white/15" />
          <span className="text-[7px] uppercase tracking-[0.5em] font-black">Scroll</span>
        </motion.div>
      </motion.section>

      <BrandsMarquee />

      {/* How it works teaser */}
      <section className="py-24 px-6 max-w-7xl mx-auto z-10 relative">
        <div className="text-center mb-14">
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FFB800] mb-4 block">The Protocol</span>
          <h2 className="font-bebas text-5xl md:text-7xl text-white leading-none">TWO SIDES. <span className="text-transparent" style={{ WebkitTextStroke: '1px rgba(255,255,255,0.2)' }}>ONE EXCHANGE.</span></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { icon: Target, color: '#FF2D20', role: 'Brands', desc: 'Drop a brief. Set a budget. Watch creators compete for your slots. Pay only on verified reach.', steps: ['Post brief in 3 min', 'Slots fill in minutes', 'Content delivered', 'Pay on reach'] },
            { icon: Zap, color: '#FFB800', role: 'Editors', desc: 'Browse live campaigns. Claim a slot before someone else does. Create content. Get paid automatically.', steps: ['Browse live briefs', 'Claim slot instantly', 'Submit before deadline', 'Wallet auto-credited'] },
          ].map(({ icon: Icon, color, role, desc, steps }) => (
            <motion.div key={role}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="p-10 rounded-3xl bg-white/[0.025] border border-white/[0.07] hover:border-white/15 transition-all"
              style={{ boxShadow: `inset 0 1px 0 ${color}15` }}
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6" style={{ backgroundColor: `${color}15`, border: `1px solid ${color}25` }}>
                <Icon size={26} style={{ color }} />
              </div>
              <h3 className="font-bebas text-4xl text-white mb-3">{role}</h3>
              <p className="text-white/35 text-sm mb-8 leading-relaxed">{desc}</p>
              <div className="space-y-3">
                {steps.map((s, i) => (
                  <div key={s} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-black flex-shrink-0" style={{ backgroundColor: `${color}20`, color }}>
                      {i + 1}
                    </div>
                    <span className="text-[11px] font-black text-white/50 uppercase tracking-wider">{s}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 max-w-7xl mx-auto z-10 relative">
        <div className="text-center mb-12">
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#00FFB2] mb-4 block">Social Proof</span>
          <h2 className="font-bebas text-5xl md:text-6xl text-white">THE MARKET <span className="text-transparent" style={{ WebkitTextStroke: '1px rgba(255,255,255,0.2)' }}>SPEAKS</span></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="p-8 rounded-3xl bg-white/[0.025] border border-white/[0.07] hover:border-white/15 transition-all"
            >
              <div className="flex gap-1 mb-5">
                {Array.from({ length: t.rating }).map((_, j) => <Star key={j} size={11} className="text-[#FFB800] fill-[#FFB800]" />)}
              </div>
              <p className="text-white/50 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF2D20]/20 to-[#FFB800]/20 border border-white/10 flex items-center justify-center font-black text-white text-sm">
                  {t.avatar}
                </div>
                <div>
                  <div className="font-black text-white text-xs">{t.name}</div>
                  <div className="text-[8px] text-white/25 mt-0.5">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 z-10 relative text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto p-16 rounded-[3rem] border border-white/[0.08]"
          style={{ background: 'radial-gradient(ellipse at center, rgba(255,45,32,0.07) 0%, transparent 70%)' }}
        >
          <div className="w-3 h-3 rounded-full bg-[#FF2D20] animate-pulse mx-auto mb-6" />
          <h2 className="font-bebas text-5xl md:text-7xl text-white mb-6 leading-none">
            READY TO MOVE AT<br />
            <span style={{ backgroundImage: 'linear-gradient(135deg, #FF2D20, #FFB800)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>MARKET SPEED?</span>
          </h2>
          <p className="text-white/35 mb-10 text-base max-w-md mx-auto">Join 2,847 creators and 89 brands already exchanging attention at unprecedented velocity.</p>
          <Button onClick={() => navigate('/auth')} size="xl">Initialize Terminal <ArrowRight size={15} /></Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.05] py-10 px-6 z-10 relative">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF2D20] to-[#FFB800] flex items-center justify-center font-black text-black text-sm">R</div>
            <span className="font-bebas text-xl tracking-wider">RUSH<span className="text-[#FF2D20]">HOUR</span></span>
          </div>
          <p className="text-[8px] font-black uppercase tracking-[0.35em] text-white/15">© 2025 RushHour · The Attention Exchange</p>
          <div className="flex gap-5">
            {['Terms', 'Privacy', 'API', 'Discord'].map(l => (
              <button key={l} className="text-[8px] font-black uppercase tracking-wider text-white/15 hover:text-white/50 transition-colors">{l}</button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

// ─── AUTH PAGE ─────────────────────────────────────────────────────────────────
const AuthPage = ({ user, profile }) => {
  const navigate = useNavigate();
  const [role, setRole] = useState('editor');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && profile) navigate(`/${profile.role}`);
  }, [user, profile]);

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` }
    });
    if (error) { toast.error(error.message); setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-28 z-10 relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ ...SPRING }}
        className="w-full max-w-md"
      >
        <div className="relative rounded-[2.5rem] overflow-hidden border border-white/[0.1] backdrop-blur-3xl"
          style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)' }}>
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          <div className="p-12">
            <div className="text-center mb-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF2D20] to-[#FFB800] flex items-center justify-center font-black text-black text-3xl mx-auto mb-5 shadow-[0_0_30px_rgba(255,45,32,0.4)]">R</div>
              <h2 className="font-bebas text-5xl text-white mb-2 tracking-tight">Access Terminal</h2>
              <p className="text-white/25 text-[9px] font-black uppercase tracking-[0.35em]">Initialize Identity Protocol</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {[
                { id: 'brand', icon: Target, label: 'Brand Node', sub: 'Post briefs & source talent', color: '#FF2D20' },
                { id: 'editor', icon: Zap, label: 'Editor Node', sub: 'Claim slots & get paid', color: '#FFB800' },
              ].map(({ id, icon: Icon, label, sub, color }) => (
                <motion.button key={id}
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setRole(id)}
                  className={cn('p-6 rounded-2xl border transition-all text-left', role === id ? '' : 'border-white/[0.06] opacity-45 hover:opacity-70')}
                  style={role === id ? { backgroundColor: `${color}10`, borderColor: `${color}35`, boxShadow: `0 0 30px ${color}08`, border: `1px solid ${color}35` } : {}}>
                  <Icon size={26} style={{ color }} className="mb-3" />
                  <div className="font-black text-white text-xs mb-1">{label}</div>
                  <div className="text-[8px] text-white/35 leading-relaxed">{sub}</div>
                </motion.button>
              ))}
            </div>

            <Button onClick={handleLogin} disabled={loading} size="lg" className="w-full">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <>Continue with Google <ArrowRight size={13} /></>}
            </Button>
            <p className="text-center text-[8px] text-white/15 mt-5">By continuing you agree to our Terms &amp; Privacy Policy</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ─── BRIEF CARD ────────────────────────────────────────────────────────────────
const BriefCard = ({ brief, index, onClaim }) => {
  const [expanded, setExpanded] = useState(false);
  const fillPct = (brief.filled / brief.slots) * 100;
  const slotsLeft = brief.slots - brief.filled;
  const isUrgent = brief.deadline.includes('h') && parseInt(brief.deadline) <= 6;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      whileHover={{ y: -4 }}
      className="relative rounded-3xl bg-white/[0.025] border border-white/[0.07] overflow-hidden group transition-all"
      style={{ boxShadow: expanded ? `0 0 50px ${brief.color}12` : '' }}
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      {brief.hot && (
        <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#FF2D20]/12 border border-[#FF2D20]/22">
          <Flame size={9} className="text-[#FF2D20]" />
          <span className="text-[7px] font-black text-[#FF2D20] uppercase tracking-wider">HOT</span>
        </div>
      )}

      <div className="p-6" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-start gap-4 mb-5">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
            style={{ backgroundColor: `${brief.color}12`, border: `1px solid ${brief.color}28` }}>
            {brief.logo}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-black text-white text-sm mb-1.5 truncate">{brief.brand}</h3>
            <Badge color={brief.color}>{brief.category}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-5">
          {[
            { label: 'Budget', val: brief.budget },
            { label: 'Min Reach', val: brief.reach },
            { label: 'Closes', val: brief.deadline, urgent: isUrgent },
          ].map(({ label, val, urgent }) => (
            <div key={label} className="text-center p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <div className={cn('text-xs font-black', urgent ? 'text-[#FF2D20]' : 'text-white')}>{val}</div>
              <div className="text-[7px] text-white/25 uppercase tracking-wider mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        <div className="mb-5">
          <div className="flex justify-between mb-1.5">
            <span className="text-[7px] font-black uppercase tracking-wider text-white/30">Slots Filled</span>
            <span className="text-[8px] font-black text-white">{brief.filled}/{brief.slots}</span>
          </div>
          <div className="h-1 rounded-full bg-white/[0.05] overflow-hidden">
            <motion.div
              initial={{ width: 0 }} animate={{ width: `${fillPct}%` }}
              transition={{ duration: 1.2, delay: index * 0.1, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ backgroundColor: brief.color }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {brief.platforms.map(p => {
              const Icon = PLATFORM_ICONS[p] || Hash;
              return (
                <div key={p} className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
                  <Icon size={9} className="text-white/30" />
                </div>
              );
            })}
          </div>
          <Button size="sm" onClick={(e) => { e.stopPropagation(); onClaim && onClaim(brief); }}
            className={slotsLeft === 0 ? 'opacity-50' : ''}>
            {slotsLeft > 0 ? `Claim (${slotsLeft} left)` : 'Waitlist'} <ChevronRight size={9} />
          </Button>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="mt-5 pt-5 border-t border-white/[0.07] space-y-3">
                <p className="text-[11px] text-white/45 leading-relaxed italic">"{brief.brief}"</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <div className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.07]">
                    <span className="text-[8px] font-black text-white/35">Deliverable: </span>
                    <span className="text-[8px] font-black text-white/65">{brief.deliverable}</span>
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.07]">
                    <span className="text-[8px] font-black text-white/35">Payment: </span>
                    <span className="text-[8px] font-black text-white/65">{brief.payment}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// ─── LIVE BRIEFS PAGE ──────────────────────────────────────────────────────────
const LiveBriefs = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('ALL');
  const categories = ['ALL', 'FITNESS', 'FINTECH', 'LUXURY', 'TECH', 'FASHION', 'SAAS'];
  const filtered = filter === 'ALL' ? LIVE_BRIEFS : LIVE_BRIEFS.filter(b => b.category === filter);
  const handleClaim = (brief) => toast.success(`Slot claimed for ${brief.brand}! Check your dashboard.`, { style: { background: '#0d0d14', border: '1px solid rgba(255,255,255,0.1)', color: 'white' } });

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-7xl mx-auto z-10 relative">
      <motion.div initial="hidden" animate="show" variants={STAGGER} className="mb-14">
        <motion.div variants={FADE_UP} className="flex items-center gap-3 mb-4">
          <div className="w-1.5 h-1.5 rounded-full bg-[#FF2D20] animate-pulse" />
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FF2D20]">Real-time Exchange</span>
        </motion.div>
        <motion.h1 variants={FADE_UP} className="font-bebas text-6xl md:text-8xl text-white leading-none mb-4">
          LIVE <span className="text-transparent" style={{ WebkitTextStroke: '1px rgba(255,255,255,0.25)' }}>BRIEFS</span>
        </motion.h1>
        <motion.p variants={FADE_UP} className="text-white/30 text-base max-w-xl">Campaigns close fast. Slots go to the first to claim. Sorted by deadline.</motion.p>
      </motion.div>

      <div className="flex gap-2 mb-8 flex-wrap">
        {categories.map(c => (
          <button key={c} onClick={() => setFilter(c)}
            className={cn('px-5 py-2.5 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all',
              filter === c ? 'bg-[#FF2D20] text-black' : 'bg-white/[0.04] text-white/35 border border-white/[0.08] hover:text-white hover:border-white/15')}>
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((b, i) => <BriefCard key={b.id} brief={b} index={i} onClaim={handleClaim} />)}
      </div>
    </div>
  );
};

// ─── LEADERBOARD PAGE ──────────────────────────────────────────────────────────
const LeaderboardPage = () => (
  <div className="min-h-screen pt-32 pb-20 px-6 max-w-5xl mx-auto z-10 relative">
    <motion.div initial="hidden" animate="show" variants={STAGGER} className="mb-14">
      <motion.div variants={FADE_UP} className="flex items-center gap-3 mb-4">
        <Trophy size={13} className="text-[#FFB800]" />
        <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FFB800]">Season 3 · Q1 2025</span>
      </motion.div>
      <motion.h1 variants={FADE_UP} className="font-bebas text-6xl md:text-8xl text-white leading-none mb-4">
        CREATOR <span className="text-transparent" style={{ WebkitTextStroke: '1px rgba(255,255,255,0.25)' }}>RANKS</span>
      </motion.h1>
      <motion.p variants={FADE_UP} className="text-white/30 text-base">Top earners. Ranked by verified deal volume and total reach.</motion.p>
    </motion.div>

    {/* Podium */}
    <div className="grid grid-cols-3 gap-4 mb-8">
      {[LEADERBOARD[1], LEADERBOARD[0], LEADERBOARD[2]].map((c, i) => {
        const colors = ['#C0C0C0', '#FFB800', '#CD7F32'];
        const heights = ['py-6', 'py-10', 'py-6'];
        return (
          <motion.div key={c.rank}
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className={cn('relative rounded-3xl bg-white/[0.03] border border-white/[0.07] p-6 text-center', heights[i])}
            style={{ boxShadow: `0 0 40px ${colors[i]}0a` }}>
            <div className="text-2xl mb-2">{c.badge}</div>
            <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center font-black text-lg"
              style={{ background: `${colors[i]}20`, border: `1px solid ${colors[i]}40`, color: colors[i] }}>
              {c.avatar}
            </div>
            <div className="font-black text-white text-xs mb-0.5">{c.name}</div>
            <div className="text-[8px] text-white/25 mb-3">{c.handle}</div>
            <div className="font-black text-sm" style={{ color: colors[i] }}>{c.earnings}</div>
            <div className="text-[7px] text-white/20 uppercase tracking-wider">earned</div>
            <div className="absolute top-3 left-1/2 -translate-x-1/2 text-[8px] font-black" style={{ color: colors[i] }}>#{c.rank}</div>
          </motion.div>
        );
      })}
    </div>

    {/* Full table */}
    <div className="rounded-3xl bg-white/[0.02] border border-white/[0.07] overflow-hidden">
      <div className="grid grid-cols-12 px-6 py-3 border-b border-white/[0.05]">
        <div className="col-span-1 text-[7px] font-black uppercase tracking-[0.3em] text-white/20">#</div>
        <div className="col-span-4 text-[7px] font-black uppercase tracking-[0.3em] text-white/20">Creator</div>
        <div className="col-span-1 text-[7px] font-black uppercase tracking-[0.3em] text-white/20">Deals</div>
        <div className="col-span-2 text-[7px] font-black uppercase tracking-[0.3em] text-white/20">Reach</div>
        <div className="col-span-2 text-[7px] font-black uppercase tracking-[0.3em] text-white/20">Earnings</div>
        <div className="col-span-2 text-[7px] font-black uppercase tracking-[0.3em] text-white/20">Trend</div>
      </div>
      {LEADERBOARD.map((c, i) => (
        <motion.div key={c.rank}
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
          whileHover={{ backgroundColor: 'rgba(255,255,255,0.015)' }}
          className="grid grid-cols-12 px-6 py-4 border-b border-white/[0.04] items-center transition-colors">
          <div className="col-span-1 text-[10px] font-black text-white/25">#{c.rank}</div>
          <div className="col-span-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/[0.05] flex items-center justify-center font-black text-sm text-white">{c.avatar}</div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-white">{c.name}</span>
                {c.verified && <CheckCircle size={9} className="text-[#00FFB2]" />}
              </div>
              <div className="text-[8px] text-white/25">{c.handle}</div>
            </div>
          </div>
          <div className="col-span-1 text-xs font-black text-white/50">{c.deals}</div>
          <div className="col-span-2 text-xs font-black text-white/50">{c.reach}</div>
          <div className="col-span-2 text-sm font-black text-white">{c.earnings}</div>
          <div className="col-span-2">
            <span className={cn('text-[9px] font-black', c.up ? 'text-[#00FFB2]' : 'text-[#FF2D20]')}>{c.trend}</span>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);

// ─── HOW IT WORKS ──────────────────────────────────────────────────────────────
const HowItWorks = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState('brand');
  const steps = tab === 'brand'
    ? [
        { step: '01', title: 'Drop Your Brief', desc: 'Define your campaign, budget, platform targets, and deadline. Takes 3 minutes flat.', icon: Target },
        { step: '02', title: 'Set Slot Limits', desc: 'Control scarcity. 2 slots or 20 — you decide how many creators can lock in.', icon: Filter },
        { step: '03', title: 'Watch Creators Compete', desc: 'Top editors race to claim your slots. Real-time notifications as talent locks in.', icon: Zap },
        { step: '04', title: 'Approve & Pay', desc: 'Review submissions. Auto-release payment on verified reach metrics.', icon: CheckCircle },
      ]
    : [
        { step: '01', title: 'Browse Live Briefs', desc: 'See every open campaign in real time. Filter by platform, payout, and category.', icon: Search },
        { step: '02', title: 'Snipe a Slot', desc: 'Claim your spot before someone else does. Slots fill fast. Speed is alpha.', icon: Flame },
        { step: '03', title: 'Create & Submit', desc: 'Make your content. Upload your deliverable before the deadline hits.', icon: Video },
        { step: '04', title: 'Get Paid on Reach', desc: 'Performance verified. Payment drops to your wallet automatically.', icon: Wallet },
      ];

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-5xl mx-auto z-10 relative">
      <motion.div initial="hidden" animate="show" variants={STAGGER} className="mb-14 text-center">
        <motion.h1 variants={FADE_UP} className="font-bebas text-6xl md:text-8xl text-white leading-none mb-4">
          HOW IT <span className="text-transparent" style={{ WebkitTextStroke: '1px rgba(255,255,255,0.25)' }}>WORKS</span>
        </motion.h1>
        <motion.p variants={FADE_UP} className="text-white/30 text-base">Two sides. One exchange. Zero bullshit.</motion.p>
      </motion.div>
      <div className="flex gap-4 justify-center mb-12">
        {[['brand', "🎯 I'm a Brand"], ['editor', "⚡ I'm an Editor"]].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={cn('px-8 py-3.5 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all',
              tab === id ? 'bg-gradient-to-r from-[#FF2D20] to-[#FFB800] text-black' : 'bg-white/[0.04] border border-white/10 text-white/40 hover:text-white')}>
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-14">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <motion.div key={step.step}
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="relative p-8 rounded-3xl bg-white/[0.025] border border-white/[0.07] hover:border-white/15 transition-all overflow-hidden">
              <div className="absolute top-5 right-6 font-bebas text-7xl text-white/[0.03] leading-none select-none">{step.step}</div>
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF2D20]/15 to-[#FFB800]/15 border border-white/10 flex items-center justify-center mb-5">
                <Icon size={20} className="text-white/60" />
              </div>
              <h3 className="font-bebas text-3xl text-white mb-2">{step.title}</h3>
              <p className="text-white/35 text-sm leading-relaxed">{step.desc}</p>
            </motion.div>
          );
        })}
      </div>
      <div className="text-center">
        <Button onClick={() => navigate('/auth')} size="xl">Get Started Now <ArrowRight size={15} /></Button>
      </div>
    </div>
  );
};

// ─── BRAND DASHBOARD ───────────────────────────────────────────────────────────
const BrandDash = ({ user, profile }) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', budget: '', slots: '', deadline: '', reach: '', brief: '' });

  const handlePost = async () => {
    if (!form.title || !form.budget) { toast.error('Fill in required fields'); return; }
    toast.success('Brief posted! Creators will start claiming slots shortly.');
    setShowModal(false);
    setForm({ title: '', budget: '', slots: '', deadline: '', reach: '', brief: '' });
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-7xl mx-auto z-10 relative">
      <motion.div initial="hidden" animate="show" variants={STAGGER} className="mb-12">
        <motion.div variants={FADE_UP} className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#00FFB2] animate-pulse" />
              <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#00FFB2]">Brand Terminal · Active</span>
            </div>
            <h1 className="font-bebas text-5xl md:text-7xl text-white leading-none">
              Welcome, <span className="text-[#FF2D20]">{profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Brand'}</span>
            </h1>
          </div>
          <Button onClick={() => setShowModal(true)} size="md"><Plus size={14} /> Post New Brief</Button>
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {BRAND_STATS.map((s, i) => <StatCard key={s.label} {...s} index={i} />)}
      </div>

      <div className="mb-12">
        <h2 className="font-bebas text-3xl text-white mb-6">YOUR ACTIVE BRIEFS</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {LIVE_BRIEFS.slice(0, 3).map((b, i) => <BriefCard key={b.id} brief={b} index={i} />)}
        </div>
      </div>

      <div>
        <h2 className="font-bebas text-3xl text-white mb-6">RECENT ACTIVITY</h2>
        <div className="rounded-3xl bg-white/[0.02] border border-white/[0.07] overflow-hidden">
          {[
            { action: 'Slot claimed', detail: 'Marcus V. claimed slot #2 on NOVA Sports brief', time: '12 min ago', color: '#00FFB2', icon: CheckCircle },
            { action: 'Content submitted', detail: 'Zara K. submitted for Drift Apparel campaign', time: '1h ago', color: '#FFB800', icon: Upload },
            { action: 'Reach verified & paid', detail: 'Dev R. hit 614K reach — ₹92,000 released', time: '3h ago', color: '#00FFB2', icon: TrendingUp },
            { action: 'Brief filled', detail: 'All 3 slots filled for Lumen Finance brief', time: '5h ago', color: '#FF2D20', icon: Flame },
          ].map((a, i) => {
            const Icon = a.icon;
            return (
              <motion.div key={i}
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                className="flex items-center gap-4 px-6 py-4 border-b border-white/[0.04] hover:bg-white/[0.015] transition-colors">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${a.color}15`, border: `1px solid ${a.color}25` }}>
                  <Icon size={14} style={{ color: a.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-black text-white text-xs">{a.action}</div>
                  <div className="text-[9px] text-white/35 truncate">{a.detail}</div>
                </div>
                <div className="text-[8px] font-black text-white/20 flex-shrink-0">{a.time}</div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/70 backdrop-blur-xl"
            onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-2xl rounded-[2.5rem] border border-white/[0.1] overflow-hidden relative"
              style={{ background: 'linear-gradient(135deg, rgba(10,10,15,0.98) 0%, rgba(5,5,8,0.99) 100%)' }}>
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <div className="p-10">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-bebas text-4xl text-white">Post New Brief</h3>
                  <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-white/5 text-white/30 hover:text-white transition-colors"><X size={18} /></button>
                </div>
                <div className="space-y-4">
                  {[
                    { key: 'title', label: 'Campaign Title', placeholder: 'e.g. NOVA Sports Pre-Workout Launch' },
                    { key: 'budget', label: 'Total Budget (₹)', placeholder: 'e.g. 90000' },
                    { key: 'slots', label: 'Number of Slots', placeholder: 'e.g. 3' },
                    { key: 'deadline', label: 'Deadline', placeholder: 'e.g. 24h, 3 days' },
                    { key: 'reach', label: 'Minimum Reach Required', placeholder: 'e.g. 500K' },
                  ].map(({ key, label, placeholder }) => (
                    <div key={key}>
                      <label className="text-[9px] font-black uppercase tracking-widest text-white/35 mb-1.5 block">{label}</label>
                      <input value={form[key]} onChange={(e) => setForm(p => ({ ...p, [key]: e.target.value }))} placeholder={placeholder}
                        className="w-full bg-white/[0.04] border border-white/[0.09] rounded-2xl px-5 py-4 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#FF2D20]/40 transition-colors" />
                    </div>
                  ))}
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-white/35 mb-1.5 block">Brief Description</label>
                    <textarea value={form.brief} onChange={(e) => setForm(p => ({ ...p, brief: e.target.value }))}
                      placeholder="Describe what you need. Be specific — better briefs attract better creators."
                      rows={4} className="w-full bg-white/[0.04] border border-white/[0.09] rounded-2xl px-5 py-4 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#FF2D20]/40 transition-colors resize-none" />
                  </div>
                </div>
                <div className="flex gap-4 mt-8">
                  <Button variant="secondary" onClick={() => setShowModal(false)} size="md" className="flex-1">Cancel</Button>
                  <Button onClick={handlePost} size="md" className="flex-1">Post Brief <Sparkles size={13} /></Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── EDITOR DASHBOARD ──────────────────────────────────────────────────────────
const EditorDash = ({ user, profile }) => {
  const [activeTab, setActiveTab] = useState('browse');

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-7xl mx-auto z-10 relative">
      <motion.div initial="hidden" animate="show" variants={STAGGER} className="mb-12">
        <motion.div variants={FADE_UP} className="flex items-center gap-3 mb-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#FFB800] animate-pulse" />
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FFB800]">Editor Terminal · Active</span>
        </motion.div>
        <motion.h1 variants={FADE_UP} className="font-bebas text-5xl md:text-7xl text-white leading-none">
          Welcome, <span className="text-[#FFB800]">{profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Editor'}</span>
        </motion.h1>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {EDITOR_STATS.map((s, i) => <StatCard key={s.label} {...s} index={i} />)}
      </div>

      <div className="flex gap-2 mb-8">
        {[['browse', 'Browse Briefs'], ['submissions', 'My Submissions']].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className={cn('px-6 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all',
              activeTab === id ? 'bg-gradient-to-r from-[#FF2D20] to-[#FFB800] text-black' : 'bg-white/[0.04] text-white/40 border border-white/[0.08] hover:text-white')}>
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'browse' && (
          <motion.div key="browse"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {LIVE_BRIEFS.map((b, i) => (
              <BriefCard key={b.id} brief={b} index={i}
                onClaim={(brief) => toast.success(`Slot claimed! Submit before deadline.`, { style: { background: '#0d0d14', border: '1px solid rgba(255,255,255,0.1)', color: 'white' } })} />
            ))}
          </motion.div>
        )}
        {activeTab === 'submissions' && (
          <motion.div key="subs"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="space-y-4">
            {EDITOR_SUBMISSIONS.map((sub, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="flex items-center gap-4 p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/15 transition-all">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl" style={{ backgroundColor: `${sub.color}12`, border: `1px solid ${sub.color}25` }}>
                  {sub.logo}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-black text-white text-sm mb-1">{sub.brand}</h3>
                  <p className="text-[9px] text-white/30">{sub.date}</p>
                </div>
                <div className="text-right mr-4">
                  <div className="font-black text-white text-sm mb-1">{sub.earned}</div>
                  {sub.reach !== '—' && <div className="text-[8px] text-white/30">{sub.reach} reach</div>}
                </div>
                <Badge color={sub.color}>{sub.status}</Badge>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── AUTH CALLBACK ─────────────────────────────────────────────────────────────
const AuthCallback = ({ profile }) => {
  const navigate = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => {
      if (profile) navigate(`/${profile.role}`);
      else navigate('/auth');
    }, 1500);
    return () => clearTimeout(t);
  }, [profile]);
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
          <Loader2 size={40} className="text-[#FF2D20] mx-auto mb-4" />
        </motion.div>
        <p className="text-[9px] font-black uppercase tracking-[0.4em] text-white/25">Initializing Terminal...</p>
      </div>
    </div>
  );
};

// ─── ROOT APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (id) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', id).single();
    if (data) setProfile(data);
    setLoading(false);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) { setUser(session.user); fetchProfile(session.user.id); }
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session?.user) { setUser(session.user); fetchProfile(session.user.id); }
      else { setUser(null); setProfile(null); setLoading(false); }
    });
    return () => subscription.unsubscribe();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#020203] flex items-center justify-center">
      <div className="text-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
          <Loader2 size={40} className="text-[#FF2D20] mx-auto mb-4" />
        </motion.div>
        <p className="text-[9px] font-black uppercase tracking-[0.4em] text-white/20">Loading Protocol...</p>
      </div>
    </div>
  );

  return (
    <Router>
      <div className="min-h-screen bg-[#020203] text-white selection:bg-[#FF2D20]/50 overflow-x-hidden">
        <GlobalBackground />
        <MagneticCursor />
        <Toaster position="bottom-right" toastOptions={{
          style: { background: '#0d0d16', border: '1px solid rgba(255,255,255,0.08)', color: 'white', fontFamily: 'inherit', fontWeight: 700, fontSize: '11px', borderRadius: '16px' }
        }} />
        <Navbar user={user} profile={profile} />
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<AuthPage user={user} profile={profile} />} />
            <Route path="/auth/callback" element={<AuthCallback profile={profile} />} />
            <Route path="/briefs" element={<LiveBriefs />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/how" element={<HowItWorks />} />
            <Route path="/brand" element={user && profile?.role === 'brand' ? <BrandDash user={user} profile={profile} /> : <Navigate to="/auth" />} />
            <Route path="/editor" element={user && profile?.role === 'editor' ? <EditorDash user={user} profile={profile} /> : <Navigate to="/auth" />} />
          </Routes>
        </AnimatePresence>
      </div>
    </Router>
  );
}