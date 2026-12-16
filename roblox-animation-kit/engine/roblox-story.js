// Editable sample storyboard. Frames are evaluated at 30 fps.
export const FPS = 30;
export const DURATION = 18;
export const TOTAL = FPS * DURATION;
export const STORY = [
  { start:0, end:3.4, beat:'hook', light:'bright', camera:[0,3.8,10], target:[0,1.5,0], zoom:1.0 },
  { start:3.4, end:6.4, beat:'door', light:'bright', camera:[-3,3.2,8], target:[0,1.7,0], zoom:1.08 },
  { start:6.4, end:9.6, beat:'friend', light:'sunset', camera:[2.5,3.2,8], target:[0,1.6,0], zoom:1.0 },
  { start:9.6, end:13.2, beat:'open', light:'spooky', camera:[0,3.0,7], target:[0,1.7,0], zoom:1.18 },
  { start:13.2, end:18, beat:'reveal', light:'danger', camera:[0,2.8,6], target:[0,1.8,0], zoom:1.25 }
];
export function beatAt(seconds) { return STORY.find(s => seconds >= s.start && seconds < s.end) || STORY[STORY.length-1]; }
