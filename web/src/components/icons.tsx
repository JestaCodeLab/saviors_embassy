import {
  ArrowRight, BookOpen, Eye, HandHeart, Music, PartyPopper, SquarePlus, Target, Calendar, ChevronDown, ChevronUp, Hourglass, LoaderCircle, Copy, CreditCard, Landmark, Lock, Smartphone, Check, ChevronLeft, ChevronRight, Clock, ExternalLink, Flame, Headphones, Heart, House, Image, List, LogIn,
  MapPin, Menu, Navigation, Phone, Play, Search, Share2, SkipBack, SkipForward, Volume2, VolumeX, User, Users, X,
} from "lucide-react";

const icons = {
  arrow: ArrowRight, calendar: Calendar, check: Check, left: ChevronLeft, right: ChevronRight, clock: Clock, external: ExternalLink,
  flame: Flame, headphones: Headphones, heart: Heart, home: House, image: Image, list: List, login: LogIn, pin: MapPin, menu: Menu,
  directions: Navigation, phone: Phone, play: Play, search: Search, share: Share2, prev: SkipBack, next: SkipForward, user: User,
  expand: ChevronUp, shrink: ChevronDown,
  waiting: Hourglass, spinner: LoaderCircle,
  mobile: Smartphone, card: CreditCard, bank: Landmark, lock: Lock, copy: Copy,
  eye: Eye, target: Target, book: BookOpen, music: Music, praise: PartyPopper, prayer: HandHeart,
  add: SquarePlus,
  users: Users, close: X, sound: Volume2, muted: VolumeX,
};
const solid: IconName[] = ["play", "prev", "next"];

export type IconName = keyof typeof icons;

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  const Lucide = icons[name];
  return <Lucide aria-hidden size={size} fill={solid.includes(name) ? "currentColor" : "none"} className={`shrink-0 ${className ?? ""}`} />;
}
