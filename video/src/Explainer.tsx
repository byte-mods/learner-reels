import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const FPS = 30;
export const DURATION = 15 * FPS; // 15 second explainer

export type ExplainerProps = {
  title: string;
  summary: string;
  points: string[];
  code: string;
  formula: string;
};

const BG = '#0F1115';
const ACCENT = '#76B900'; // NVIDIA green
const TEXT = '#F2F4F7';
const MUTED = '#9AA4B2';

const fadeIn = (frame: number, start: number, len = 15) =>
  interpolate(frame, [start, start + len], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

export const Explainer: React.FC<ExplainerProps> = ({title, summary, points, code, formula}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Scene 1: title card (0 - 3s)
  const titleScale = spring({frame, fps, config: {damping: 14}});
  const titleOpacity = fadeIn(frame, 0, 12);
  const sceneOneOut = interpolate(frame, [75, 90], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Scene 2: key points, staggered (3s - 10s)
  const pointsStart = 90;
  const pointsOut = interpolate(frame, [300, 320], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Scene 3: closing call to action (10s - 15s)
  const ctaOpacity = fadeIn(frame, 330, 20);

  const barWidth = interpolate(frame, [0, DURATION], [0, 100], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: BG, color: TEXT, fontFamily: 'Helvetica, Arial, sans-serif', padding: 72}}>
      {/* progress bar */}
      <div style={{position: 'absolute', left: 0, top: 0, height: 6, width: `${barWidth}%`, background: ACCENT}} />

      {/* Scene 1 */}
      {frame < 90 && (
        <div style={{opacity: titleOpacity * sceneOneOut, transform: `scale(${0.9 + 0.1 * titleScale})`, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{color: ACCENT, fontSize: 28, letterSpacing: 2, textTransform: 'uppercase'}}>GPU Academy</div>
          <div style={{fontSize: 72, fontWeight: 700, marginTop: 12, lineHeight: 1.1}}>{title}</div>
          <div style={{fontSize: 30, color: MUTED, marginTop: 20}}>{summary}</div>
        </div>
      )}

      {/* Scene 2 */}
      {frame >= pointsStart && frame < 330 && (
        <div style={{opacity: pointsOut, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          {points.map((p, i) => {
            const start = pointsStart + i * 45;
            const o = fadeIn(frame, start, 15);
            const x = interpolate(frame, [start, start + 15], [40, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <div key={i} style={{opacity: o, transform: `translateX(${x}px)`, fontSize: 34, marginBottom: 22, display: 'flex', gap: 16}}>
                <span style={{color: ACCENT}}>▸</span>
                <span>{p}</span>
              </div>
            );
          })}
          {code && (
            <pre style={{
              marginTop: 18,
              background: '#1E1E2E',
              color: '#CDD6F4',
              borderRadius: 12,
              padding: 22,
              fontSize: 24,
              fontFamily: 'Menlo, monospace',
              opacity: fadeIn(frame, pointsStart + points.length * 45, 20),
            }}>{code}</pre>
          )}
          {formula && (
            <div style={{marginTop: 18, fontSize: 28, fontFamily: 'Menlo, monospace', color: ACCENT, opacity: fadeIn(frame, pointsStart + points.length * 45, 20)}}>{formula}</div>
          )}
        </div>
      )}

      {/* Scene 3 */}
      {frame >= 330 && (
        <div style={{opacity: ctaOpacity, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start'}}>
          <div style={{fontSize: 52, fontWeight: 700}}>Now test yourself</div>
          <div style={{fontSize: 30, color: MUTED, marginTop: 16}}>Answer the quiz below to lock this in.</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
