# Direction

## Mood
Dark, mystical and edgy. Skulls, a graveyard feel, raw and expressive brushwork. Not classical, not street pastiche.

## References and what we take from each
| Reference | Take |
|---|---|
| Mark Staples site (markys11.co.uk) | A walkable 3D room, the artist's marks on the wall, a light over each work |
| Ethel Coppieters site (ethelcoppieters.com) | A calm archive grid at true proportions, the name moving into the header, soft edges, a quiet detail view |
| Clothesline gallery screenshot | Works with no frames, hung from a wire by clips |
| Chris Williams Art Gallery site | A gallery feel you move through |
| Michelle Kaye site | Works that hang in space, the feel of a real gallery |
| Effe Pinna site | An interactive figure on the opening page, bold type |
| Luke's studio photo | Luke on his chair, framed works around him, the red rug |
| Studio photo by Marie Devine Berry | Walking into an artist's studio |

## Design system
- Color: dark theme first, palette sampled from his paintings (night, umber, bone, blood, ochre, dusk). See tokens/tokens.json.
- Type: Tanker for the name and section titles, Switzer for everything else.
- The paintings are the hero. Interface stays quiet around them.

## The studio wall (opening scene and gallery)
You start in front of Luke in his dark studio, then walk along one long wall where his paintings hang.
- **Luke's room (the opening):** his photograph alone, as a large flat print on the wall, waist up in his blazer, graded to the room (desaturated, warm umber, deep blacks, grain). The crowd behind him in the original photo is blurred into the dark, so no other guest is recognizable. Nothing moves until the visitor presses the arrow.
- **Into the gallery:** the first arrow walks the camera past a partition, like going through a doorway into the next room. The wire, the clips and the paintings start on the other side. The left arrow from the first painting walks back to Luke.
- **The slow walk** happens only in the gallery: when idle, the camera drifts along the paintings and back.
- The wall is rough dark plaster. His charcoal drawings appear on it as faint chalk lines, like an artist's marks on his own wall.
- His red rug runs along the floor.
- Paintings hang from a wire by two clips, with no frames, each under a small picture light. They swing a little.
- Light pools are painted into the wall texture, not real lights, so the scene stays fast on phones.
- Scroll, swipe, arrow keys or the previous and next buttons move from stop to stop. A counter and the real title show the current painting.
- Reference: a gallery wall of large unframed prints (Luke's print), Mark Staples' 3D gallery (markys11.co.uk) for the walkable room, a clothesline gallery for unframed works on a wire.

## The archive (all works) and the detail view
The wall is the experience. The archive is the quick way to look through everything Luke has made.
- **Way in:** scroll down from the wall, or the "Wall / Archive" switch in the corner. The name moves up into a small fixed header, with the filters.
- **Grid:** all works, dark background (the wall's night tones). 4 columns on desktop, 2 on phones. Each work at its true proportions, centred in its cell, wide gaps, no captions, no hover clutter.
- **Soft edges:** works fade into the background at the top and bottom of the screen instead of being cut off.
- **Filters:** All, Paintings, Drawings, For sale.
- **Detail view:** one large image, a small caption in caps aligned to the image's edge (title, medium, size, year), price and a Buy link only for works for sale, copies labelled as copies. Close in the corner, a thumbnail strip with arrows that moves through the filtered works, keyboard arrows and Escape.
- **One detail view for both:** selecting a painting on the wall opens the same view.
- **Pages:** `/works` (archive) and `/works/[slug]` (each work), built at build time, with their own title and description. The detail opens over the archive without a page load; a direct link opens the full page.
- **Reference:** Ethel Coppieters' site (ethelcoppieters.com) for the calm grid, the name moving into the header, the soft edges and the detail layout. Rebuilt in Luke's dark mood, not copied.

## Drawings
- Their own section. Idea for later: a 3D hand that draws each drawing.

## Motion
- Motion directs attention, shows depth or confirms an action. Otherwise cut it.
- Reduced motion: still frames, no movement.
- Calm at decision points (price, purchase, contact).

## Avoid
- Liquid distortion and dither effects over the paintings.
- A throwable puppet.
- Picture frames and a floating ring of works (tried, dropped).
- Copying Effe Pinna's character or street styling.
