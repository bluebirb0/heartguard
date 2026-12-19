# HeartGuard art direction

## Approved files

The PNGs linked below are the production originals. Each link opens the exact sheet that was reviewed. The frame order runs left to right, then top to bottom.

| Selection | Source PNG | Frames |
| --- | --- | --- |
| Owner-supplied heart | [Static heart](../../game/assets/structures/heart.png) | The title and arena share one PNG centered on its visible bounds. The previous six-frame sheet is archived. |
| Guard C | [Guard](../../game/assets/characters/guard.png) | Two steps facing right. The first pose doubles as idle. |
| Enemies C | [Walks](../../game/assets/enemies/walk.png) | Rose walker on the first row, mauve profile on the second. Both face left. |
| Owner-supplied Aortic Bulb | [Aortic Bulb](../../game/assets/structures/aortic-bulb.png) | The market, placement preview, and arena share the supplied PNG. |
| Owner-supplied Junction | [Junction](../../game/assets/structures/junction.png) | Ground-level flow splitter with a silhouette shadow. |
| Owner-supplied Rib | [Rib](../../game/assets/structures/rib.png) | The base and five bone roots block movement and shots. The Rib can be placed horizontally or vertically. |
| Effects A | [Blood and accessories](../../game/assets/effects/blood.png) | Aiming attachment, plasma bead, two splatters. The bead also represents shots and flow pulses at smaller sizes. |
| Arena | [Tissue](../../game/assets/arena/tissue.png) | Fixed backdrop with the raised beads removed |
| Market | [Book](../../game/assets/ui/market-book.png) | Parchment underneath interactive controls |

The owner supplied the static heart and Aortic Bulb PNGs. [Heart 2](../../game/assets/animations/heart.png), [Heart A](concepts/heart-a.png), [Vessels 1](../../game/assets/structures/vessels.png), and [Structures C](concepts/vessels-c.png) remain as references. See [checksums](SHA256SUMS) and [generation prompts](prompts.txt). Use the PNGs directly. Repeating a prompt produces different artwork.

## Visual references

- The [Guard reference](concepts/guard-reference.png) shows a compact living knight. The visor has two light points. Arms sit immediately beneath the helmet. The [earlier Guard and bead board](concepts/guard-bead.png) supplies the small round red drop with one glint.
- The [creature reference](concepts/enemies-reference.webp) defines the loose silhouettes, tiny eyes and blunt snout. Keep the two poses readable at arena scale. The [earlier enemy board](concepts/enemies.png) records the walk and irregular paint stain direction.
- [Heart A](concepts/heart.png) has a strong curved arch, coral branching vessel and low soft base. The [Bulb reference](concepts/bulb-reference.png) shows a smaller all-red coil with a single mouth. Preserve the three looping tubes on the [Artery](concepts/artery.png) and the five ivory tips curving inward over a red arch on the [Rib](concepts/rib-reference.png).
- The [earlier pad studies](concepts/rib-and-bulb.png) inform the soft cushion shape. The newer red Bulb and inward-curving Rib supersede the earlier designs. The [arena](concepts/arena.png) and [market](concepts/market.png) boards record the lighting and parchment treatment. Only the selected designs on these boards are references.
- Match the structures to the heart with warm brick-red contours and light ochre bone edges. Favor simple shapes, limited warm highlights and uneven brushwork. Keep the background quiet. Check silhouettes on the actual tissue backdrop at 1280 × 720.

## Review and import

1. When a significant change requires new artwork, prepare at least two actual transparent PNGs or complete sheets. Keep candidates outside the game until the owner chooses. Show one labeled comparison in a fixed order with a filename and full PNG link beside every choice. Show motion at game size when practical. Use the exact file when the owner supplies a replacement.
2. Record the selection by filename and SHA-256. Copy those bytes unchanged into the appropriate folder under `game/assets/`. A new render, retouch, crop or repack needs another review. Keep approved references here outside the shipped packs.
3. Add an image entry to [assets.json](../../game/assets.json) and its relative URL to [manifest.json](../../game/manifest.json). The title pack must contain everything needed before entering play. Give each sheet its cell width, height, column and row count. Separate textures allow the renderer to filter high-resolution art at small sizes.
4. Set the origin, display width, shadow, depth and bar offsets in [sprites.ts](../../game/art/sprites.ts). Origins are cell-local source pixels measured from the top left. Width includes transparent margins. A single scale preserves the aspect ratio. Use the distance between matching landmarks as the frame pitch. The Guard and enemy walk sheets have spare transparent pixels at the right edge. Dividing the file width in half would make the poses jump sideways.
5. Use Phaser animation clips with offsets relative to each actor's first frame. Only mirror facing or rotate the separate aiming attachment. Keep hit flashes and offline tint as temporary states. Leave collision in the simulation. Canvas is reserved for dynamic veins, lighting masks, particle ink, interface decoration and technical overlays.
6. Update this table and the selected hashes after approval. From the repository root run `shasum -a 256 -c design/art/SHA256SUMS`, `npm run -s build`, then `sed 's@  game/@  dist/@' design/art/SHA256SUMS | shasum -a 256 -c -`. Compare the title, poses, contact points, shop, preview and placed objects with [the play checklist](../../game/NOTES.md).
