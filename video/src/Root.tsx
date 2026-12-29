import React from 'react';
import {Composition} from 'remotion';
import {Explainer, ExplainerProps, FPS, DURATION} from './Explainer';

const defaultProps: ExplainerProps = {
  title: 'GPU Academy',
  summary: 'Lesson overview',
  points: ['Point one', 'Point two'],
  code: '',
  formula: '',
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Explainer"
    component={Explainer as unknown as React.FC<Record<string, unknown>>}
    durationInFrames={DURATION}
    fps={FPS}
    width={1280}
    height={720}
    defaultProps={defaultProps as unknown as Record<string, unknown>}
  />
);
