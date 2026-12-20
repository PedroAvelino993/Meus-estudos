import {
  ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, BatteryCharging, Check, Clock, Crosshair, Flame, Grab, Move, Shield, Undo2, X, Zap,
  Footprints, Dumbbell, Trophy, Megaphone, Handshake, Newspaper, Users, TrendingUp, Briefcase, Building2, HeartPulse, Star, Sparkles, MessageCircle, Mic,
} from "lucide-react";

/** Luva de MMA (ícone próprio). */
export function Glove({ size = 22, className = "" }: { size?: number | string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M7 10V6.5a3.5 3.5 0 0 1 7 0V8" />
      <path d="M14 8.2a2.6 2.6 0 0 1 5 1v3.3a6.5 6.5 0 0 1-6.5 6.5H11a5 5 0 0 1-5-5v-2a2 2 0 0 1 4 0v1" />
      <path d="M8 19v2.5h7V19" />
    </svg>
  );
}

const MAP: Record<string, React.ComponentType<{ size?: number | string; className?: string }>> = {
  fist: Glove,
  zap: Zap,
  shield: Shield,
  flame: Flame,
  down: ArrowDownToLine,
  up: ArrowUpFromLine,
  move: Move,
  battery: BatteryCharging,
  clock: Clock,
  back: Undo2,
  grab: Grab,
  swap: ArrowLeftRight,
  target: Crosshair,
  x: X,
  check: Check,
  leg: Footprints,
  train: Dumbbell,
  trophy: Trophy,
  mega: Megaphone,
  deal: Handshake,
  news: Newspaper,
  users: Users,
  trend: TrendingUp,
  case: Briefcase,
  gym: Building2,
  heal: HeartPulse,
  star: Star,
  spark: Sparkles,
  chat: MessageCircle,
  mic: Mic,
};

export function Icon({ name, size = 22, className = "" }: { name: string; size?: number; className?: string }) {
  const C = MAP[name] ?? Zap;
  return <C size={size} className={className} />;
}
