import {
  AppWindow, Atom, Binary, BookOpen, BookOpenText, Bot, Brain, Briefcase, Calculator, Camera,
  Cloud, CodeXml, Cpu, Database, Dumbbell, FlaskConical, Globe, GraduationCap, HardDrive,
  HeartPulse, Landmark, Languages, Layers, Leaf, Lightbulb, Lock, Microscope, MonitorSmartphone,
  Music, Network, Palette, PenTool, Rocket, Router, Scale, Server, ShieldCheck, Smartphone,
  Telescope, Terminal, Wifi, Wrench,
  type LucideIcon,
} from 'lucide-react'

export const ICONS: Record<string, LucideIcon> = {
  CodeXml, AppWindow, Server, Terminal, ShieldCheck, Lock, Network, Router, Wifi, Cloud,
  Database, HardDrive, Cpu, Binary, MonitorSmartphone, Smartphone, Bot, Brain, Telescope,
  Lightbulb, Rocket, Briefcase, Landmark, Scale, Languages, BookOpen, BookOpenText,
  GraduationCap, Calculator, Atom, FlaskConical, Microscope, Leaf, HeartPulse, Dumbbell,
  Palette, PenTool, Camera, Music, Globe, Layers, Wrench,
}

export const ICON_NAMES = Object.keys(ICONS)

export const iconFor = (name: string): LucideIcon => ICONS[name] ?? BookOpen
