# Original block-avatar style profile

The default scene now imports `makeBlockAvatar` and `applyBlockGait` from `engine/roblox-style.js`. This is a custom block-inspired style using original Three.js geometry, not copied Roblox game assets.

## Character options

`makeBlockAvatar(THREE, { shirt, pants, skin, hair, scale, accessory, face })` returns a Three.js group with a small rig. Colors are hexadecimal integers. Supported accessories in the sample rig are `backpack` and `cap`; `face` can be `smile` or `surprised`.

`applyBlockGait(avatar, seconds, speed, amount)` applies a simple opposing arm/leg walk cycle. Set `amount` from 0 to 1 to blend between standing and walking.

## Where to edit

- Avatar construction and gait: `engine/roblox-style.js`
- Character placement, props, light and choreography: `engine/roblox-main.js`
- Shot schedule and camera targets: `engine/roblox-story.js`

The renderer uses an original block-avatar look and does not import Roblox game models, logos, or textures.
