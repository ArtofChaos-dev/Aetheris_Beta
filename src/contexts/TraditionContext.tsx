// The user's chosen paths (tradition packs). Replaces the old find-and-replace
// "translate" swap (Qliphoth -> Sephiroth), which rewrote one tradition into
// another. Nothing is preselected and there is no default tradition: until the
// user chooses, `choice` is null and the "Choose your paths" picker shows.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import React, { createContext, useCallback, useContext, useMemo, useState, ReactNode } from 'react';
import {
  browserStorage,
  getPack,
  loadPathChoice,
  savePathChoice,
  type PathChoice,
  type TraditionId,
  type TraditionPack,
} from '../traditions';

interface TraditionContextProps {
  /** null until the user has chosen (first run). */
  choice: PathChoice | null;
  /** Chosen packs, in registry (alphabetical) order. Empty = secular. */
  packs: TraditionPack[];
  hasPath: (id: TraditionId) => boolean;
  /** Goetic / Qliphothic names may show only when this is true. */
  showsGoetic: boolean;
  setChoice: (choice: PathChoice) => void;
  pickerOpen: boolean;
  openPicker: () => void;
  closePicker: () => void;
}

const TraditionContext = createContext<TraditionContextProps>({
  choice: null,
  packs: [],
  hasPath: () => false,
  showsGoetic: false,
  setChoice: () => {},
  pickerOpen: false,
  openPicker: () => {},
  closePicker: () => {},
});

export const TraditionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [choice, setChoiceState] = useState<PathChoice | null>(() => loadPathChoice(browserStorage()));
  const [pickerOpen, setPickerOpen] = useState(false);

  const setChoice = useCallback((next: PathChoice) => {
    savePathChoice(browserStorage(), next); // if storage is blocked, the choice lasts for this session
    setChoiceState({ paths: [...next.paths] });
    setPickerOpen(false);
  }, []);

  const value = useMemo<TraditionContextProps>(() => {
    const packs = (choice?.paths ?? []).map(getPack).filter((p): p is TraditionPack => !!p);
    const hasPath = (id: TraditionId) => packs.some((p) => p.id === id);
    return {
      choice,
      packs,
      hasPath,
      showsGoetic: hasPath('qliphothic'),
      setChoice,
      pickerOpen: pickerOpen || choice === null,
      openPicker: () => setPickerOpen(true),
      closePicker: () => setPickerOpen(false),
    };
  }, [choice, pickerOpen, setChoice]);

  return <TraditionContext.Provider value={value}>{children}</TraditionContext.Provider>;
};

export const useTradition = () => useContext(TraditionContext);
