/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { HeroFocusMode } from './hero3d/sceneConfig';

export default function App() {
  const [focusMode, setFocusMode] = useState<HeroFocusMode>('overview');

  return (
    <div className="min-h-screen bg-[#05070e] text-slate-100">
      <Navbar activeFocus={focusMode} onSelectFocus={setFocusMode} />
      <main>
        <HeroSection focusMode={focusMode} onSelectFocus={setFocusMode} />
      </main>
    </div>
  );
}
