import type { Project } from './types';

export const emptyProject = (): Project => ({
  name: '未命名项目',
  orientation: 'landscape',
  fps: 30,
  background: '#111111',
  media: [],
  items: [],
  subtitleStyle: { fontSize: 54, color: '#ffffff', strokeColor: '#000000', bottom: 6, background: false },
});
