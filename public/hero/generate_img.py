import os
import pandas as pd
import json

from rdkit import Chem
from rdkit.Chem.Draw import rdMolDraw2D

DENMARK = "../../../general-optimizers/src/genbo/test_functions/chemistry_datasets/deoxyfluorination_cleaned.csv"

data = pd.read_csv(DENMARK, header=0)

substrate = list(set(data['substrate']))
base = list(set(data['base']))
fluoride = list(set(data['fluoride']))

values = {}

os.makedirs("base", exist_ok=True)
os.makedirs("substrate", exist_ok=True)
os.makedirs("fluoride", exist_ok=True)

def get_ind(values, value):
    ind = values.index(value)
    return str(ind).zfill(2)

for rowind in range(len(data)):
    row = data.loc[rowind]
    cis = get_ind(substrate, row['substrate'])
    iis = get_ind(base, row['base'])
    tis = get_ind(fluoride, row['fluoride'])

    ind = f"{cis}_{iis}_{tis}"
    values[ind] = row['yield']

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

for c in substrate:
    create_drawing(c, os.path.join(f"substrate/{get_ind(substrate, c)}.svg"))

for t in fluoride:
    create_drawing(t, os.path.join(f"fluoride/{get_ind(fluoride, t)}.svg"))

for i in base:
    create_drawing(i, os.path.join(f"base/{get_ind(base, i)}.svg"))
