import os
import pandas as pd
import json

from rdkit import Chem
from rdkit.Chem.Draw import rdMolDraw2D

DENMARK = "../../../general-optimizers/src/genbo/test_functions/chemistry_datasets/Denmark_cleaned.csv"

data = pd.read_csv(DENMARK, header=0)

catalysts = list(set(data['Catalyst']))
imines = list(set(data['Imine']))
thiols = list(set(data['Thiol']))

values = {}

os.makedirs("imines", exist_ok=True)
os.makedirs("catalysts", exist_ok=True)
os.makedirs("thiols", exist_ok=True)

def get_ind(values, value):
    ind = values.index(value)
    return str(ind).zfill(2)

for rowind in range(len(data)):
    row = data.loc[rowind]
    cis = get_ind(catalysts, row['Catalyst'])
    iis = get_ind(imines, row['Imine'])
    tis = get_ind(thiols, row['Thiol'])

    ind = f"{cis}_{iis}_{tis}"
    values[ind] = row['Delta_Delta_G']

with open("data.json", "w") as f:
    print(json.dumps(values), file=f)

def create_drawing(smiles, filename):
    mc = Chem.MolFromSmiles(smiles)

    molSize = (500, 500)

    drawer = rdMolDraw2D.MolDraw2DSVG(*molSize)
    drawer.DrawMolecule(mc)
    drawer.FinishDrawing()

    svg = drawer.GetDrawingText()

    with open(filename, "w") as f:
        print(svg, file=f)

for c in catalysts:
    create_drawing(c, os.path.join(f"catalysts/{get_ind(catalysts, c)}.svg"))

for t in thiols:
    create_drawing(t, os.path.join(f"thiols/{get_ind(thiols, t)}.svg"))

for i in imines:
    create_drawing(i, os.path.join(f"imines/{get_ind(imines, i)}.svg"))
