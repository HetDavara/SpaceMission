import React from 'react';
import { Volume2, VolumeX, Maximize2, Minimize2, Navigation } from 'lucide-react';
import { EVENTS, TRAVEL_STATES } from '../../data/events';
import { soundEngine } from '../../utils/soundEngine';

const STATE_LABELS = {
  [TRAVEL_STATES.EXPLORING]: 'Explore Campus — Walk to the Glowing Landing Zone to Summon Spacecraft',
  [TRAVEL_STATES.SPACESHIP_ARRIVING]: 'UDAAN Spacecraft Descending to Landing Zone',
  [TRAVEL_STATES.SPACESHIP_LANDED]: 'Spacecraft Parked — Approach Hatch to Board',
  [TRAVEL_STATES.NEAR_SPACESHIP]: 'Ready to Board Spacecraft',
  [TRAVEL_STATES.SPACESHIP_DEPARTING]: 'Spacecraft Departing Orbit',
  [TRAVEL_STATES.BOARDING]: 'Boarding Spacecraft...',
  [TRAVEL_STATES.INSIDE_SPACESHIP]: 'Entering Pilot Cockpit...',
  [TRAVEL_STATES.DESTINATION_SELECTION]: 'Cockpit Navigation Online',
  [TRAVEL_STATES.TAKING_OFF]: 'Liftoff Sequence Engaged',
  [TRAVEL_STATES.TRAVELLING]: 'Transiting Between Sectors',
  [TRAVEL_STATES.LANDING]: 'Descending to Destination',
  [TRAVEL_STATES.EXITING]: 'Disembarking Spacecraft...',
};

export function HUD({
  travelState,
  activeScene,
  muted,
  isFullscreen,
  onToggleMute,
  onToggleFullscreen,
}) {
  const currentEvent = EVENTS.find((e) => e.id === activeScene) || EVENTS[0];

  return (
    <div className="hud-layer">
      <div className="hud-top">
        <div className="hud-brand glass-panel">
          <div
            className="hud-logo-dot"
            style={{ background: currentEvent.accent, boxShadow: `0 0 12px ${currentEvent.accent}` }}
          />
          <div>
            <div className="hud-logo-text">UDAAN 2027</div>
            <div className="hud-logo-sub">BVM • {currentEvent.title}</div>
          </div>
        </div>

        <div className="hud-actions">
          <button
            type="button"
            className="hud-icon-btn glass-panel"
            onClick={onToggleMute}
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span>{muted ? 'Sound Off' : 'Sound On'}</span>
          </button>

          <button
            type="button"
            className="hud-icon-btn glass-panel"
            onClick={() => {
              soundEngine.playClick();
              onToggleFullscreen();
            }}
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>

      {travelState !== TRAVEL_STATES.DESTINATION_SELECTION && (
        <div className="hud-bottom">
          <div className="hud-status-pill glass-panel">
            <Navigation size={14} color={currentEvent.accent} />
            <span>{STATE_LABELS[travelState] || currentEvent.title}</span>
          </div>
        </div>
      )}
    </div>
  );
}
