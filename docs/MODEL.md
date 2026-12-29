# Digital composition model

## Domain and reference

Palette is six original sRGB 8-bit RGB triplets. Two independent opacities are bounded to integer tenths, and each layer is composited over a fully opaque selected backdrop. No profiles, gamma metadata, browser canvas color-management inference or physical paint assumptions are used. The final result is always opaque.

The conceptual references are [W3C Compositing and Blending Level 1](https://www.w3.org/TR/compositing-1/) and [W3C CSS Color 4](https://www.w3.org/TR/2026/CRD-css-color-4-20261207/). Implementation and original artwork are internal. This site explicitly compares direct normalized encoded-channel arithmetic to idealized linear-light sRGB compositing; it does not promise that a browser's compositor or a particular screen uses either for every circumstance.

## Equations

For normalized opaque destination D and source color S with opacity t, the source-over channel operation reduces to tS + (1−t)D. For B above A, final channels are B·b + A·a(1−b) + D·(1−a)(1−b); A above B swaps the contribution factors. Coverage of the two layers without backdrop is 1−(1−a)(1−b).

The encoded method applies the recurrence directly to normalized sRGB bytes. Linear mode decodes each channel c to c/12.92 for c≤0.04045, otherwise ((c+0.055)/1.055)^2.4. It then applies the same recurrence and performs inverse encoding: 12.92c for c≤0.0031308, otherwise 1.055c^(1/2.4)−0.055. Both clamp to 0–1 and round once to byte values, after the final operation. Hex is uppercase two digits per channel. Exact mathematical half ties can differ by one byte if binary floating-point evaluation changes which side of the tie is representable.

## Receipts and state

Three swatches per method: A over backdrop alone, full stack, B over backdrop alone. Their visual positions are editorial, not proportional to alpha. All fill attributes are generated from actual final hex values, not UI graphics chosen by preset. Receipts include source colors, top layer, coverage and A/B/backdrop fractional weights. Weight display rounds to whole percentages: tenths of alpha ensure mathematical hundredths.

State normalizer recognizes only known palette/background keys, bounds opacity and order. Apply pushes only changed states; stack maximum 32, no persistence; history and selection belong to the current preset opening. Undo restores the previous complete state. Reset clears history and returns to the opening preset. Unknown URL fragment defaults to Signal.

## Independent examples

Default B-over-A gives normalized channels (0.5,0.25,0.75); encoded bytes (128,64,191), linear encoded (188,137,225). With A zero and B fully opaque, both methods return the exact original B triplet. Equal sources preserve source color when fully covered. With both alpha zero, both methods return the chosen background; order has no effect.
