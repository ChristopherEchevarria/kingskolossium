/***
Path:/kingskolossium/src/features/build/BuildPage.tsx
Created by: Christopher Echevarria
Date of creation: 09Apr2026
Purpose and Description: Build mode root layout — search, filter, equipment grid
***/

import { useEffect } from 'react';
import { useBuildStore } from './stores/buildStore';
import { useHeaderStore } from '../header/stores/headerStore';
import { EquipmentSearchBar } from './components/EquipmentSearchBar';
import { TypeFilter, CharacteristicFilter } from './components/filters';
import { EquipmentGrid } from './components/EquipmentGrid';
import { CrownPanel }           from './components/CrownPanel';          // ← ADD
import { CrownToggleButton }    from './components/CrownToggleButton';   // ← ADD
import { EquipmentActiveSlots }  from './components/EquipmentActiveSlots';
import { TotalCharacteristics }    from './components/TotalCharacteristics';
import { ActiveSetsPanel } from './components/ActiveSetsPanel';
import { fetchEquipmentTypes } from '../../api/equipment';
import { Group as PanelGroup, Panel, Separator as PanelResizeHandle } from 'react-resizable-panels';


export function BuildPage() {

  const { setEquipmentTypes} = useBuildStore();
  const { language } = useHeaderStore();

  // Language-reactive — re-fetches when user switches locale
  useEffect(() => {
    fetchEquipmentTypes(language)
      .then(setEquipmentTypes)
      .catch(err => console.error('[BuildPage] Failed to load types:', err));
  }, [language, setEquipmentTypes]);

  return (
    <PanelGroup direction="horizontal" id="kk-build-layout">

      {/* Left column — slots + characteristics, resizable */}
    <Panel defaultSize={33} >
      <div className="flex flex-col gap-3 pr-3">
        <EquipmentActiveSlots />
        <ActiveSetsPanel />
        <TotalCharacteristics />
        <CrownPanel />
      </div>
    </Panel>


      {/* Vertical drag handle — grab and drag left/right */}
      <PanelResizeHandle className="w-2 mx-0.5 rounded-full bg-white/5 hover:bg-[#C9A84C]/40 active:bg-[#C9A84C]/60 transition-colors duration-150 cursor-col-resize" />

      {/* Right column — Crown + equipment browser */}
      <Panel defaultSize={67}>
        <div className="flex flex-col gap-3">

          {/* Search row + Crown toggle */}
          <div className="flex items-center gap-2">
            <div className="flex-1"><EquipmentSearchBar /></div>
            <CrownToggleButton />
          </div>

          {/* Crown AI panel — AnimatePresence handles open/close, not Panel */}


          <TypeFilter />
          <CharacteristicFilter />
          <EquipmentGrid />
        </div>
      </Panel>

    </PanelGroup>
  );
}

export default BuildPage;