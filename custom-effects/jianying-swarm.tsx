import React from 'react';
import { JianyingSwarmCore, SHARED_META_FIELDS, type JianyingSwarmProps } from './_jianying-swarm-core';

export const meta = {
  name: '剪映多光标飞轨',
  icon: '⚡',
  seconds: 4.5,
  description: 'Vibe Motion 同款：仿剪映多轨界面 + 多智能体彩色光标 + 牵引对齐线 + 素材/特效/音轨飞入吸附轨道，支持 3D 斜拍与正面全屏切换',
  fields: SHARED_META_FIELDS,
};

export default function JianyingSwarmEffect(props: JianyingSwarmProps) {
  return <JianyingSwarmCore {...props} />;
}
