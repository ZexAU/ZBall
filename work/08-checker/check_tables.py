"""08-checker: do the printed numbers of two papers agree with themselves?
Inputs are numbers the page reader returned from the papers, typed in by hand."""
print("Wang & Bodenheimer 2004, Table 2: 280 = 35 people x 8 pairs =", 35*8)
for name, share, printed in (("formula over fixed 10 frames", .964, 241.4), ("other formula over fixed 10", .657, 27.7),
                             ("formula over timewarping", .557, 3.66)):
    k = round(share*280)
    chi = (2*k-280)**2/280
    print(f"  {name}: {k} of 280, chi2 {chi:.2f} (printed {printed}); above 3.84, the 5% line: {chi > 3.84}")
print("Holden and others 2020, Table 3, microseconds; search or projector runs every 10th frame:")
print("  scene: search, search/10 (printed) | pose+step+project/10 = my total (printed total)")
for name, s, s10, pose, step, proj, tot in (("Locomotion", 90, 9, 85, 100, 127, 197), ("Terrain", 213, 21, 81, 106, 129, 200),
        ("Chair", 62, 6, 80, 93, 111, 184), ("Interaction", 140, 14, 82, 102, 131, 197), ("Dog", 111, 11, 131, 118, 139, 262),
        ("Bear", 946, 94, 93, 110, 137, 340), ("User-Study", 110, 11, 83, 62, 98, 155)):
    print(f"  {name}: {s}, {s/10:.1f} ({s10}) | {pose+step+proj/10:.1f} ({tot})")
