import { Cake, School, Stethoscope, Bus, Trees, ShoppingCart, Plane, Scissors, type LucideIcon } from "lucide-react";

/** Scenario-specific icons so story/VR tiles read as distinct places, not one generic template. */
export const SCENARIO_ICON: Record<string, LucideIcon> = {
  birthday: Cake,
  classroom: School,
  barbershop: Scissors,
  doctor: Stethoscope,
  transport: Bus,
  playground: Trees,
  grocery: ShoppingCart,
  airport: Plane,
};
