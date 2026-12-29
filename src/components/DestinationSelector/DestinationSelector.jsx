import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { EVENTS } from '../../data/events';
import { soundEngine } from '../../utils/soundEngine';

/**
 * Ultra-compact right-side destination panel (~15% width),
 * keeping ~85% of the screen completely open for the 3D spaceship cockpit interior.
 * Dynamically excludes the current environment.
 */
export function DestinationSelector({ activeScene, onSelect }) {
  const availableDestinations = EVENTS.filter((ev) => ev.id !== activeScene);

  return (
    <motion.aside
      className="cockpit-mini-sidebar"
      initial={{ x: 40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 40, opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="cockpit-mini-header">
        <span className="cockpit-mini-title">SELECT DESTINATION</span>
      </div>

      <div className="cockpit-mini-list">
        {availableDestinations.map((ev) => (
          <button
            key={ev.id}
            type="button"
            className="cockpit-mini-card"
            style={{
              '--card-accent': ev.accent,
              '--card-glow': ev.glow,
            }}
            onMouseEnter={() => soundEngine.playHover()}
            onClick={() => {
              soundEngine.playSelectDestination();
              onSelect(ev.id);
            }}
          >
            <div className="cockpit-mini-thumb" style={{ background: ev.gradient }}>
              <span>{ev.code}</span>
              <Sparkles size={13} color="#ffffff" />
            </div>

            <div className="cockpit-mini-name">{ev.title}</div>

            <div className="cockpit-mini-btn">
              <span>LAUNCH</span>
              <ArrowRight size={12} />
            </div>
          </button>
        ))}
      </div>
    </motion.aside>
  );
}
