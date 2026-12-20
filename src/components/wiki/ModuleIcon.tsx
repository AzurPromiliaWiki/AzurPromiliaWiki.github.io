import {
  Backpack,
  BookOpen,
  Castle,
  Compass,
  Gem,
  History,
  Home,
  Sparkles,
  Star,
  Swords,
  Users,
  type LucideProps,
} from 'lucide-react'
import type { WikiModuleKey } from '@/types/wiki'

interface ModuleIconProps extends LucideProps {
  module: WikiModuleKey | 'home'
}

export function ModuleIcon({ module, ...props }: ModuleIconProps) {
  switch (module) {
    case 'home':
      return <Home {...props} />
    case 'characters':
      return <Users {...props} />
    case 'kibo':
      return <Sparkles {...props} />
    case 'soulessences':
      return <Gem {...props} />
    case 'equipment':
      return <Swords {...props} />
    case 'items':
      return <Backpack {...props} />
    case 'dungeons':
      return <Castle {...props} />
    case 'gacha':
      return <Star {...props} />
    case 'world':
      return <Compass {...props} />
    case 'mechanics':
      return <BookOpen {...props} />
    case 'updates':
      return <History {...props} />
  }
}
