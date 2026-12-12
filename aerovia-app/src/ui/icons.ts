import {
  ArrowLeftRight, Building, Building2, Coffee, Crown, Earth, Gem, Globe2, GraduationCap, Heart, HeartHandshake, Infinity as InfinityIcon,
  Landmark, Layers, LibraryBig, LineChart, Map, Medal, Megaphone, Moon, Network, Package, PlaneTakeoff, Repeat, Repeat2, Rocket,
  ShieldCheck, Sparkles, Stamp, Timer, Trophy, Users, Warehouse, Wrench, Fuel, type LucideIcon,
} from "lucide-react";

/** Ícones referenciados por nome nos dados (melhorias e conquistas). */
export const ICONS: Record<string, LucideIcon> = {
  ArrowLeftRight, Building, Building2, Coffee, Crown, Earth, Gem, Globe2, GraduationCap, Heart, HeartHandshake, Infinity: InfinityIcon,
  Landmark, Layers, LibraryBig, LineChart, Map, Medal, Megaphone, Moon, Network, Package, PlaneTakeoff, Repeat, Repeat2, Rocket,
  ShieldCheck, Sparkles, Stamp, Timer, Trophy, Users, Warehouse, Wrench, Fuel,
};

export function iconFor(name: string): LucideIcon {
  return ICONS[name] ?? Sparkles;
}
