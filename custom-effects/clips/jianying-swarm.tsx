import React from 'react';
import { JianyingSwarmCore, SHARED_META_FIELDS, type JianyingSwarmProps } from '../_jianying-swarm-core';

export const meta = {
  name: '剪映多光标飞轨片头',
  icon: '⚡',
  seconds: 4.5,
  description: 'Vibe Motion 同款整屏片头：仿剪映多轨界面 + 多智能体彩色光标 + 牵引对齐线 + 素材飞入轨道（支持渲染为独立 MP4 片段）',
  fields: SHARED_META_FIELDS,
};

export default function JianyingSwarmClip(props: JianyingSwarmProps) {
  return <JianyingSwarmCore {...props} />;
}
