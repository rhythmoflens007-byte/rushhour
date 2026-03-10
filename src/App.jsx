import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue, useInView } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import {
  ArrowRight, Target, Zap, Loader2, LogOut, ChevronRight, DollarSign,
  Users, Flame, CheckCircle, Video, Wallet, Search, Filter, Trophy,
  Star, BarChart3, TrendingUp, Hash, Instagram, Youtube, Twitter,
  Plus, Eye, X, Upload, Sparkles, Play, Shield, Clock, Award,
  Globe, Activity, Layers, ChevronDown, Mail, Phone, MapPin,
  FileText, HelpCircle, Lock, Cpu, Bolt
} from 'lucide-react';
import { supabase } from './supabase';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';

const cn = (...i) => twMerge(clsx(i));

// ── SPRING / ANIMATION PRESETS ────────────────────────────────────────────────
const SP = { type: 'spring', stiffness: 360, damping: 30 };
const FADE_UP = {
  hidden: { opacity: 0, y: 32, filter: 'blur(10px)' },
  show:   { opacity: 1, y: 0,  filter: 'blur(0px)',  transition: { ...SP } }
};
const STAGGER = { show: { transition: { staggerChildren: 0.11 } } };

// ── UNSPLASH IMAGE URLS (free, no key needed) ─────────────────────────────────
const IMGS = {
  hero:       'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=1800&q=80',
  creator1:   'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
  creator2:   'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80',
  creator3:   'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&q=80',
  creator4:   'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&q=80',
  creator5:   'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80',
  creator6:   'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80',
  creator7:   'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&q=80',
  brand1:     'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80',
  brand2:     'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80',
  brand3:     'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=600&q=80',
  phone:      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&q=80',
  studio:     'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&q=80',
  collab:     'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80',
  money:      'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=600&q=80',
  gym:        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80',
  hotel:      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80',
  fashion:    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
  tech:       'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80',
};

// ── DUMMY DATA ────────────────────────────────────────────────────────────────
const LIVE_BRIEFS = [
  { id:1, brand:'NOVA Sports',    logo:'⚡', img: IMGS.gym,     category:'FITNESS', budget:'₹92,000',   slots:3, filled:1, deadline:'4h 22m',  reach:'500K+', platforms:['IG','TT'], hot:true,  color:'#FF2D20', brief:'Create a 30–60s reel showing our pre-workout in a gym setting. Raw, authentic energy. No scripts.', deliverable:'Instagram Reel + TikTok', payment:'On verified 500K reach' },
  { id:2, brand:'Lumen Finance',  logo:'💎', img: IMGS.money,   category:'FINTECH', budget:'₹68,000',   slots:5, filled:3, deadline:'11h 05m', reach:'200K+', platforms:['YT','TW'], hot:false, color:'#FFB800', brief:'Explainer on DeFi yields for Gen-Z. Edgy, fast-cut, max 45 seconds.', deliverable:'YouTube Short + Tweet thread', payment:'On verified 200K reach' },
  { id:3, brand:'Crest Hotels',   logo:'🏛️', img: IMGS.hotel,   category:'LUXURY',  budget:'₹1,80,000', slots:2, filled:0, deadline:'1d 3h',   reach:'1M+',   platforms:['IG','YT'], hot:true,  color:'#7C3AED', brief:'Cinematic property tour for our Dubai flagship. Drone + interior shots. 90s max.', deliverable:'Instagram Reel + YouTube', payment:'On verified 1M reach' },
  { id:4, brand:'Pulse Audio',    logo:'🎧', img: IMGS.tech,    category:'TECH',    budget:'₹48,000',   slots:8, filled:5, deadline:'6h 44m',  reach:'100K+', platforms:['TT','IG'], hot:false, color:'#00FFB2', brief:'Unboxing + first impressions of our new ANC headphones. Genuine reactions only.', deliverable:'TikTok + Instagram Reel', payment:'On verified 100K reach' },
  { id:5, brand:'Drift Apparel',  logo:'👕', img: IMGS.fashion, category:'FASHION', budget:'₹75,000',   slots:4, filled:2, deadline:'20h 10m', reach:'300K+', platforms:['IG','TT'], hot:true,  color:'#FF6B35', brief:'Street-style lookbook. 3 outfits, your city, no filters. Raw editorial.', deliverable:'Instagram carousel + Reel', payment:'On verified 300K reach' },
  { id:6, brand:'NeuroStack AI',  logo:'🧠', img: IMGS.brand2,  category:'SAAS',    budget:'₹1,20,000', slots:3, filled:1, deadline:'2d 8h',   reach:'250K+', platforms:['YT','LI'], hot:false, color:'#3B82F6', brief:'Demo our productivity suite for solopreneurs. Show real workflow. 2 mins max.', deliverable:'YouTube video + LinkedIn', payment:'On verified 250K reach' },
];

const LEADERBOARD = [
  { rank:1, name:'Marcus V.',  handle:'@marcusvision', avatar: IMGS.creator1, earnings:'₹24,50,000', reach:'12.4M', deals:47, verified:true,  trend:'+12%', badge:'🔥', up:true },
  { rank:2, name:'Zara K.',    handle:'@zarakontent',  avatar: IMGS.creator2, earnings:'₹16,80,000', reach:'8.1M',  deals:38, verified:true,  trend:'+8%',  badge:'⚡', up:true },
  { rank:3, name:'Dev R.',     handle:'@devreels',     avatar: IMGS.creator3, earnings:'₹14,20,000', reach:'6.7M',  deals:31, verified:true,  trend:'+22%', badge:'🚀', up:true },
  { rank:4, name:'Aiko T.',    handle:'@aikoframes',   avatar: IMGS.creator4, earnings:'₹11,40,000', reach:'5.2M',  deals:28, verified:false, trend:'+5%',  badge:'💎', up:true },
  { rank:5, name:'Leo M.',     handle:'@leomontage',   avatar: IMGS.creator5, earnings:'₹9,80,000',  reach:'4.8M',  deals:24, verified:true,  trend:'-2%',  badge:'🎯', up:false },
  { rank:6, name:'Priya S.',   handle:'@priyastudio',  avatar: IMGS.creator6, earnings:'₹8,20,000',  reach:'3.9M',  deals:21, verified:true,  trend:'+18%', badge:'🌟', up:true },
  { rank:7, name:'Kai W.',     handle:'@kaiwaves',     avatar: IMGS.creator7, earnings:'₹7,40,000',  reach:'3.1M',  deals:19, verified:false, trend:'+31%', badge:'⚡', up:true },
];

const TESTIMONIALS = [
  { name:'Sarah Chen',  role:'Head of Growth @ NOVA Sports',   text:'We filled 3 slots in under 6 minutes. Quality was insane — better than agencies charging 10x more. We now run every campaign on RushHour.', avatar: IMGS.creator2, rating:5 },
  { name:'Marcus V.',   role:'Top Creator · ₹24L earned',      text:'Used to spend weeks chasing brand deals. Now I open RushHour in the morning and have paid work by noon. It completely changed my business model.', avatar: IMGS.creator1, rating:5 },
  { name:'James Park',  role:'CMO @ Drift Apparel',            text:'Brief goes live, slots fill, content delivered — all within 24 hours. Our competitors have no idea what hit them. ROI is 3x what we got from influencer agencies.', avatar: IMGS.creator3, rating:5 },
];

const BRAND_STATS   = [
  { label:'Active Briefs',  value:'3',     icon:Flame,        color:'#FF2D20', delta:'+1 today'     },
  { label:'Total Spent',    value:'₹3.2L', icon:DollarSign,   color:'#FFB800', delta:'This month'   },
  { label:'Slots Filled',   value:'11/14', icon:CheckCircle,  color:'#00FFB2', delta:'78% fill rate'},
  { label:'Total Reach',    value:'4.8M',  icon:Eye,          color:'#7C3AED', delta:'Verified'     },
];
const EDITOR_STATS  = [
  { label:'Slots Claimed',    value:'7',    icon:Zap,          color:'#FFB800', delta:'All-time'   },
  { label:'Total Earned',     value:'₹1.8L',icon:Wallet,       color:'#00FFB2', delta:'Lifetime'   },
  { label:'Avg Reach / Deal', value:'420K', icon:Eye,          color:'#FF2D20', delta:'Verified avg'},
  { label:'Completion Rate',  value:'96%',  icon:CheckCircle,  color:'#3B82F6', delta:'On-time'    },
];
const EDITOR_SUBS   = [
  { brand:'NOVA Sports',   logo:'⚡', status:'PAID',      earned:'₹92,000', reach:'614K',  date:'2 days ago',       color:'#00FFB2' },
  { brand:'Drift Apparel', logo:'👕', status:'PENDING',   earned:'₹75,000', reach:'—',     date:'Submitted 6h ago', color:'#FFB800' },
  { brand:'Lumen Finance', logo:'💎', status:'IN REVIEW', earned:'₹68,000', reach:'230K',  date:'Yesterday',        color:'#3B82F6' },
];

const PLATFORM_ICONS = { IG: Instagram, TT: Zap, YT: Youtube, TW: Twitter, LI: BarChart3, LK: Hash };

const FAQ_ITEMS = [
  { q:'How does payment work?', a:'Brands lock funds in escrow when posting a brief. Once a creator submits and their reach is verified by our protocol, funds are automatically released to their wallet. No chasing invoices.' },
  { q:'How is reach verified?', a:'We integrate directly with platform APIs (Instagram, YouTube, TikTok). After submission, our system pulls real-time analytics to verify the reach milestone was hit before releasing payment.' },
  { q:'What happens if a creator misses the deadline?', a:'If a creator claims a slot and misses the deadline, the slot is automatically freed and the next creator on the waitlist gets it. The brand\'s escrow is fully protected.' },
  { q:'Can brands reject a submission?', a:'Brands review submissions before payment is released. If a submission doesn\'t meet brief requirements, brands can request revisions or flag a dispute — our support team mediates within 24h.' },
  { q:'What are the platform fees?', a:'RushHour takes a 8% platform fee on successful deals. Brands pay this on top of the creator payout. Creators always receive 100% of the stated budget with no deductions.' },
  { q:'Which platforms are supported?', a:'Currently Instagram, TikTok, YouTube, Twitter/X, and LinkedIn. We\'re adding Snapchat and Pinterest in Q2 2025.' },
];

