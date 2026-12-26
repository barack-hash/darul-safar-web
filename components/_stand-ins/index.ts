// The pages take these seven parts from this ONE file. When the real parts exist, replace the lines below with:
//
//   export { default as Crossing } from '@/components/scene/Crossing';        (agent 4, and the same for the next three)
//   export { default as BoardingPass } from '@/components/scene/BoardingPass';
//   export { default as Passport } from '@/components/scene/Passport';
//   export { default as LightCourt } from '@/components/scene/LightCourt';
//   export { default as PageHero } from '@/components/ui/PageHero';           (agent 6, and the same for Photo)
//   export { default as Photo } from '@/components/ui/Photo';
//
// and delete stand-ins.tsx. The props are described in contracts.ts; keep that file for its types or move them.
export { BoardingPass, Crossing, LightCourt, Passport } from './stand-ins';
export { default as PageHero } from '@/components/ui/PageHero';
export { default as Photo } from '@/components/ui/Photo';
export type * from './contracts';
