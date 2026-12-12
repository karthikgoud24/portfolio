# Beyond the Horizon • design and scene ledger

A visitor leaves Earth, surveys Karthik’s work in orbit, crosses a singularity and navigates home by the connections between skills and experience. Native scroll owns travel. Keyboard, touch and pointer operate local instruments.

## Composition

    horizon mark + title       six destinations           quick explore
          role                                             moon
          KARTHIK                                sunrise
          GOUD                            /
          headline + degree           /            chapter rail
          actions                  /            nightside
    chapter + progress          scroll cue             graphics

The rising diagonal carries the eye from the actions into the next scene. Keep the name left of the terminator and separate the navigation from the sky using darkness alone. Phone framing puts the flare below the actions. Use extended geometric sans for the surname and headings, Geist for reading and JetBrains Mono for instruments. Ink #03040A, navy #080D1B, lunar silver #B9C5D6, white #F5F7FF, cyan #63D9FF and stellar gold #FFC77D. Reserve gold for stellar light, cyan for active controls. No dashboard panels.

## Scene graph and flight

One canvas overlays the sky and the first-light matte. A perspective camera travels along a spline through seeded stars and instanced debris. The camera-relative system carries rotating spheres, thin rings, a lens shader and an orbital station. A planet radius is one local unit. Screen positions for selectable bodies come from their actual anchor bounds. DOM above the scene carries chapter text and interactive targets. Portrait uses a separate vertical layout. See the flight coordinates and field of view in the camera module.

| Beat | Landmark, light and handoff | Action and recovery |
| --- | --- | --- |
| Arrival | Blue limb, warm pin light, particles drift into the foreground. Fade the matte as the camera lifts. | Magnetic links lead to origin or work. |
| Origin | Cloud layer over blue and green terrain, night lights, small satellite. Accelerate through star lines. | Download the PDF. |
| Galaxy | Silver, green, crystalline purple and cyan worlds on a shallow orbit. | Focus or point to light a ring, open a link to approach, return via history or galaxy link. |
| Crossing | Amber disk bends into the dark center, light drops to black before the next stars. | Scroll in either direction. Skip through chapter links. |
| Knowledge | Cool stars and fine lines float above the galactic band. | Choose a group, then a star to see related work. |
| Journey | Follow a lit path, each date tied to a point along it. | Read the ordered timeline or skip to the lab. |
| Lab | Light on metal with segmented rings, dark solar panels. | Open an experiment, Escape returns focus. |
| Contact | Warm flare behind orbiting bodies, fade down. | Email, copy, download or return to the start. |

## Budgets and lifecycle

Target 60 fps, under 4 MB at first view, DPR at most 2, 90 draws on mobile. Start with locally compressed matte, fonts and HTML. Use mipmapped surface maps and layered rim light instead of a full-frame bloom pass. Share sphere geometry and reduce DPR, particles and detail under sustained load. Hide inactive groups. Still compositions and native links must survive missing WebGL, reduced motion and context loss. Test at chapter centers, on both sides of each transition, and after history and viewport changes.