const FEATURES = [
  { icon: Zap,      title: 'Real-Time Slot Racing',   desc: 'Slots open and fill live. The fastest, most qualified creators win. No waiting, no back-and-forth.', color: '#FF2D20' },
  { icon: Shield,   title: 'Escrow-Protected Budgets', desc: 'Brand funds locked in escrow the moment a brief is posted. Creators always get paid. Brands always get content.', color: '#FFB800' },
  { icon: Activity, title: 'Verified Reach Metrics',   desc: 'No fake numbers. We pull directly from platform APIs to verify every reach milestone before releasing payment.', color: '#00FFB2' },
  { icon: Globe,    title: 'Multi-Platform Support',   desc: 'Instagram, TikTok, YouTube, Twitter, LinkedIn — run one brief across multiple platforms simultaneously.', color: '#7C3AED' },
  { icon: Clock,    title: 'Sub-24h Turnaround',       desc: 'Most campaigns are fully created and delivered within 24 hours of posting. Unmatched velocity for brands.', color: '#3B82F6' },
  { icon: Award,    title: 'Creator Reputation Score', desc: 'Every creator builds a verifiable track record — completion rate, avg reach, brand ratings. Quality is transparent.', color: '#FF6B35' },
];

// ── GOOGLE SVG LOGO ───────────────────────────────────────────────────────────
const GoogleLogo = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

// ── BACKGROUND ────────────────────────────────────────────────────────────────
const GlobalBackground = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, -200]);
  const y2 = useTransform(scrollY, [0, 1000], [0, 150]);
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#020203]">
      <motion.div style={{ y: y1 }} className="absolute top-[-20%] left-[-10%] w-[80%] h-[80%] rounded-full bg-[#FF2D20]/7 blur-[180px]" />
      <motion.div style={{ y: y2 }} className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] rounded-full bg-[#FFB800]/5 blur-[160px]" />
      <div className="absolute top-[35%] left-[40%] w-[50%] h-[50%] rounded-full bg-[#7C3AED]/4 blur-[140px]" />
      <div className="absolute inset-0 opacity-[0.1]" style={{ backgroundImage:`linear-gradient(rgba(255,255,255,0.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.035) 1px,transparent 1px)`, backgroundSize:'64px 64px', maskImage:'radial-gradient(ellipse 80% 80% at 50% 40%,black 30%,transparent 100%)' }} />
      <div className="absolute inset-0 opacity-[0.022] pointer-events-none" style={{ backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize:'128px' }} />
    </div>
  );
};

// ── MAGNETIC CURSOR ───────────────────────────────────────────────────────────
const MagneticCursor = () => {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x,{damping:28,stiffness:280}), sy = useSpring(y,{damping:28,stiffness:280});
  useEffect(() => {
    const m = e => { x.set(e.clientX-14); y.set(e.clientY-14); };
    window.addEventListener('mousemove', m);
    return () => window.removeEventListener('mousemove', m);
  }, []);
  return <motion.div style={{left:sx,top:sy}} className="fixed w-7 h-7 rounded-full pointer-events-none z-[9999] mix-blend-difference bg-white hidden lg:block" />;
};

// ── LIVE TICKER ───────────────────────────────────────────────────────────────
const LiveTicker = () => {
  const items = ['NODE_07_CLAIMED_ZEPTO','ESCROW_RELEASED: ₹1,450','LIQUIDITY: 99.8%','LIVE_REACH: 4.2M','NEW_BRIEF: CREST_HOTELS','SLOT_FILLED: NOVA_SPORTS','142 BRIEFS LIVE','₹4.2CR PAID OUT','2,847 CREATORS ONLINE'];
  return (
    <div className="w-full bg-[#FF2D20] py-1.5 overflow-hidden z-[60] relative">
      <motion.div animate={{x:['0%','-50%']}} transition={{duration:25,repeat:Infinity,ease:'linear'}} className="flex whitespace-nowrap">
        {[...items,...items].map((item,i) => <span key={i} className="text-[8px] font-black uppercase tracking-[0.4em] text-black mx-10">• {item}</span>)}
      </motion.div>
    </div>
  );
};

// ── BUTTON ────────────────────────────────────────────────────────────────────
const Button = ({ children, variant='primary', size='md', className, ...props }) => {
  const v = {
    primary:   'bg-gradient-to-r from-[#FF2D20] to-[#FFB800] text-black shadow-[0_0_40px_rgba(255,45,32,0.25)] hover:shadow-[0_0_60px_rgba(255,45,32,0.5)]',
    secondary: 'bg-white/[0.04] border border-white/[0.1] text-white hover:bg-white/[0.08] hover:border-white/20',
    ghost:     'text-white/50 hover:text-white',
    outline:   'border border-white/20 text-white hover:bg-white/5',
  };
  const s = { sm:'px-5 py-2.5 text-[9px]', md:'px-8 py-4 text-[10px]', lg:'px-12 py-5 text-[10px]', xl:'px-16 py-6 text-[11px]' };
  return (
    <motion.button whileHover={{scale:1.04,y:-2}} whileTap={{scale:0.97}}
      className={cn('rounded-2xl font-black uppercase tracking-[0.22em] transition-all flex items-center justify-center gap-2.5 cursor-pointer',v[variant],s[size],className)}
      {...props}>{children}</motion.button>
  );
};

// ── BADGE ─────────────────────────────────────────────────────────────────────
const Badge = ({ children, color='#FF2D20' }) => (
  <span className="px-3 py-1 rounded-full font-black uppercase tracking-widest text-[8px]"
    style={{backgroundColor:`${color}18`,color,border:`1px solid ${color}35`}}>{children}</span>
);

// ── STAT CARD ─────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon:Icon, color, delta, index=0 }) => (
  <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:index*0.08}}
    className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/15 transition-all">
    <div className="flex items-start justify-between mb-4">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{backgroundColor:`${color}15`,border:`1px solid ${color}25`}}>
        <Icon size={18} style={{color}} />
      </div>
      <span className="text-[7px] font-black uppercase tracking-widest text-white/20">{delta}</span>
    </div>
    <div className="font-black text-2xl text-white mb-1">{value}</div>
    <div className="text-[8px] font-black uppercase tracking-widest text-white/30">{label}</div>
  </motion.div>
);

// ── SECTION REVEAL WRAPPER ────────────────────────────────────────────────────
const Reveal = ({ children, className, delay=0 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref} initial={{opacity:0,y:40,filter:'blur(8px)'}}
      animate={inView ? {opacity:1,y:0,filter:'blur(0px)'} : {}}
      transition={{duration:0.7,delay,ease:[0.16,1,0.3,1]}}
      className={className}>
      {children}
    </motion.div>
  );
};

// ── VIDEO TRANSITION CURTAIN ──────────────────────────────────────────────────
const PageTransition = ({ children }) => (
  <motion.div key={Math.random()}
    initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
    transition={{duration:0.35,ease:'easeInOut'}}>
    <motion.div
      initial={{scaleY:1}} animate={{scaleY:0}} exit={{scaleY:1}}
      transition={{duration:0.5,ease:[0.76,0,0.24,1]}}
      style={{originY:'top'}}
      className="fixed inset-0 z-[200] bg-gradient-to-b from-[#FF2D20] to-[#020203] pointer-events-none"
    />
    {children}
  </motion.div>
);

