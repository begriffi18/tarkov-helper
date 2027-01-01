import React, {useLayoutEffect, useRef} from 'react';
import {registerRoot, Composition, AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {setCtx} from './lib/draw.js';
import {draw as benVsSanta, DUR as benVsSantaSeconds} from './shorts/001-ben-vs-santa/short.js';
import {draw as motionTest, DUR as motionSeconds, poses} from './shorts/motion-test.js';
import {draw as forestRun, DUR as forestRunSeconds, backPoses} from './shorts/forest-run-test.js';
import {scavLooks, pmcLooks, lineup, benHair} from './shorts/outfit-sheet.js';
import {draw as scavDeathTest, DUR as scavDeathSeconds, deathSheet, scavSheet} from './shorts/scav-death-test.js';
import {showcase, drawSheets, inHands, PAGES} from './shorts/gun-sheet.js';

const FPS = 60;

// Functions can't travel through Remotion's props, so each short gets its own component.
const cartoon = (draw, sound) => () => {
  const ref = useRef(null);
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  useLayoutEffect(() => {
    const g = ref.current.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    setCtx(g);
    draw(frame / fps);
  }, [frame, fps]);
  return React.createElement(AbsoluteFill, null, React.createElement('canvas', {ref, width, height}),
    sound && React.createElement(Audio, {src: staticFile(sound)}));
};

// Add one line here for each new short.
const SHORTS = [{id: 'ben-vs-santa', component: cartoon(benVsSanta, 'ben-vs-santa.wav'), seconds: benVsSantaSeconds},
  {id: 'ben-walk-run-test', component: cartoon(motionTest), seconds: motionSeconds},
  {id: 'ben-forest-run-test', component: cartoon(forestRun), seconds: forestRunSeconds},
  {id: 'ben-pose-sheet', component: cartoon(poses), seconds: 1},
  {id: 'ben-back-pose-sheet', component: cartoon(backPoses), seconds: 1},
  {id: 'scav-death-test', component: cartoon(scavDeathTest), seconds: scavDeathSeconds},
  {id: 'scav-death-sheet', component: cartoon(deathSheet), seconds: 1},
  {id: 'outfit-lineup', component: cartoon(lineup), seconds: 1},
  {id: 'ben-hair', component: cartoon(benHair), seconds: 1},
  {id: 'outfit-scavs', component: cartoon(scavLooks), seconds: 1},
  {id: 'outfit-pmcs', component: cartoon(pmcLooks), seconds: 1},
  {id: 'gun-showcase', component: cartoon(showcase), seconds: 1},
  {id: 'gun-sheets', component: cartoon(drawSheets), seconds: PAGES},
  {id: 'gun-in-hands', component: cartoon(inHands), seconds: 1},
  {id: 'scav-sheet', component: cartoon(scavSheet), seconds: 1}];

registerRoot(() =>
  React.createElement(React.Fragment, null, SHORTS.map((s) =>
    React.createElement(Composition, {key: s.id, id: s.id, component: s.component,
      durationInFrames: s.seconds * FPS, fps: FPS, width: 1280, height: 720}))));
