/***
Path: kingskolossium/src/features/build/components/CrownToggleButton.tsx
Created by: Christopher Echevarria
Date of creation: 03Jun2026
Purpose and Description: Standalone Crown AI toggle button. Placed to the right of
                         EquipmentSearchBar in BuildPage. Visible only to King badge users.
                         Clicking opens/closes CrownPanel via crownStore.
***/

import { useCrownStore } from '../stores/crownStore';
import { useAuthStore } from '../../auth/stores/authStore';

export function CrownToggleButton() {
  const { isOpen, toggleCrown } = useCrownStore();
  const { user }                = useAuthStore();
  if (user?.badge_status !== 'king') return null;


  return (
    <button
      onClick={toggleCrown}
      title={isOpen ? 'Close Crown AI' : 'Open Crown AI'}
      className={`
        flex-shrink-0 h-9 px-3 rounded-lg font-mono text-xs font-bold
        border transition-all duration-150 tracking-widest
        ${isOpen
          ? 'bg-[rgba(201,168,76,0.2)] border-[#C9A84C]/50 text-[#C9A84C]'
          : 'bg-[rgba(201,168,76,0.06)] border-[#C9A84C]/15 text-[#C9A84C]/50 hover:bg-[rgba(201,168,76,0.12)] hover:text-[#C9A84C]/80 hover:border-[#C9A84C]/30'
        }
      `}
    >
      ♛ Crown
    </button>
  );
}

export default CrownToggleButton;