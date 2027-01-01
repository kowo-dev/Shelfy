import {
  solarBellBold,
  solarCheckCircleBold,
  solarCloseCircleBold,
  solarDangerTriangleBold,
  solarEyeBold,
  solarEyeClosedBold,
  solarHomeBold,
  solarInfoCircleBold,
  solarLibraryBold,
  solarLogoutBold,
  solarMagniferBold,
  solarNotesBold,
  solarSettingsBold,
  solarUserBold,
  solarUsersGroupRoundedBold,
} from '@ng-icons/solar-icons/bold';
import {
  solarBellLinear,
  solarCheckCircleLinear,
  solarCloseCircleLinear,
  solarDangerTriangleLinear,
  solarEyeClosedLinear,
  solarEyeLinear,
  solarHomeLinear,
  solarInfoCircleLinear,
  solarLibraryLinear,
  solarLogoutLinear,
  solarMagniferLinear,
  solarNotesLinear,
  solarSettingsLinear,
  solarUserLinear,
  solarUsersGroupRoundedLinear,
} from '@ng-icons/solar-icons/linear';
import { shelfyCross } from './custom-icons';

interface IconDef {
  outline: string;
  active?: string;
}

const ICON_REGISTRY = {
  home: { outline: solarHomeLinear, active: solarHomeBold },
  library: { outline: solarLibraryLinear, active: solarLibraryBold },
  reviews: { outline: solarNotesLinear, active: solarNotesBold },
  people: { outline: solarUsersGroupRoundedLinear, active: solarUsersGroupRoundedBold },
  search: { outline: solarMagniferLinear, active: solarMagniferBold },
  user: { outline: solarUserLinear, active: solarUserBold },
  bell: { outline: solarBellLinear, active: solarBellBold },
  settings: { outline: solarSettingsLinear, active: solarSettingsBold },
  logout: { outline: solarLogoutLinear, active: solarLogoutBold },
  checkCircle: { outline: solarCheckCircleLinear, active: solarCheckCircleBold },
  errorCircle: { outline: solarCloseCircleLinear, active: solarCloseCircleBold },
  warningTriangle: { outline: solarDangerTriangleLinear, active: solarDangerTriangleBold },
  info: { outline: solarInfoCircleLinear, active: solarInfoCircleBold },
  eye: { outline: solarEyeLinear, active: solarEyeBold },
  eyeClosed: { outline: solarEyeClosedLinear, active: solarEyeClosedBold },
  close: { outline: shelfyCross },
} satisfies Record<string, IconDef>;

export type IconName = keyof typeof ICON_REGISTRY;

const ACTIVE_SUFFIX = 'Active';

export function svgFor(name: string): string | null {
  const active = name.endsWith(ACTIVE_SUFFIX);
  const base = active ? name.slice(0, -ACTIVE_SUFFIX.length) : name;
  if (!Object.hasOwn(ICON_REGISTRY, base)) return null;
  const def: IconDef = ICON_REGISTRY[base as IconName];
  return active ? (def.active ?? def.outline) : def.outline;
}
