import React, { useEffect } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Rocket, Loader2 } from 'lucide-react';
import { TRAVEL_STATES } from '../../data/events';
import { isInputLocked } from '../../systems/TravelManager';
import { soundEngine } from '../../utils/soundEngine';

/**
 * Handles Windows/Desktop keyboard input (WASD / Arrow keys / Shift / F)
 * and renders the on-screen control guide, arrival/ready prompts, and mobile touch D-pad.
 */
export function KeyboardControls({ inputRef, travelState, nearPadWhileArriving, onBoardPress }) {
  const locked = isInputLocked(travelState);
  const nearShip = travelState === TRAVEL_STATES.NEAR_SPACESHIP;
  const arrivingNearPad =
    travelState === TRAVEL_STATES.SPACESHIP_ARRIVING && nearPadWhileArriving;

  useEffect(() => {
    const clearKeys = () => {
      inputRef.current.forward = false;
      inputRef.current.backward = false;
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.run = false;
    };

    if (locked) {
      clearKeys();
    }

    const onKeyDown = (e) => {
      const code = e.code;
      if (locked) return;

      if (code === 'KeyW' || code === 'ArrowUp') {
        inputRef.current.forward = true;
      } else if (code === 'KeyS' || code === 'ArrowDown') {
        inputRef.current.backward = true;
      } else if (code === 'KeyA' || code === 'ArrowLeft') {
        inputRef.current.left = true;
      } else if (code === 'KeyD' || code === 'ArrowRight') {
        inputRef.current.right = true;
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        inputRef.current.run = true;
      } else if (code === 'KeyF' && nearShip && !e.repeat) {
        e.preventDefault();
        soundEngine.playClick();
        onBoardPress();
      }
    };

    const onKeyUp = (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') {
        inputRef.current.forward = false;
      } else if (code === 'KeyS' || code === 'ArrowDown') {
        inputRef.current.backward = false;
      } else if (code === 'KeyA' || code === 'ArrowLeft') {
        inputRef.current.left = false;
      } else if (code === 'KeyD' || code === 'ArrowRight') {
        inputRef.current.right = false;
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        inputRef.current.run = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, [inputRef, locked, nearShip, onBoardPress]);

  if (locked) return null;

  const setTouchKey = (key, val) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    inputRef.current[key] = val;
  };

  const isTouchDevice =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth <= 900);

  return (
    <>
      {arrivingNearPad && (
        <div className="boarding-prompt-wrap">
          <div className="boarding-arriving-pill">
            <Loader2 size={17} className="spin-icon" />
            <span>SPACESHIP ARRIVING...</span>
          </div>
        </div>
      )}

      {nearShip && (
        <div className="boarding-prompt-wrap">
          <button
            type="button"
            className="boarding-prompt-btn"
            onClick={() => {
              soundEngine.playClick();
              onBoardPress();
            }}
          >
            <Rocket size={18} />
            <span>{isTouchDevice ? 'TAP TO ENTER SPACESHIP' : 'SPACESHIP READY – PRESS F'}</span>
          </button>
        </div>
      )}

      <div className="keyboard-guide glass-panel">
        <div className="kb-row">
          <span className="kb-key">W A S D</span>
          <span className="kb-sep">/</span>
          <span className="kb-key">ARROW KEYS</span>
          <span className="kb-desc">– MOVE</span>
        </div>
        <div className="kb-row">
          <span className="kb-key">F</span>
          <span className="kb-desc">– ENTER SPACESHIP</span>
        </div>
      </div>

      <div className="mobile-dpad">
        <button
          type="button"
          className="dpad-btn dpad-up glass-panel"
          onPointerDown={setTouchKey('forward', true)}
          onPointerUp={setTouchKey('forward', false)}
          onPointerCancel={setTouchKey('forward', false)}
          onPointerLeave={setTouchKey('forward', false)}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Move Forward"
        >
          <ArrowUp size={20} />
        </button>
        <div className="dpad-mid">
          <button
            type="button"
            className="dpad-btn glass-panel"
            onPointerDown={setTouchKey('left', true)}
            onPointerUp={setTouchKey('left', false)}
            onPointerCancel={setTouchKey('left', false)}
            onPointerLeave={setTouchKey('left', false)}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="Turn Left"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            type="button"
            className="dpad-btn glass-panel"
            onPointerDown={setTouchKey('backward', true)}
            onPointerUp={setTouchKey('backward', false)}
            onPointerCancel={setTouchKey('backward', false)}
            onPointerLeave={setTouchKey('backward', false)}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="Move Backward"
          >
            <ArrowDown size={20} />
          </button>
          <button
            type="button"
            className="dpad-btn glass-panel"
            onPointerDown={setTouchKey('right', true)}
            onPointerUp={setTouchKey('right', false)}
            onPointerCancel={setTouchKey('right', false)}
            onPointerLeave={setTouchKey('right', false)}
            onContextMenu={(e) => e.preventDefault()}
            aria-label="Turn Right"
          >
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </>
  );
}
