/***
Path: kingskolossium/src/features/build/components/CrownPanel.tsx
Created by: Christopher Echevarria
Date of creation: 03Jun2026
Purpose and Description: Crown AI panel container. Framer Motion animated slide-down.
                         Sits between BuildInformation and EquipmentLibrary groups
                         in BuildPage. Renders only when isOpen is true.
                         Phase 1 will add tab switcher (Set Builder / Reverse Engineer).
***/

import { AnimatePresence, motion } from 'framer-motion';
import { useCrownStore } from '../stores/crownStore';
import { CrownDevPreview } from './CrownDevPreview';
import { CrownBuildGenerator } from './CrownBuildGenerator';


export function CrownPanel() {
  const { isOpen } = useCrownStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="crown-panel"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
          className="overflow-hidden col-span-12"
        >
          <div className="liquid-glass rounded-xl border border-[#C9A84C]/15 mb-1">
            <CrownBuildGenerator />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}