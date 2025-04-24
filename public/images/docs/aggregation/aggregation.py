import numpy as np
import matplotlib.pyplot as plt

from matplotlib.collections import LineCollection
from sklearn.gaussian_process import GaussianProcessRegressor
from sklearn.gaussian_process.kernels import RBF

np.random.seed(4)

RES = 300

xvalues = np.arange(11)
wvalues = np.arange(11)

kernel = 1.0 * RBF(length_scale=1.0)

def bezier1(x1, x2, t):
    return x1 + (x2 - x1) * t

def bezier2(x1, x2, x3, t):
    return bezier1(bezier1(x1, x2, t), bezier1(x2, x3, t), t)

def bezier3(x1, x2, x3, x4, t):
    return bezier1(bezier2(x1, x2, x3, t), bezier2(x2, x3, x4, t), t)

def interpolate(xvals, yvals, n):
    points_per_segment = int(np.ceil(n / len(xvals)))
    xarr = np.linspace(xvals[0], xvals[-1], n)

    gp = GaussianProcessRegressor(kernel=kernel, n_restarts_optimizer=10)
    gp.fit(np.array([xvals]).transpose(), yvals)
    yarr = gp.predict(np.array([xarr]).transpose(), return_std = False)

    #xpoints = []
    #ypoints = []

    #for i in range(len(xvals) - 1):
    #    p1 = np.array([xvals[i], yvals[i]])
    #    p2 = np.array([xvals[i+1], yvals[i+1]])

    #    c1 = np.array([p1[0] + 0.5 * (p2[0] - p1[0]), p1[1]])
    #    c2 = np.array([p1[0] + 0.5 * (p2[0] - p1[0]), p2[1]])

    #    t = np.linspace(0, 1, points_per_segment)

    #    #xpoints = [*xpoints, *bezier3(p1[0], c1[0], c2[0], p2[0], t)]
    #    #ypoints = [*ypoints, *bezier3(p1[1], c1[1], c2[1], p2[1], t)]

    return xarr, yarr
        

def colored_line(x, y, c, ax, **lc_kwargs):
    """
    Plot a line with a color specified along the line by a third value.

    It does this by creating a collection of line segments. Each line segment is
    made up of two straight lines each connecting the current (x, y) point to the
    midpoints of the lines connecting the current point with its two neighbors.
    This creates a smooth line with no gaps between the line segments.

    Parameters
    ----------
    x, y : array-like
        The horizontal and vertical coordinates of the data points.
    c : array-like
        The color values, which should be the same size as x and y.
    ax : Axes
        Axis object on which to plot the colored line.
    **lc_kwargs
        Any additional arguments to pass to matplotlib.collections.LineCollection
        constructor. This should not include the array keyword argument because
        that is set to the color argument. If provided, it will be overridden.

    Returns
    -------
    matplotlib.collections.LineCollection
        The generated line collection representing the colored line.
    """
    if "array" in lc_kwargs:
        warnings.warn('The provided "array" keyword argument will be overridden')

    # Default the capstyle to butt so that the line segments smoothly line up
    default_kwargs = {"capstyle": "butt"}
    default_kwargs.update(lc_kwargs)

    # Compute the midpoints of the line segments. Include the first and last points
    # twice so we don't need any special syntax later to handle them.
    x = np.asarray(x)
    y = np.asarray(y)
    x_midpts = np.hstack((x[0], 0.5 * (x[1:] + x[:-1]), x[-1]))
    y_midpts = np.hstack((y[0], 0.5 * (y[1:] + y[:-1]), y[-1]))

    # Determine the start, middle, and end coordinate pair of each line segment.
    # Use the reshape to add an extra dimension so each pair of points is in its
    # own list. Then concatenate them to create:
    # [
    #   [(x1_start, y1_start), (x1_mid, y1_mid), (x1_end, y1_end)],
    #   [(x2_start, y2_start), (x2_mid, y2_mid), (x2_end, y2_end)],
    #   ...
    # ]
    coord_start = np.column_stack((x_midpts[:-1], y_midpts[:-1]))[:, np.newaxis, :]
    coord_mid = np.column_stack((x, y))[:, np.newaxis, :]
    coord_end = np.column_stack((x_midpts[1:], y_midpts[1:]))[:, np.newaxis, :]
    segments = np.concatenate((coord_start, coord_mid, coord_end), axis=1)

    lc = LineCollection(segments, **default_kwargs)
    lc.set_array(c)  # set the colors of each segment

    return ax.add_collection(lc)

points = np.array([[np.random.random() for x in xvalues] for w in wvalues]).transpose()

fig, ax = plt.subplots()

yvalues = []

for i, x in enumerate(points):
    xvals, yvals = interpolate(np.arange(len(x)), x, RES)
    yvalues = [*yvalues, yvals]

    ypos = np.array(xvals) * 0 + i

    lines = colored_line(xvals, ypos, yvals, ax, linewidth=10)

dummy_line = colored_line([0, 1], [-1, -1], [0, 1], ax)
fig.colorbar(dummy_line)

for w in [2, 5, 8]:
    ax.plot([w, w], [xvalues[0]-1, xvalues[-1]+1], linewidth=0.5, linestyle='--', color='black')

ax.set_xlim(0, wvalues[-1])
ax.set_ylim(-.5, len(xvalues) - .5)

ax.set_xlabel(r'Conditions', fontsize=16)
ax.set_ylabel(r'Substrates', fontsize=16)

fig.tight_layout()
fig.savefig('aggregation.svg')
plt.close('all')

fig, ax = plt.subplots()

generality = np.mean(np.array(yvalues), axis=0)

mi = min(generality) - 0.05
ma = max(generality) + 0.05

ax.plot(xvals, generality, color='black', linewidth=1)

for w in [2, 5, 8]:
    ax.plot([w, w], [mi, ma], linewidth=0.5, linestyle='--', color='black')

ax.set_xlim(0, wvalues[-1])
ax.set_ylim(mi, ma)

ax.set_xlabel('Conditions', fontsize=16)
ax.set_ylabel('Generality', fontsize=16)

fig.tight_layout()
fgig.savefig('aggregation_gen.svg')
