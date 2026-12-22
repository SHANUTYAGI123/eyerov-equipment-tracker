import {
  BatteryCharging,
  Camera,
  Cpu,
  Fan,
  Package,
  Radar,
  Radio,
} from 'lucide-react';
import { cn } from '../lib/utils';

interface EquipmentTypeIconProps {
  type: string;
  className?: string;
}

export function EquipmentTypeIcon({ type, className }: EquipmentTypeIconProps) {
  const iconClass = cn('h-4 w-4 text-[#22D3EE]', className);

  switch (type) {
    case 'Camera':
      return <Camera className={iconClass} />;
    case 'Thruster':
      return <Fan className={iconClass} />;
    case 'Sensor':
      return <Radar className={iconClass} />;
    case 'Battery':
      return <BatteryCharging className={iconClass} />;
    case 'Communication':
      return <Radio className={iconClass} />;
    case 'Controller':
      return <Cpu className={iconClass} />;
    default:
      return <Package className={iconClass} />;
  }
}
