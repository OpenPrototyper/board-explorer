"""Convert a STEP (inside a zip) to GLB with cascadio, then print per-node bounding boxes (mm).
usage: step_boxes.py file.zip inner.step workdir
"""
import sys, os, zipfile
import cascadio, trimesh

zf, inner, work = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(work, exist_ok=True)
step = os.path.join(work, "board.step")
with open(step, "wb") as f:
    f.write(zipfile.ZipFile(zf).read(inner))
glb = os.path.join(work, "board.glb")
cascadio.step_to_glb(step, glb, 0.2, 0.5)
scene = trimesh.load(glb)
print("scene bounds (units as exported):", scene.bounds.tolist())
rows = []
for node in scene.graph.nodes_geometry:
    T, g = scene.graph[node]
    mesh = scene.geometry[g].copy()
    mesh.apply_transform(T)
    lo, hi = mesh.bounds
    rows.append((node, lo, hi))
print("geometry nodes:", len(rows))
for node, lo, hi in sorted(rows, key=lambda r: -(r[2][2] - r[1][2]) * (r[2][0] - r[1][0]) * (r[2][1] - r[1][1]))[:45]:
    size = hi - lo
    c = (hi + lo) / 2
    k = 1000.0 if float(max(scene.extents)) < 1.0 else 1.0  # GLB from cascadio is in metres
    c, size = c * k, size * k
    if max(size) < 1.0:
        continue
    print(f"{node[:40]:40s} centre_mm=({c[0]:.2f},{c[1]:.2f},{c[2]:.2f}) size_mm=({size[0]:.2f},{size[1]:.2f},{size[2]:.2f})")