// ── NAVBAR ────────────────────────────────────────────────────────────────────
function Navbar({ user, profile }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);
  const isDash = ['/brand','/editor'].includes(location.pathname);
  const pubLinks  = [['/', 'Markets'], ['/briefs', 'Live Briefs'], ['/leaderboard', 'Leaderboard'], ['/how', 'How It Works'], ['/about', 'About']];
  const brandLinks = [['/', 'Home'], ['/brand', 'Dashboard'], ['/briefs', 'Browse']];
  const editorLinks = [['/', 'Home'], ['/editor', 'Dashboard'], ['/briefs', 'Browse Briefs'], ['/leaderboard', 'Ranks']];
  const links = isDash ? (profile?.role === 'brand' ? brandLinks : editorLinks) : pubLinks;

  return (
    <nav className={cn('fixed top-0 w-full z-50 transition-all duration-500', scrolled||isDash ? 'bg-[#020203]/85 backdrop-blur-3xl border-b border-white/[0.06]' : '')}>
      <LiveTicker />
      <div className="max-w-7xl mx-auto px-5 lg:px-10 h-20 flex items-center justify-between">
        <div onClick={() => navigate('/')} className="cursor-pointer flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF2D20] to-[#FFB800] flex items-center justify-center font-black text-black text-xl shadow-[0_0_20px_rgba(255,45,32,0.35)] group-hover:rotate-12 transition-transform duration-300">R</div>
          <span className="font-bebas text-3xl tracking-[0.1em] text-white mt-0.5">RUSH<span className="text-[#FF2D20]">HOUR</span></span>
        </div>
        <div className="hidden lg:flex items-center gap-1">
          {links.map(([path,label]) => (
            <button key={path} onClick={() => navigate(path)}
              className={cn('px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all',
                location.pathname===path ? 'bg-white/10 text-white' : 'text-white/35 hover:text-white hover:bg-white/5')}>
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {!user ? (
            <Button onClick={() => navigate('/auth')} size="sm">Connect <ArrowRight size={11}/></Button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00FFB2] animate-pulse"/>
                <span className="text-[8px] font-black uppercase tracking-widest text-white/40">{profile?.role||'Node'} Terminal</span>
              </div>
              <button onClick={() => { supabase.auth.signOut(); navigate('/'); }}
                className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/30 hover:text-[#FF2D20] hover:border-[#FF2D20]/30 transition-all">
                <LogOut size={15}/>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

// ── BRANDS MARQUEE ────────────────────────────────────────────────────────────
const BrandsMarquee = () => {
  const brands = [['NOVA Sports','⚡'],['Lumen Finance','💎'],['Crest Hotels','🏛️'],['Pulse Audio','🎧'],['Drift Apparel','👕'],['NeuroStack AI','🧠'],['Axiom Labs','🔬'],['Vanta Media','📡'],['Forge Capital','💰'],['Luminary Co','✨']];
  return (
    <div className="py-6 border-y border-white/[0.05] overflow-hidden relative z-10">
      <div className="absolute inset-0 bg-gradient-to-r from-[#020203] via-transparent to-[#020203] z-10 pointer-events-none"/>
      <motion.div animate={{x:['0%','-50%']}} transition={{duration:22,repeat:Infinity,ease:'linear'}} className="flex gap-0 whitespace-nowrap">
        {[...brands,...brands].map(([b,e],i) => (
          <div key={i} className="flex items-center gap-3 px-8 border-r border-white/[0.05]">
            <span className="text-base">{e}</span>
            <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/15">{b}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

// ── LANDING PAGE ──────────────────────────────────────────────────────────────
const Landing = () => {
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const heroY  = useTransform(scrollY, [0,600], [0,-80]);
  const heroOp = useTransform(scrollY, [0,500], [1,0.2]);
  const imgY   = useTransform(scrollY, [0,600], [0,120]);

  return (
    <PageTransition>
    <div>
      {/* ── HERO ── */}
      <motion.section style={{y:heroY,opacity:heroOp}} className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-28 z-10 overflow-hidden">
        {/* Background hero image with overlay */}
        <motion.div style={{y:imgY}} className="absolute inset-0 z-[-1]">
          <img src={IMGS.studio} alt="" className="w-full h-full object-cover opacity-10"/>
          <div className="absolute inset-0 bg-gradient-to-b from-[#020203]/60 via-[#020203]/30 to-[#020203]"/>
        </motion.div>

        <motion.div initial="hidden" animate="show" variants={STAGGER} className="flex flex-col items-center">
          <motion.div variants={FADE_UP}
            className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#FF2D20]/10 border border-[#FF2D20]/25 mb-10">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00FFB2] animate-pulse"/>
            <span className="text-[#FF2D20] text-[8px] font-black tracking-[0.45em] uppercase">Attention Liquidity Protocol · Live</span>
            <span className="text-[8px] font-black text-white/25 border-l border-white/10 pl-3">142 Briefs Open</span>
          </motion.div>
          <div className="overflow-hidden mb-2">
            <motion.div initial={{y:120,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:0.9,ease:[0.16,1,0.3,1]}}
              className="font-bebas text-[4rem] sm:text-[7rem] md:text-[9.5rem] lg:text-[12rem] leading-[0.82] text-white uppercase tracking-tight">
              Content is King.
            </motion.div>
          </div>
          <div className="overflow-hidden mb-12">
            <motion.div initial={{y:120,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:0.9,delay:0.1,ease:[0.16,1,0.3,1]}}
              className="font-bebas text-[4rem] sm:text-[7rem] md:text-[9.5rem] lg:text-[12rem] leading-[0.82] uppercase tracking-tight"
              style={{backgroundImage:'linear-gradient(120deg,#FF2D20 0%,#FFB800 55%,#FF2D20 100%)',backgroundSize:'200% auto',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>
              Distribution is God.
            </motion.div>
          </div>
          <motion.p variants={FADE_UP} className="max-w-2xl text-white/40 text-lg mb-14 leading-relaxed">
            The high-frequency exchange where brands post briefs, editors race to claim slots,
            and payments are released automatically on verified reach. Zero agencies. Zero waiting.
          </motion.p>
          <motion.div variants={FADE_UP} className="flex flex-col sm:flex-row gap-5 mb-20">
            <Button onClick={() => navigate('/auth')} size="xl">Initialize Terminal <ArrowRight size={15}/></Button>
            <Button variant="secondary" onClick={() => navigate('/briefs')} size="xl">
              <div className="w-1.5 h-1.5 rounded-full bg-[#FF2D20] animate-pulse"/> View Live Briefs
            </Button>
          </motion.div>
          {/* Quick stats */}
          <motion.div variants={FADE_UP} className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl">
            {[{v:'₹4.2Cr+',l:'Total Paid Out',i:DollarSign,c:'#00FFB2'},{v:'2,847',l:'Active Creators',i:Users,c:'#FFB800'},{v:'142',l:'Live Briefs',i:Flame,c:'#FF2D20'},{v:'4 min',l:'Fastest Fill',i:Zap,c:'#7C3AED'}].map(({v,l,i:Icon,c}) => (
              <div key={l} className="flex flex-col items-center gap-2 p-5 rounded-2xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-xl">
                <Icon size={16} style={{color:c}}/>
                <div className="text-xl font-black text-white">{v}</div>
                <div className="text-[7px] font-black uppercase tracking-widest text-white/25">{l}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
        <motion.div animate={{y:[0,10,0]}} transition={{repeat:Infinity,duration:2.5}}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/15">
          <div className="w-px h-10 bg-gradient-to-b from-transparent to-white/15"/>
          <ChevronDown size={16}/>
        </motion.div>
      </motion.section>

      <BrandsMarquee/>

      {/* ── HOW IT WORKS ── */}
      <section className="py-28 px-6 max-w-7xl mx-auto z-10 relative">
        <Reveal className="text-center mb-16">
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FFB800] mb-4 block">The Protocol</span>
          <h2 className="font-bebas text-5xl md:text-8xl text-white leading-none mb-4">TWO SIDES.<br/><span className="text-transparent" style={{WebkitTextStroke:'1px rgba(255,255,255,0.2)'}}>ONE EXCHANGE.</span></h2>
          <p className="text-white/35 max-w-xl mx-auto">No middlemen. No agencies. Just brands with budgets and creators with reach — connected at market speed.</p>
        </Reveal>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Brand side */}
          <Reveal delay={0.1} className="relative rounded-3xl overflow-hidden border border-white/[0.08] group">
            <img src={IMGS.brand3} alt="Brand" className="w-full h-56 object-cover opacity-30 group-hover:opacity-45 transition-all duration-700"/>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#020203]"/>
            <div className="relative p-8 -mt-20">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5" style={{backgroundColor:'#FF2D2015',border:'1px solid #FF2D2025'}}>
                <Target size={26} className="text-[#FF2D20]"/>
              </div>
              <h3 className="font-bebas text-4xl text-white mb-3">For Brands</h3>
              <p className="text-white/40 text-sm mb-7 leading-relaxed">Drop a brief, set a budget, watch top creators compete for your slots. Pay only on verified reach. No agencies, no guesswork.</p>
              <div className="space-y-3 mb-7">
                {['Post brief in 3 minutes','Set slot limits & budget','Watch creators race to fill','Auto-pay on verified reach'].map((s,i) => (
                  <div key={s} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-black flex-shrink-0" style={{backgroundColor:'#FF2D2020',color:'#FF2D20'}}>{i+1}</div>
                    <span className="text-[11px] font-black text-white/55 uppercase tracking-wider">{s}</span>
                  </div>
                ))}
              </div>
              <Button onClick={() => {}} size="sm" className="!from-[#FF2D20] !to-[#FF6B35]">Post a Brief <ArrowRight size={11}/></Button>
            </div>
          </Reveal>
          {/* Editor side */}
          <Reveal delay={0.2} className="relative rounded-3xl overflow-hidden border border-white/[0.08] group">
            <img src={IMGS.collab} alt="Creator" className="w-full h-56 object-cover opacity-30 group-hover:opacity-45 transition-all duration-700"/>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#020203]"/>
            <div className="relative p-8 -mt-20">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5" style={{backgroundColor:'#FFB80015',border:'1px solid #FFB80025'}}>
                <Zap size={26} className="text-[#FFB800]"/>
              </div>
              <h3 className="font-bebas text-4xl text-white mb-3">For Editors</h3>
              <p className="text-white/40 text-sm mb-7 leading-relaxed">Browse live campaigns. Claim a slot before someone else does. Create the content. Wallet auto-credited when reach is hit. Speed is alpha.</p>
              <div className="space-y-3 mb-7">
                {['Browse live briefs in real-time','Claim slot instantly','Submit before deadline','Earn on verified reach'].map((s,i) => (
                  <div key={s} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-black flex-shrink-0" style={{backgroundColor:'#FFB80020',color:'#FFB800'}}>{i+1}</div>
                    <span className="text-[11px] font-black text-white/55 uppercase tracking-wider">{s}</span>
                  </div>
                ))}
              </div>
              <Button onClick={() => {}} size="sm">Browse Briefs <ArrowRight size={11}/></Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FEATURES GRID ── */}
      <section className="py-24 px-6 max-w-7xl mx-auto z-10 relative">
        <Reveal className="text-center mb-16">
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#00FFB2] mb-4 block">Why RushHour</span>
          <h2 className="font-bebas text-5xl md:text-7xl text-white leading-none">BUILT FOR<br/><span className="text-transparent" style={{WebkitTextStroke:'1px rgba(255,255,255,0.2)'}}>VELOCITY</span></h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f,i) => {
            const Icon = f.icon;
            return (
              <Reveal key={f.title} delay={i*0.08}
                className="p-8 rounded-3xl bg-white/[0.025] border border-white/[0.07] hover:border-white/15 transition-all group overflow-hidden relative">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{background:`radial-gradient(circle at 30% 30%,${f.color}08,transparent 70%)`}}/>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5" style={{backgroundColor:`${f.color}15`,border:`1px solid ${f.color}25`}}>
                  <Icon size={22} style={{color:f.color}}/>
                </div>
                <h3 className="font-black text-white text-base mb-2">{f.title}</h3>
                <p className="text-white/35 text-sm leading-relaxed">{f.desc}</p>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ── LIVE BRIEFS PREVIEW ── */}
      <section className="py-24 px-6 max-w-7xl mx-auto z-10 relative">
        <Reveal className="flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FF2D20] mb-3 block flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#FF2D20] animate-pulse inline-block mr-2"/>Live Now</span>
            <h2 className="font-bebas text-5xl md:text-6xl text-white leading-none">OPEN BRIEFS</h2>
          </div>
          <Button variant="secondary" onClick={() => {}} size="sm">View All 142 Briefs <ArrowRight size={11}/></Button>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {LIVE_BRIEFS.slice(0,3).map((b,i) => <BriefCard key={b.id} brief={b} index={i}/>)}
        </div>
      </section>

      {/* ── CREATOR SHOWCASE ── */}
      <section className="py-24 px-6 max-w-7xl mx-auto z-10 relative">
        <Reveal className="text-center mb-16">
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#7C3AED] mb-4 block">Top Earners</span>
          <h2 className="font-bebas text-5xl md:text-7xl text-white leading-none">MEET THE<br/><span className="text-transparent" style={{WebkitTextStroke:'1px rgba(255,255,255,0.2)'}}>NETWORK</span></h2>
          <p className="text-white/30 mt-4 max-w-lg mx-auto">2,847 verified creators currently active. These are this season's top earners.</p>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {LEADERBOARD.map((c,i) => (
            <Reveal key={c.rank} delay={i*0.06}
              className="flex flex-col items-center gap-3 p-5 rounded-2xl bg-white/[0.025] border border-white/[0.07] hover:border-white/20 transition-all text-center group cursor-pointer">
              <div className="relative">
                <img src={c.avatar} alt={c.name} className="w-14 h-14 rounded-2xl object-cover grayscale group-hover:grayscale-0 transition-all duration-500"/>
                <div className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-lg bg-[#020203] border border-white/10 flex items-center justify-center text-xs">{c.badge}</div>
              </div>
              <div>
                <div className="font-black text-white text-xs">{c.name}</div>
                <div className="text-[7px] text-white/30">{c.handle}</div>
              </div>
              <div className="text-[8px] font-black text-[#00FFB2]">{c.earnings}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 px-6 max-w-7xl mx-auto z-10 relative">
        <Reveal className="text-center mb-14">
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#00FFB2] mb-4 block">Social Proof</span>
          <h2 className="font-bebas text-5xl md:text-7xl text-white leading-none">THE MARKET <span className="text-transparent" style={{WebkitTextStroke:'1px rgba(255,255,255,0.2)'}}>SPEAKS</span></h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t,i) => (
            <Reveal key={i} delay={i*0.1}
              className="p-8 rounded-3xl bg-white/[0.025] border border-white/[0.07] hover:border-white/15 transition-all flex flex-col">
              <div className="flex gap-1 mb-5">{Array.from({length:t.rating}).map((_,j) => <Star key={j} size={11} className="text-[#FFB800] fill-[#FFB800]"/>)}</div>
              <p className="text-white/50 text-sm leading-relaxed mb-6 flex-1 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-xl object-cover"/>
                <div>
                  <div className="font-black text-white text-xs">{t.name}</div>
                  <div className="text-[8px] text-white/25 mt-0.5">{t.role}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── NUMBERS SECTION ── */}
      <section className="py-24 px-6 z-10 relative">
        <div className="max-w-7xl mx-auto">
          <div className="relative rounded-[3rem] overflow-hidden border border-white/[0.08] p-16"
            style={{background:'radial-gradient(ellipse at center,rgba(255,45,32,0.06) 0%,transparent 70%)'}}>
            <img src={IMGS.brand1} alt="" className="absolute inset-0 w-full h-full object-cover opacity-[0.04]"/>
            <Reveal className="text-center mb-14 relative z-10">
              <h2 className="font-bebas text-5xl md:text-7xl text-white leading-none">BY THE <span className="text-[#FF2D20]">NUMBERS</span></h2>
            </Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
              {[
                {v:'₹4.2Cr+',l:'Total Paid to Creators',sub:'Since launch'},
                {v:'2,847',l:'Active Creators',sub:'Verified accounts'},
                {v:'89',l:'Brands On Platform',sub:'This month'},
                {v:'4 min',l:'Average Slot Fill Time',sub:'Fastest on record: 47s'},
                {v:'96%',l:'Creator Completion Rate',sub:'On-time delivery'},
                {v:'3.8x',l:'Avg ROI for Brands',sub:'vs traditional agencies'},
                {v:'142',l:'Live Briefs Right Now',sub:'Updated in real-time'},
                {v:'₹3,200',l:'Average Deal Size',sub:'+12% month-over-month'},
              ].map(({v,l,sub}) => (
                <Reveal key={l} className="text-center">
                  <div className="font-bebas text-4xl md:text-5xl text-white mb-1">{v}</div>
                  <div className="text-[10px] font-black text-white/50 uppercase tracking-wider mb-1">{l}</div>
                  <div className="text-[8px] text-white/20 uppercase tracking-widest">{sub}</div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-24 px-6 max-w-4xl mx-auto z-10 relative">
        <Reveal className="text-center mb-14">
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FFB800] mb-4 block">Need Answers</span>
          <h2 className="font-bebas text-5xl md:text-7xl text-white leading-none">FREQUENTLY <span className="text-transparent" style={{WebkitTextStroke:'1px rgba(255,255,255,0.2)'}}>ASKED</span></h2>
        </Reveal>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item,i) => <FAQItem key={i} item={item} index={i}/>)}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-28 px-6 z-10 relative text-center">
        <Reveal className="max-w-3xl mx-auto p-16 rounded-[3rem] border border-white/[0.08] relative overflow-hidden"
          style={{background:'radial-gradient(ellipse at center,rgba(255,45,32,0.08) 0%,transparent 70%)'}}>
          <div className="absolute inset-0 z-0">
            <img src={IMGS.phone} alt="" className="w-full h-full object-cover opacity-[0.04]"/>
          </div>
          <div className="relative z-10">
            <div className="w-3 h-3 rounded-full bg-[#FF2D20] animate-pulse mx-auto mb-6"/>
            <h2 className="font-bebas text-5xl md:text-7xl text-white mb-6 leading-none">
              READY TO MOVE AT<br/>
              <span style={{backgroundImage:'linear-gradient(135deg,#FF2D20,#FFB800)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>MARKET SPEED?</span>
            </h2>
            <p className="text-white/35 mb-10 text-base max-w-lg mx-auto">Join 2,847 creators and 89 brands already exchanging attention at unprecedented velocity. Free to join. Pay only on results.</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Button onClick={() => {window.location.href='/auth'}} size="xl">Initialize Terminal <ArrowRight size={15}/></Button>
              <Button variant="secondary" onClick={() => {window.location.href='/how'}} size="xl">How It Works</Button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── FOOTER ── */}
      <Footer/>
    </div>
    </PageTransition>
  );
};

// ── FAQ ITEM ─────────────────────────────────────────────────────────────────
const FAQItem = ({ item, index }) => {
  const [open, setOpen] = useState(false);
  return (
    <Reveal delay={index*0.05}>
      <div className={cn('rounded-2xl border transition-all overflow-hidden', open ? 'border-[#FF2D20]/30 bg-[#FF2D20]/05' : 'border-white/[0.07] bg-white/[0.02]')}>
        <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-7 py-5 text-left gap-4">
          <span className="font-black text-white text-sm">{item.q}</span>
          <motion.div animate={{rotate: open ? 180 : 0}} transition={{duration:0.3}}>
            <ChevronDown size={16} className={open ? 'text-[#FF2D20]' : 'text-white/30'}/>
          </motion.div>
        </button>
        <AnimatePresence>
          {open && (
            <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} transition={{duration:0.3}}>
              <p className="px-7 pb-6 text-white/45 text-sm leading-relaxed">{item.a}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Reveal>
  );
};

// ── FOOTER ────────────────────────────────────────────────────────────────────
const Footer = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const handleNewsletter = () => {
    if (!email.includes('@')) { toast.error('Enter a valid email'); return; }
    toast.success('You\'re on the list. We\'ll notify you first.', { style:{background:'#0d0d14',border:'1px solid rgba(255,255,255,0.1)',color:'white'} });
    setEmail('');
  };

  const footerLinks = {
    'Platform':    [['Live Briefs','/briefs'],['Leaderboard','/leaderboard'],['How It Works','/how'],['About','/about'],['Pricing','/pricing']],
    'For Brands':  [['Post a Brief','/auth'],['Brand Dashboard','/brand'],['Campaign Analytics','/brand'],['Case Studies','/cases'],['Enterprise','/enterprise']],
    'For Creators':[['Browse Briefs','/briefs'],['Creator Dashboard','/editor'],['Payout Info','/payouts'],['Creator Guide','/guide'],['Community','/discord']],
    'Company':     [['About Us','/about'],['Blog','/blog'],['Careers','/careers'],['Press','/press'],['Contact','/contact']],
  };

  return (
    <footer className="border-t border-white/[0.06] z-10 relative">
      {/* Newsletter strip */}
      <div className="border-b border-white/[0.06] py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="font-bebas text-2xl text-white mb-1">STAY IN THE LOOP</div>
            <p className="text-[10px] text-white/30 uppercase tracking-widest">New briefs, creator drops and platform news — first.</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com"
              className="flex-1 md:w-72 bg-white/[0.04] border border-white/[0.09] rounded-2xl px-5 py-3.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#FF2D20]/40 transition-colors"/>
            <Button onClick={handleNewsletter} size="sm">Subscribe</Button>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-10 mb-16">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF2D20] to-[#FFB800] flex items-center justify-center font-black text-black text-xl">R</div>
              <span className="font-bebas text-2xl text-white">RUSH<span className="text-[#FF2D20]">HOUR</span></span>
            </div>
            <p className="text-white/30 text-sm leading-relaxed mb-6">The high-frequency attention exchange. Brands drop briefs. Editors snipe slots. Real-time payouts on verified reach.</p>
            <div className="flex flex-col gap-2 text-[10px] text-white/25">
              <div className="flex items-center gap-2"><Mail size={12}/> hello@rushhour.io</div>
              <div className="flex items-center gap-2"><MapPin size={12}/> Mumbai, India</div>
            </div>
          </div>
          {/* Link columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <div className="text-[8px] font-black uppercase tracking-[0.35em] text-white/30 mb-5">{heading}</div>
              <div className="space-y-3">
                {links.map(([label, path]) => (
                  <button key={label} onClick={() => navigate(path)}
                    className="block text-[11px] text-white/40 hover:text-white transition-colors text-left">{label}</button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/[0.06]">
          <p className="text-[8px] font-black uppercase tracking-[0.35em] text-white/15">© 2025 RushHour Technologies Pvt Ltd · CIN: U72900MH2024PTC123456</p>
          <div className="flex gap-6">
            {[['Terms of Service','/terms'],['Privacy Policy','/privacy'],['Cookie Policy','/cookies'],['Refund Policy','/refunds']].map(([label, path]) => (
              <button key={label} onClick={() => navigate(path)}
                className="text-[8px] font-black uppercase tracking-wider text-white/20 hover:text-white/60 transition-colors">{label}</button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

// ── AUTH PAGE ─────────────────────────────────────────────────────────────────
const AuthPage = ({ user, profile }) => {
  const navigate = useNavigate();
  const [role, setRole] = useState('editor');
  const [loading, setLoading] = useState(false);
  useEffect(() => { if (user && profile) navigate(`/${profile.role}`); }, [user, profile]);

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` }
    });
    if (error) { toast.error(error.message); setLoading(false); }
  };

  return (
    <PageTransition>
    <div className="min-h-screen flex items-center justify-center px-6 pt-28 pb-20 z-10 relative">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        {/* Left info panel */}
        <div className="hidden lg:block">
          <div className="mb-8">
            <div className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FF2D20] mb-4">Join the Exchange</div>
            <h2 className="font-bebas text-6xl text-white leading-none mb-4">ACCESS<br/>TERMINAL</h2>
            <p className="text-white/35 leading-relaxed">Connect your Google account, choose your role, and start exchanging attention at market speed.</p>
          </div>
          <div className="space-y-4 mb-8">
            {[
              {icon:Shield, label:'Escrow-protected payments', sub:'Funds locked until reach verified'},
              {icon:Zap,    label:'Real-time brief matching',  sub:'142 briefs open right now'},
              {icon:Award,  label:'Verified creator profiles', sub:'Reputation scores on every deal'},
            ].map(({icon:Icon,label,sub}) => (
              <div key={label} className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                <div className="w-10 h-10 rounded-xl bg-[#FF2D20]/15 border border-[#FF2D20]/25 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-[#FF2D20]"/>
                </div>
                <div>
                  <div className="font-black text-white text-xs">{label}</div>
                  <div className="text-[8px] text-white/30 mt-0.5">{sub}</div>
                </div>
              </div>
            ))}
          </div>
          {/* Creator avatars */}
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {[IMGS.creator1,IMGS.creator2,IMGS.creator3,IMGS.creator4].map((src,i) => (
                <img key={i} src={src} alt="" className="w-9 h-9 rounded-xl object-cover border-2 border-[#020203]"/>
              ))}
            </div>
            <div>
              <div className="font-black text-white text-xs">2,847 creators online</div>
              <div className="text-[8px] text-white/30">Join them today</div>
            </div>
          </div>
        </div>

        {/* Right auth card */}
        <motion.div initial={{opacity:0,scale:0.96,y:20}} animate={{opacity:1,scale:1,y:0}} transition={{...SP}}
          className="relative rounded-[2.5rem] overflow-hidden border border-white/[0.1] backdrop-blur-3xl"
          style={{background:'linear-gradient(135deg,rgba(255,255,255,0.04) 0%,rgba(255,255,255,0.01) 100%)'}}>
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"/>
          <div className="p-10">
            <div className="text-center mb-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF2D20] to-[#FFB800] flex items-center justify-center font-black text-black text-3xl mx-auto mb-5 shadow-[0_0_30px_rgba(255,45,32,0.4)]">R</div>
              <h2 className="font-bebas text-4xl text-white mb-2">Access Terminal</h2>
              <p className="text-white/25 text-[9px] font-black uppercase tracking-[0.35em]">Select your node type</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {[
                {id:'brand', icon:Target, label:'Brand Node', sub:'Post briefs & source talent', color:'#FF2D20'},
                {id:'editor',icon:Zap,    label:'Editor Node', sub:'Claim slots & get paid',     color:'#FFB800'},
              ].map(({id,icon:Icon,label,sub,color}) => (
                <motion.button key={id} whileHover={{scale:1.03}} whileTap={{scale:0.97}}
                  onClick={() => setRole(id)}
                  className={cn('p-6 rounded-2xl border transition-all text-left', role===id ? '' : 'border-white/[0.06] opacity-45 hover:opacity-70')}
                  style={role===id ? {backgroundColor:`${color}10`,borderColor:`${color}35`,border:`1px solid ${color}35`} : {}}>
                  <Icon size={24} style={{color}} className="mb-3"/>
                  <div className="font-black text-white text-xs mb-1">{label}</div>
                  <div className="text-[8px] text-white/35 leading-relaxed">{sub}</div>
                </motion.button>
              ))}
            </div>

            {/* Google button with logo */}
            <motion.button
              onClick={handleLogin}
              disabled={loading}
              whileHover={{scale:1.02,y:-1}} whileTap={{scale:0.98}}
              className="w-full flex items-center justify-center gap-3 bg-white text-gray-800 rounded-2xl py-4 font-bold text-sm hover:bg-gray-50 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.3)] mb-4 disabled:opacity-60"
            >
              {loading ? <Loader2 size={18} className="animate-spin text-gray-600"/> : <><GoogleLogo/><span>Continue with Google</span></>}
            </motion.button>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-white/[0.07]"/>
              <span className="text-[8px] font-black uppercase tracking-widest text-white/20">Secure · Encrypted · Private</span>
              <div className="flex-1 h-px bg-white/[0.07]"/>
            </div>

            <div className="flex items-center justify-center gap-4 text-[8px] text-white/20 font-black uppercase tracking-wider">
              <div className="flex items-center gap-1.5"><Lock size={9}/> Bank-grade security</div>
              <div className="flex items-center gap-1.5"><Shield size={9}/> No card required</div>
            </div>

            <p className="text-center text-[8px] text-white/15 mt-5 leading-relaxed">
              By continuing you agree to our{' '}
              <button onClick={() => window.location.href='/terms'} className="text-white/35 hover:text-white underline transition-colors">Terms of Service</button>
              {' & '}
              <button onClick={() => window.location.href='/privacy'} className="text-white/35 hover:text-white underline transition-colors">Privacy Policy</button>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
    </PageTransition>
  );
};

// ── BRIEF CARD ────────────────────────────────────────────────────────────────
const BriefCard = ({ brief, index, onClaim }) => {
  const [expanded, setExpanded] = useState(false);
  const fillPct = (brief.filled / brief.slots) * 100;
  const slotsLeft = brief.slots - brief.filled;
  const isUrgent = brief.deadline.includes('h') && parseInt(brief.deadline) <= 6;

  return (
    <motion.div
      initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{delay:index*0.07}}
      whileHover={{y:-4}}
      className="relative rounded-3xl bg-white/[0.025] border border-white/[0.07] overflow-hidden group transition-all"
      style={{boxShadow:expanded?`0 0 50px ${brief.color}12`:''}}>
      {/* Brand image */}
      <div className="relative h-32 overflow-hidden">
        <img src={brief.img} alt={brief.brand} className="w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-all duration-700 scale-105 group-hover:scale-100"/>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#020203]"/>
        {brief.hot && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#FF2D20]/20 border border-[#FF2D20]/30 backdrop-blur-xl">
            <Flame size={9} className="text-[#FF2D20]"/>
            <span className="text-[7px] font-black text-[#FF2D20] uppercase tracking-wider">HOT</span>
          </div>
        )}
        <div className="absolute bottom-3 left-4 flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{backgroundColor:`${brief.color}20`,border:`1px solid ${brief.color}35`,backdropFilter:'blur(8px)'}}>
            {brief.logo}
          </div>
          <div>
            <div className="font-black text-white text-xs">{brief.brand}</div>
            <Badge color={brief.color}>{brief.category}</Badge>
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[{label:'Budget',val:brief.budget},{label:'Reach',val:brief.reach},{label:'Closes',val:brief.deadline,urgent:isUrgent}].map(({label,val,urgent}) => (
            <div key={label} className="text-center p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <div className={cn('text-xs font-black',urgent?'text-[#FF2D20]':'text-white')}>{val}</div>
              <div className="text-[7px] text-white/25 uppercase tracking-wider mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        <div className="mb-4">
          <div className="flex justify-between mb-1.5">
            <span className="text-[7px] font-black uppercase tracking-wider text-white/30">Slots Filled</span>
            <span className="text-[8px] font-black text-white">{brief.filled}/{brief.slots}</span>
          </div>
          <div className="h-1 rounded-full bg-white/[0.05] overflow-hidden">
            <motion.div initial={{width:0}} animate={{width:`${fillPct}%`}} transition={{duration:1.2,delay:index*0.1,ease:'easeOut'}}
              className="h-full rounded-full" style={{backgroundColor:brief.color}}/>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {brief.platforms.map(p => { const Icon=PLATFORM_ICONS[p]||Hash; return (
              <div key={p} className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
                <Icon size={9} className="text-white/30"/>
              </div>
            );})}
          </div>
          <Button size="sm" onClick={e => {e.stopPropagation(); onClaim&&onClaim(brief);}} className={slotsLeft===0?'opacity-50':''}>
            {slotsLeft>0?`Claim (${slotsLeft})`:'Waitlist'} <ChevronRight size={9}/>
          </Button>
        </div>

        {/* Expandable brief */}
        <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center justify-center gap-2 mt-3 text-white/25 hover:text-white/60 transition-colors">
          <span className="text-[8px] font-black uppercase tracking-widest">{expanded?'Hide':'View'} Brief</span>
          <motion.div animate={{rotate:expanded?180:0}} transition={{duration:0.3}}><ChevronDown size={11}/></motion.div>
        </button>
        <AnimatePresence>
          {expanded && (
            <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} transition={{duration:0.3}} className="overflow-hidden">
              <div className="mt-4 pt-4 border-t border-white/[0.07] space-y-3">
                <p className="text-[11px] text-white/45 leading-relaxed italic">"{brief.brief}"</p>
                <div className="flex flex-wrap gap-2">
                  <div className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.07]">
                    <span className="text-[8px] font-black text-white/35">Deliverable: </span>
                    <span className="text-[8px] font-black text-white/65">{brief.deliverable}</span>
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.07]">
                    <span className="text-[8px] font-black text-white/35">Paid when: </span>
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

// ── LIVE BRIEFS PAGE ──────────────────────────────────────────────────────────
const LiveBriefs = () => {
  const [filter, setFilter] = useState('ALL');
  const categories = ['ALL','FITNESS','FINTECH','LUXURY','TECH','FASHION','SAAS'];
  const filtered = filter==='ALL' ? LIVE_BRIEFS : LIVE_BRIEFS.filter(b => b.category===filter);
  const handleClaim = brief => toast.success(`Slot claimed for ${brief.brand}! Check your dashboard.`,{style:{background:'#0d0d14',border:'1px solid rgba(255,255,255,0.1)',color:'white'}});

  return (
    <PageTransition>
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-7xl mx-auto z-10 relative">
      <motion.div initial="hidden" animate="show" variants={STAGGER} className="mb-14">
        <motion.div variants={FADE_UP} className="flex items-center gap-3 mb-4">
          <div className="w-1.5 h-1.5 rounded-full bg-[#FF2D20] animate-pulse"/>
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FF2D20]">Real-time Exchange</span>
        </motion.div>
        <motion.h1 variants={FADE_UP} className="font-bebas text-6xl md:text-8xl text-white leading-none mb-4">
          LIVE <span className="text-transparent" style={{WebkitTextStroke:'1px rgba(255,255,255,0.25)'}}>BRIEFS</span>
        </motion.h1>
        <motion.p variants={FADE_UP} className="text-white/30 text-base max-w-xl">Campaigns close fast. Slots go to the first to claim. Click any brief to see full details.</motion.p>
      </motion.div>

      <div className="flex gap-2 mb-8 flex-wrap">
        {categories.map(c => (
          <button key={c} onClick={() => setFilter(c)}
            className={cn('px-5 py-2.5 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all',
              filter===c?'bg-[#FF2D20] text-black':'bg-white/[0.04] text-white/35 border border-white/[0.08] hover:text-white hover:border-white/15')}>
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((b,i) => <BriefCard key={b.id} brief={b} index={i} onClaim={handleClaim}/>)}
      </div>
    </div>
    </PageTransition>
  );
};

// ── LEADERBOARD PAGE ──────────────────────────────────────────────────────────
const LeaderboardPage = () => (
  <PageTransition>
  <div className="min-h-screen pt-32 pb-20 px-6 max-w-5xl mx-auto z-10 relative">
    <motion.div initial="hidden" animate="show" variants={STAGGER} className="mb-14">
      <motion.div variants={FADE_UP} className="flex items-center gap-3 mb-4">
        <Trophy size={13} className="text-[#FFB800]"/>
        <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FFB800]">Season 3 · Q1 2025</span>
      </motion.div>
      <motion.h1 variants={FADE_UP} className="font-bebas text-6xl md:text-8xl text-white leading-none mb-4">
        CREATOR <span className="text-transparent" style={{WebkitTextStroke:'1px rgba(255,255,255,0.25)'}}>RANKS</span>
      </motion.h1>
      <motion.p variants={FADE_UP} className="text-white/30 text-base">Top earners this season. Ranked by verified deal volume and total reach generated.</motion.p>
    </motion.div>

    {/* Podium */}
    <div className="grid grid-cols-3 gap-4 mb-8">
      {[LEADERBOARD[1],LEADERBOARD[0],LEADERBOARD[2]].map((c,i) => {
        const colors=['#C0C0C0','#FFB800','#CD7F32'];
        const heights=['py-6','py-10','py-6'];
        return (
          <motion.div key={c.rank} initial={{opacity:0,y:40}} animate={{opacity:1,y:0}} transition={{delay:i*0.1}}
            className={cn('relative rounded-3xl bg-white/[0.03] border border-white/[0.07] p-6 text-center overflow-hidden group',heights[i])}
            style={{boxShadow:`0 0 40px ${colors[i]}0a`}}>
            <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
              <img src={c.avatar} alt="" className="w-full h-full object-cover"/>
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#020203]"/>
            </div>
            <div className="relative z-10">
              <div className="text-2xl mb-2">{c.badge}</div>
              <img src={c.avatar} alt={c.name} className="w-14 h-14 rounded-2xl mx-auto mb-3 object-cover border-2" style={{borderColor:colors[i]}}/>
              <div className="font-black text-white text-xs mb-0.5">{c.name}</div>
              <div className="text-[8px] text-white/25 mb-3">{c.handle}</div>
              <div className="font-black text-sm" style={{color:colors[i]}}>{c.earnings}</div>
              <div className="text-[7px] text-white/20 uppercase tracking-wider">earned</div>
            </div>
            <div className="absolute top-3 left-1/2 -translate-x-1/2 text-[8px] font-black" style={{color:colors[i]}}>#{c.rank}</div>
          </motion.div>
        );
      })}
    </div>

    {/* Table */}
    <div className="rounded-3xl bg-white/[0.02] border border-white/[0.07] overflow-hidden">
      <div className="grid grid-cols-12 px-6 py-3 border-b border-white/[0.05]">
        {[['#',1],['Creator',4],['Deals',1],['Reach',2],['Earnings',2],['Trend',2]].map(([h,span]) => (
          <div key={h} className={`col-span-${span} text-[7px] font-black uppercase tracking-[0.3em] text-white/20`}>{h}</div>
        ))}
      </div>
      {LEADERBOARD.map((c,i) => (
        <motion.div key={c.rank} initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} transition={{delay:i*0.05}}
          whileHover={{backgroundColor:'rgba(255,255,255,0.015)'}}
          className="grid grid-cols-12 px-6 py-4 border-b border-white/[0.04] items-center transition-colors">
          <div className="col-span-1 text-[10px] font-black text-white/25">#{c.rank}</div>
          <div className="col-span-4 flex items-center gap-3">
            <img src={c.avatar} alt={c.name} className="w-9 h-9 rounded-xl object-cover"/>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-white">{c.name}</span>
                {c.verified && <CheckCircle size={9} className="text-[#00FFB2]"/>}
              </div>
              <div className="text-[8px] text-white/25">{c.handle}</div>
            </div>
          </div>
          <div className="col-span-1 text-xs font-black text-white/50">{c.deals}</div>
          <div className="col-span-2 text-xs font-black text-white/50">{c.reach}</div>
          <div className="col-span-2 text-sm font-black text-white">{c.earnings}</div>
          <div className="col-span-2"><span className={cn('text-[9px] font-black',c.up?'text-[#00FFB2]':'text-[#FF2D20]')}>{c.trend}</span></div>
        </motion.div>
      ))}
    </div>
  </div>
  </PageTransition>
);

// ── HOW IT WORKS PAGE ─────────────────────────────────────────────────────────
const HowItWorks = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState('brand');
  const steps = tab==='brand'
    ? [{step:'01',title:'Drop Your Brief',desc:'Define your campaign, budget, platform targets, and deadline. 3 minutes flat. No jargon, no agency meetings.',icon:Target},
       {step:'02',title:'Set Slot Limits',desc:'Control scarcity. 2 slots or 20 — you decide exactly how many creators can lock in to your campaign.',icon:Filter},
       {step:'03',title:'Watch Creators Compete',desc:'Top editors race to claim your slots in real-time. You get notified as talent locks in. The best move fast.',icon:Zap},
       {step:'04',title:'Approve & Pay on Reach',desc:'Review submissions. Payment auto-releases from escrow when our protocol verifies the reach milestone is hit.',icon:CheckCircle}]
    : [{step:'01',title:'Browse Live Briefs',desc:'See every open campaign right now. Filter by platform, payout size, category, and deadline. All transparent.',icon:Search},
       {step:'02',title:'Snipe a Slot',desc:'Claim your spot before someone else does. Slots fill in minutes on hot briefs. Speed is your competitive advantage.',icon:Flame},
       {step:'03',title:'Create & Submit',desc:'Make your content exactly as briefed. Upload your deliverable through your dashboard before the deadline.',icon:Video},
       {step:'04',title:'Wallet Auto-Credited',desc:'Hit the reach milestone and payment drops automatically. No invoices. No waiting. No chasing.',icon:Wallet}];

  return (
    <PageTransition>
    <div className="min-h-screen pt-32 pb-20 px-6 z-10 relative">
      <div className="max-w-5xl mx-auto">
        <motion.div initial="hidden" animate="show" variants={STAGGER} className="mb-16 text-center">
          <motion.h1 variants={FADE_UP} className="font-bebas text-6xl md:text-8xl text-white leading-none mb-4">
            HOW IT <span className="text-transparent" style={{WebkitTextStroke:'1px rgba(255,255,255,0.25)'}}>WORKS</span>
          </motion.h1>
          <motion.p variants={FADE_UP} className="text-white/30 text-base">Two sides. One exchange. Zero bullshit. Here's exactly what happens when you join.</motion.p>
        </motion.div>

        <div className="flex gap-4 justify-center mb-14">
          {[['brand',"🎯 I'm a Brand"],['editor',"⚡ I'm an Editor"]].map(([id,label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={cn('px-8 py-3.5 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all',
                tab===id?'bg-gradient-to-r from-[#FF2D20] to-[#FFB800] text-black':'bg-white/[0.04] border border-white/10 text-white/40 hover:text-white')}>
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-16">
          {steps.map((step,i) => {
            const Icon=step.icon;
            return (
              <motion.div key={step.step} initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{delay:i*0.1}}
                className="relative p-8 rounded-3xl bg-white/[0.025] border border-white/[0.07] hover:border-white/15 transition-all overflow-hidden">
                <div className="absolute top-5 right-6 font-bebas text-8xl text-white/[0.025] leading-none select-none">{step.step}</div>
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF2D20]/15 to-[#FFB800]/15 border border-white/10 flex items-center justify-center mb-5">
                  <Icon size={20} className="text-white/60"/>
                </div>
                <h3 className="font-bebas text-3xl text-white mb-2">{step.title}</h3>
                <p className="text-white/35 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            );
          })}
        </div>

        {/* FAQ inline */}
        <div className="mb-14">
          <h2 className="font-bebas text-4xl text-white mb-8 text-center">COMMON QUESTIONS</h2>
          <div className="space-y-3">
            {FAQ_ITEMS.slice(0,4).map((item,i) => <FAQItem key={i} item={item} index={i}/>)}
          </div>
        </div>

        <div className="text-center">
          <Button onClick={() => navigate('/auth')} size="xl">Get Started Now — It's Free <ArrowRight size={15}/></Button>
        </div>
      </div>
    </div>
    </PageTransition>
  );
};

// ── ABOUT PAGE ────────────────────────────────────────────────────────────────
const AboutPage = () => (
  <PageTransition>
  <div className="min-h-screen pt-32 pb-20 px-6 max-w-5xl mx-auto z-10 relative">
    <Reveal className="text-center mb-20">
      <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FF2D20] mb-4 block">Our Story</span>
      <h1 className="font-bebas text-6xl md:text-9xl text-white leading-none mb-6">ABOUT<br/><span className="text-[#FF2D20]">RUSHHOUR</span></h1>
      <p className="text-white/40 text-lg max-w-2xl mx-auto leading-relaxed">We built RushHour because the creator economy was broken. Great brands couldn't find great talent fast enough. Great creators were stuck chasing brand deals for weeks. We fixed it.</p>
    </Reveal>

    {/* Story */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center mb-24">
      <Reveal>
        <div className="rounded-3xl overflow-hidden">
          <img src={IMGS.collab} alt="Team" className="w-full h-72 object-cover opacity-70"/>
        </div>
      </Reveal>
      <Reveal delay={0.15}>
        <h2 className="font-bebas text-4xl text-white mb-5">THE PROBLEM WE SOLVED</h2>
        <p className="text-white/40 text-sm leading-relaxed mb-5">Traditional brand-creator partnerships were stuck in the dark ages. Brands sent emails. Weeks passed. Agencies took 30–40% cuts. By the time content was live, the moment had passed.</p>
        <p className="text-white/40 text-sm leading-relaxed mb-5">We built a real-time exchange — like a stock market for attention. Brands post, creators compete, content ships, payments clear. All within 24 hours. All verified. All fair.</p>
        <div className="flex gap-6 mt-8">
          {[{v:'2024',l:'Founded'},{ v:'Mumbai',l:'HQ'},{v:'Series A',l:'Funded'}].map(({v,l}) => (
            <div key={l}>
              <div className="font-bebas text-2xl text-[#FF2D20]">{v}</div>
              <div className="text-[8px] text-white/30 uppercase tracking-widest">{l}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </div>

    {/* Values */}
    <Reveal className="text-center mb-10">
      <h2 className="font-bebas text-5xl text-white">OUR VALUES</h2>
    </Reveal>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-20">
      {[
        {icon:Zap,   color:'#FF2D20', title:'Velocity First',  desc:'Every feature we build is designed to remove friction and increase speed. Time is the one thing nobody gets back.'},
        {icon:Shield,color:'#FFB800', title:'Creator First',   desc:'Creators are the engine of this platform. Every policy, every feature, every payment flow is designed to protect and empower them.'},
        {icon:Globe, color:'#00FFB2', title:'Radical Transparency', desc:'No hidden fees. No surprise deductions. Verified reach data. Everything is visible to everyone on every deal.'},
      ].map(({icon:Icon,color,title,desc}) => (
        <Reveal key={title} className="p-8 rounded-3xl bg-white/[0.025] border border-white/[0.07] text-center">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-5" style={{backgroundColor:`${color}15`,border:`1px solid ${color}25`}}>
            <Icon size={22} style={{color}}/>
          </div>
          <h3 className="font-black text-white text-base mb-3">{title}</h3>
          <p className="text-white/35 text-sm leading-relaxed">{desc}</p>
        </Reveal>
      ))}
    </div>
  </div>
  </PageTransition>
);

// ── SIMPLE CONTENT PAGES ──────────────────────────────────────────────────────
const SimplePage = ({ title, content }) => (
  <PageTransition>
  <div className="min-h-screen pt-32 pb-20 px-6 max-w-3xl mx-auto z-10 relative">
    <Reveal className="mb-12">
      <h1 className="font-bebas text-6xl md:text-8xl text-white leading-none">{title}</h1>
      <p className="text-white/30 mt-2 text-sm">Last updated: January 1, 2025</p>
    </Reveal>
    <div className="space-y-8">
      {content.map((section, i) => (
        <Reveal key={i} delay={i * 0.05} className="p-8 rounded-3xl bg-white/[0.025] border border-white/[0.07]">
          <h3 className="font-black text-white text-base mb-3">{section.heading}</h3>
          <p className="text-white/40 text-sm leading-relaxed">{section.body}</p>
        </Reveal>
      ))}
    </div>
  </div>
  </PageTransition>
);

const TERMS_CONTENT = [
  { heading: '1. Acceptance of Terms', body: 'By accessing RushHour, you agree to these Terms of Service. If you disagree, please do not use the platform. These terms apply to all users including brands, creators, and visitors.' },
  { heading: '2. Platform Description', body: 'RushHour is a marketplace connecting brands (who post content briefs) with creators (who claim slots and produce content). We are a neutral intermediary and escrow agent.' },
  { heading: '3. Escrow & Payments', body: 'Brand funds are held in escrow from the time of brief posting. Funds are released to creators only upon verified reach metrics. RushHour charges an 8% platform fee on successful deals, borne by the brand.' },
  { heading: '4. Creator Obligations', body: 'Creators must submit original content meeting brief requirements before stated deadlines. Content must not infringe third-party rights. Creators are responsible for disclosing paid partnerships per applicable laws.' },
  { heading: '5. Brand Obligations', body: 'Brands must provide accurate brief descriptions and ensure their products/services are legal. Brands may not use submitted content beyond the agreed platform scope without separate written agreement.' },
  { heading: '6. Dispute Resolution', body: 'Disputes are first mediated by RushHour support within 48 hours. Unresolved disputes are subject to binding arbitration in Mumbai, Maharashtra under Indian Arbitration and Conciliation Act, 1996.' },
  { heading: '7. Limitation of Liability', body: 'RushHour is not liable for indirect, incidental, or consequential damages. Our maximum liability is limited to the platform fees collected in the preceding 30 days.' },
];

const PRIVACY_CONTENT = [
  { heading: 'Information We Collect', body: 'We collect account information (name, email via Google OAuth), usage data, content submitted through the platform, and reach analytics pulled from connected social accounts via official platform APIs.' },
  { heading: 'How We Use Information', body: 'Data is used to operate the platform, verify reach metrics, process payments, resolve disputes, and improve our services. We do not sell your personal data to third parties.' },
  { heading: 'Data Sharing', body: 'Brands see creator handles and verified reach metrics. Creators see brand brief details and budget. Neither party sees the other\'s financial account details. Aggregated, anonymized data may be used for platform analytics.' },
  { heading: 'Data Retention', body: 'Account data is retained while your account is active. You may request deletion at any time by contacting privacy@rushhour.io. Transactional records are retained for 7 years per Indian financial regulations.' },
  { heading: 'Security', body: 'We use industry-standard encryption (AES-256 at rest, TLS 1.3 in transit). Payment processing is handled by licensed PSPs. We perform regular security audits and penetration testing.' },
  { heading: 'Your Rights', body: 'You have the right to access, correct, export, and delete your personal data. Contact privacy@rushhour.io for any data requests. We will respond within 30 days.' },
];

// ── BRAND DASHBOARD ───────────────────────────────────────────────────────────
const BrandDash = ({ user, profile }) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title:'', budget:'', slots:'', deadline:'', reach:'', brief:'' });

  const handlePost = () => {
    if (!form.title||!form.budget) { toast.error('Fill in required fields'); return; }
    toast.success('Brief posted! Creators are already being notified.');
    setShowModal(false);
    setForm({ title:'', budget:'', slots:'', deadline:'', reach:'', brief:'' });
  };

  return (
    <PageTransition>
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-7xl mx-auto z-10 relative">
      <motion.div initial="hidden" animate="show" variants={STAGGER} className="mb-12">
        <motion.div variants={FADE_UP} className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#00FFB2] animate-pulse"/>
              <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#00FFB2]">Brand Terminal · Active</span>
            </div>
            <h1 className="font-bebas text-5xl md:text-7xl text-white leading-none">
              Welcome, <span className="text-[#FF2D20]">{profile?.full_name?.split(' ')[0]||user?.email?.split('@')[0]||'Brand'}</span>
            </h1>
          </div>
          <Button onClick={() => setShowModal(true)} size="md"><Plus size={14}/> Post New Brief</Button>
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {BRAND_STATS.map((s,i) => <StatCard key={s.label} {...s} index={i}/>)}
      </div>

      <div className="mb-12">
        <h2 className="font-bebas text-3xl text-white mb-6">YOUR ACTIVE BRIEFS</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {LIVE_BRIEFS.slice(0,3).map((b,i) => <BriefCard key={b.id} brief={b} index={i}/>)}
        </div>
      </div>

      <div>
        <h2 className="font-bebas text-3xl text-white mb-6">RECENT ACTIVITY</h2>
        <div className="rounded-3xl bg-white/[0.02] border border-white/[0.07] overflow-hidden">
          {[
            {action:'Slot claimed',      detail:'Marcus V. claimed slot #2 on NOVA Sports brief',      time:'12 min ago', color:'#00FFB2', icon:CheckCircle},
            {action:'Content submitted', detail:'Zara K. submitted for Drift Apparel campaign',         time:'1h ago',     color:'#FFB800', icon:Upload},
            {action:'Reach verified',    detail:'Dev R. hit 614K reach — ₹92,000 released to wallet',   time:'3h ago',     color:'#00FFB2', icon:TrendingUp},
            {action:'Brief filled',      detail:'All 3 slots filled for Lumen Finance brief',           time:'5h ago',     color:'#FF2D20', icon:Flame},
          ].map((a,i) => {
            const Icon=a.icon;
            return (
              <motion.div key={i} initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} transition={{delay:i*0.07}}
                className="flex items-center gap-4 px-6 py-4 border-b border-white/[0.04] hover:bg-white/[0.015] transition-colors">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{backgroundColor:`${a.color}15`,border:`1px solid ${a.color}25`}}>
                  <Icon size={14} style={{color:a.color}}/>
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

      {/* New Brief Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/75 backdrop-blur-xl"
            onClick={e => { if(e.target===e.currentTarget) setShowModal(false); }}>
            <motion.div initial={{scale:0.95,y:20}} animate={{scale:1,y:0}} exit={{scale:0.95,y:20}}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] border border-white/[0.1] relative"
              style={{background:'linear-gradient(135deg,rgba(10,10,15,0.98) 0%,rgba(5,5,8,0.99) 100%)'}}>
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"/>
              <div className="p-10">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-bebas text-4xl text-white">Post New Brief</h3>
                  <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-white/5 text-white/30 hover:text-white transition-colors"><X size={18}/></button>
                </div>
                <div className="space-y-4">
                  {[
                    {key:'title',   label:'Campaign Title',          placeholder:'e.g. NOVA Sports Pre-Workout Launch'},
                    {key:'budget',  label:'Total Budget (₹)',        placeholder:'e.g. 90000'},
                    {key:'slots',   label:'Number of Creator Slots', placeholder:'e.g. 3'},
                    {key:'deadline',label:'Deadline for Submissions', placeholder:'e.g. 24h, 3 days'},
                    {key:'reach',   label:'Minimum Reach Required',  placeholder:'e.g. 500K, 1M'},
                  ].map(({key,label,placeholder}) => (
                    <div key={key}>
                      <label className="text-[9px] font-black uppercase tracking-widest text-white/35 mb-1.5 block">{label}</label>
                      <input value={form[key]} onChange={e => setForm(p => ({...p,[key]:e.target.value}))} placeholder={placeholder}
                        className="w-full bg-white/[0.04] border border-white/[0.09] rounded-2xl px-5 py-4 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#FF2D20]/40 transition-colors"/>
                    </div>
                  ))}
                  <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-white/35 mb-1.5 block">Brief Description</label>
                    <textarea value={form.brief} onChange={e => setForm(p => ({...p,brief:e.target.value}))}
                      placeholder="Describe exactly what you need. Be specific — clearer briefs attract better creators and fill faster."
                      rows={4} className="w-full bg-white/[0.04] border border-white/[0.09] rounded-2xl px-5 py-4 text-white text-sm placeholder-white/20 focus:outline-none focus:border-[#FF2D20]/40 transition-colors resize-none"/>
                  </div>
                </div>
                <div className="flex gap-4 mt-8">
                  <Button variant="secondary" onClick={() => setShowModal(false)} size="md" className="flex-1">Cancel</Button>
                  <Button onClick={handlePost} size="md" className="flex-1">Post Brief <Sparkles size={13}/></Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </PageTransition>
  );
};

// ── EDITOR DASHBOARD ──────────────────────────────────────────────────────────
const EditorDash = ({ user, profile }) => {
  const [activeTab, setActiveTab] = useState('browse');

  return (
    <PageTransition>
    <div className="min-h-screen pt-32 pb-20 px-6 max-w-7xl mx-auto z-10 relative">
      <motion.div initial="hidden" animate="show" variants={STAGGER} className="mb-12">
        <motion.div variants={FADE_UP} className="flex items-center gap-3 mb-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#FFB800] animate-pulse"/>
          <span className="text-[8px] font-black uppercase tracking-[0.45em] text-[#FFB800]">Editor Terminal · Active</span>
        </motion.div>
        <motion.h1 variants={FADE_UP} className="font-bebas text-5xl md:text-7xl text-white leading-none">
          Welcome, <span className="text-[#FFB800]">{profile?.full_name?.split(' ')[0]||user?.email?.split('@')[0]||'Editor'}</span>
        </motion.h1>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {EDITOR_STATS.map((s,i) => <StatCard key={s.label} {...s} index={i}/>)}
      </div>

      <div className="flex gap-2 mb-8">
        {[['browse','Browse Briefs'],['submissions','My Submissions']].map(([id,label]) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className={cn('px-6 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all',
              activeTab===id?'bg-gradient-to-r from-[#FF2D20] to-[#FFB800] text-black':'bg-white/[0.04] text-white/40 border border-white/[0.08] hover:text-white')}>
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab==='browse' && (
          <motion.div key="browse" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {LIVE_BRIEFS.map((b,i) => (
              <BriefCard key={b.id} brief={b} index={i}
                onClaim={brief => toast.success(`Slot claimed for ${brief.brand}! Submit before deadline.`,{style:{background:'#0d0d14',border:'1px solid rgba(255,255,255,0.1)',color:'white'}})}/>
            ))}
          </motion.div>
        )}
        {activeTab==='submissions' && (
          <motion.div key="subs" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}} className="space-y-4">
            {EDITOR_SUBS.map((sub,i) => (
              <motion.div key={i} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.08}}
                className="flex items-center gap-4 p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/15 transition-all">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl" style={{backgroundColor:`${sub.color}12`,border:`1px solid ${sub.color}25`}}>{sub.logo}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-black text-white text-sm mb-1">{sub.brand}</h3>
                  <p className="text-[9px] text-white/30">{sub.date}</p>
                </div>
                <div className="text-right mr-4">
                  <div className="font-black text-white text-sm mb-1">{sub.earned}</div>
                  {sub.reach!=='—' && <div className="text-[8px] text-white/30">{sub.reach} reach</div>}
                </div>
                <Badge color={sub.color}>{sub.status}</Badge>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </PageTransition>
  );
};

// ── AUTH CALLBACK ─────────────────────────────────────────────────────────────
const AuthCallback = ({ profile }) => {
  const navigate = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => { if(profile) navigate(`/${profile.role}`); else navigate('/auth'); }, 1500);
    return () => clearTimeout(t);
  }, [profile]);
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:1,ease:'linear'}}>
          <Loader2 size={40} className="text-[#FF2D20] mx-auto mb-4"/>
        </motion.div>
        <p className="text-[9px] font-black uppercase tracking-[0.4em] text-white/25">Initializing Terminal...</p>
      </div>
    </div>
  );
};

// ── ROOT APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser]       = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async id => {
    const { data } = await supabase.from('profiles').select('*').eq('id', id).single();
    if (data) setProfile(data);
    setLoading(false);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data:{ session }}) => {
      if (session?.user) { setUser(session.user); fetchProfile(session.user.id); }
      else setLoading(false);
    });
    const { data:{ subscription }} = supabase.auth.onAuthStateChange((_e, session) => {
      if (session?.user) { setUser(session.user); fetchProfile(session.user.id); }
      else { setUser(null); setProfile(null); setLoading(false); }
    });
    return () => subscription.unsubscribe();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#020203] flex items-center justify-center">
      <div className="text-center">
        <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:1,ease:'linear'}}>
          <Loader2 size={40} className="text-[#FF2D20] mx-auto mb-4"/>
        </motion.div>
        <p className="text-[9px] font-black uppercase tracking-[0.4em] text-white/20">Loading Protocol...</p>
      </div>
    </div>
  );

  return (
    <Router>
      <div className="min-h-screen bg-[#020203] text-white selection:bg-[#FF2D20]/50 overflow-x-hidden">
        <GlobalBackground/>
        <MagneticCursor/>
        <Toaster position="bottom-right" toastOptions={{
          style:{background:'#0d0d16',border:'1px solid rgba(255,255,255,0.08)',color:'white',fontFamily:'inherit',fontWeight:700,fontSize:'11px',borderRadius:'16px'}
        }}/>
        <Navbar user={user} profile={profile}/>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/"              element={<Landing/>}/>
            <Route path="/auth"          element={<AuthPage user={user} profile={profile}/>}/>
            <Route path="/auth/callback" element={<AuthCallback profile={profile}/>}/>
            <Route path="/briefs"        element={<LiveBriefs/>}/>
            <Route path="/leaderboard"   element={<LeaderboardPage/>}/>
            <Route path="/how"           element={<HowItWorks/>}/>
            <Route path="/about"         element={<AboutPage/>}/>
            <Route path="/terms"         element={<SimplePage title="Terms of Service" content={TERMS_CONTENT}/>}/>
            <Route path="/privacy"       element={<SimplePage title="Privacy Policy" content={PRIVACY_CONTENT}/>}/>
            <Route path="/cookies"       element={<SimplePage title="Cookie Policy" content={[{heading:'Cookies We Use',body:'We use essential cookies for authentication and session management, analytics cookies to understand platform usage, and preference cookies to remember your settings. We do not use advertising cookies or third-party tracking.'},{heading:'Managing Cookies',body:'You can control cookies through your browser settings. Disabling essential cookies will prevent you from logging in. Analytics cookies can be disabled without affecting core functionality.'}]}/>}/>
            <Route path="/refunds"       element={<SimplePage title="Refund Policy" content={[{heading:'Brand Refunds',body:'Brands may request a refund on escrow funds if no creator claims a slot within the deadline period. Refunds are processed within 5–7 business days to the original payment method.'},{heading:'Disputed Deals',body:'If a creator fails to meet brief requirements and the dispute is resolved in the brand\'s favour, escrowed funds are returned in full. Platform fees are non-refundable on successful deals.'}]}/>}/>
            <Route path="/pricing"       element={<SimplePage title="Pricing" content={[{heading:'For Brands — 8% Platform Fee',body:'Brands pay an 8% platform fee on top of the creator payout for each successful deal. There are no subscription fees, no listing fees, and no charges if your brief goes unfilled.'},{heading:'For Creators — Free to Join',body:'Creators pay zero fees. The budget listed on every brief is exactly what you receive when reach is verified. No deductions, no surprises.'}]}/>}/>
            <Route path="/brand"         element={user && profile?.role==='brand'  ? <BrandDash  user={user} profile={profile}/> : <Navigate to="/auth"/>}/>
            <Route path="/editor"        element={user && profile?.role==='editor' ? <EditorDash user={user} profile={profile}/> : <Navigate to="/auth"/>}/>
          </Routes>
        </AnimatePresence>
      </div>
    </Router>
  );
}