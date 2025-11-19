import sys
import json

from rdkit import Chem
from rdkit.Chem.Draw import rdMolDraw2D

smiles = sys.argv[1]
path = sys.argv[2]

light_path = path.replace("_dark.svg", ".svg")
dark_path = light_path.replace(".svg", "_dark.svg")

m = Chem.MolFromSmiles(smiles)

if m is None:
    print(json.dumps({
        "status": "Error"
    }))
    sys.exit(1)

molSize = (500, 500)
drawer = rdMolDraw2D.MolDraw2DSVG(*molSize)
drawer.DrawMolecule(m)
drawer.FinishDrawing()

svg = drawer.GetDrawingText()
svg_dark = svg.replace("#FFFFFF", "#0A0A0A").replace("#000000", "#FFFFFF")

with open(light_path, "w") as f:
    print(svg, file=f)

with open(dark_path, "w") as f:
    print(svg_dark, file=f)

print(json.dumps({
    "status": "OK"
}))
