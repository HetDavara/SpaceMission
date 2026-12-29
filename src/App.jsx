import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExperienceCanvas } from './scenes/ExperienceCanvas';
import { LoadingScreen } from './components/LoadingScreen/LoadingScreen';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { KeyboardControls } from './components/KeyboardControls/KeyboardControls';
import { HUD } from './components/HUD/HUD';
import { TRAVEL_STATES } from './data/events';
import { canTransition } from './systems/TravelManager';
import { soundEngine } from './utils/soundEngine';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(18);
  const [travelState, setTravelState] = useState(TRAVEL_STATES.EXPLORING);
  const [activeScene, setActiveScene] = useState('bvm');
  const [targetDestination, setTargetDestination] = useState('bvm');
  const [nearPadWhileArriving, setNearPadWhileArriving] = useState(false);
  const [warpFlash, setWarpFlash] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const inputRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    run: false,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return Math.min(100, prev + 25);
      });
    }, 120);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress === 100) {
      const t = setTimeout(() => setLoading(false), 260);
      return () => clearTimeout(t);
    }
  }, [progress]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleTransition = useCallback((nextState) => {
    setTravelState((prev) => {
      if (canTransition(prev, nextState)) {
        return nextState;
      }
      return prev;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted(soundEngine.toggleMute());
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleBoardPress = useCallback(() => {
    handleTransition(TRAVEL_STATES.BOARDING);
  }, [handleTransition]);

  const handleSelectDestination = useCallback(
    (destId) => {
      setTargetDestination(destId);
      handleTransition(TRAVEL_STATES.TAKING_OFF);
    },
    [handleTransition]
  );

  return (
    <ErrorBoundary>
      <div className="udaan-app">
        <LoadingScreen visible={loading} progress={progress} />

        <ExperienceCanvas
          travelState={travelState}
          activeScene={activeScene}
          targetDestination={targetDestination}
          inputRef={inputRef}
          onTransition={handleTransition}
          onSceneSwitch={setActiveScene}
          onSelectDestination={handleSelectDestination}
          onNearPadArrivingChange={setNearPadWhileArriving}
          onWarpFlash={setWarpFlash}
          onReady={() => setProgress(100)}
        />

      <HUD
        travelState={travelState}
        activeScene={activeScene}
        muted={muted}
        isFullscreen={isFullscreen}
        onToggleMute={handleToggleMute}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {!loading && (
        <KeyboardControls
          inputRef={inputRef}
          travelState={travelState}
          nearPadWhileArriving={nearPadWhileArriving}
          onBoardPress={handleBoardPress}
        />
      )}

        <AnimatePresence>
          {warpFlash && (
            <motion.div
              className="warp-flash"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            />
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}
