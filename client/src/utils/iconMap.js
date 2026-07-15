import {
  Landmark,
  Wallet,
  ShoppingCart,
  Utensils,
  Car,
  Home,
  Gamepad2,
  Repeat,
  HeartPulse,
  Shield,
  Shirt,
  Plane,
  MoreHorizontal,
  RotateCcw,
  Tag,
  CreditCard,
  PiggyBank,
} from 'lucide-react';

const ICONS = {
  landmark: Landmark,
  wallet: Wallet,
  'shopping-cart': ShoppingCart,
  utensils: Utensils,
  car: Car,
  home: Home,
  'gamepad-2': Gamepad2,
  repeat: Repeat,
  'heart-pulse': HeartPulse,
  shield: Shield,
  shirt: Shirt,
  plane: Plane,
  'more-horizontal': MoreHorizontal,
  'rotate-ccw': RotateCcw,
  tag: Tag,
  card: CreditCard,
  'piggy-bank': PiggyBank,
};

export function getIcon(key) {
  return ICONS[key] || Tag;
}
