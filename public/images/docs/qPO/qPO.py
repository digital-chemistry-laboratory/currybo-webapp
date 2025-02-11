import numpy as np
import matplotlib.pyplot as plt

from functools import reduce
from scipy.interpolate import lagrange
from scipy.stats import norm
from scipy.special import gamma, kv

INIT_SAMPLING = 3 
RES = 500
RANDFUN=3

DOMAIN=[0,10]

np.random.seed(10)

def objective_function(x): return np.sin(1.7 * x) + np.cos(x)

class Kriging:
    def __init__(self):
        pass

    def squaredExponentialKernel(self, x1, x2):
        l = 1
        sigma2 = 1
        return sigma2 * np.exp(-np.linalg.norm(x1 - x2)**2 / (2 * l**2))

    def maternKernel(self, x1, x2):
        nu = 1.5
        d = np.linalg.norm(x1 - x2) + np.finfo(float).eps
        G = gamma(nu)
        l = 1
        bessel = kv(nu, np.sqrt(2*nu)/l*d)
        return 1 / (G * 2**(nu-1)) * (np.sqrt(2 * nu) / l * d)**nu * bessel

    def cov(self, x1, x2, kernel):
        return np.array([[eval(f"self.{kernel}")(a, b) for a in x1] for b in x2])

    def gpr(self, x, y, predict, noise = 0.005, kernel="squaredExponentialKernel"):
        # all of this comes from:
        # https://gaussianprocess.org/gpml/chapters/RW.pdf, page 16 (page 34 in the pdf)

        """
        K is a matrix that is all 1 in the diagonal (distance = 0) and each cross-element is a metric of the distance between two x values
        noise adds "distance" to the covariance between x_i and itself
        """
        K = self.cov(x, x, kernel) + (noise + np.finfo(np.float32).eps) * np.identity(len(x))
        """
        K_s is the "distance" between any point we want to predict and a point that we know
        """
        K_s = self.cov(x, predict, kernel)
        K_ss = self.cov(predict, predict, kernel)

        K_inv = np.linalg.inv(K)

        mean = np.dot(
            K_s,
            np.dot(
                K_inv,
                y
            )
        ).flatten()


        covar = K_ss - np.dot(
            K_s,
            np.dot(
                K_inv,
                K_s.T
            )
        )
        covar += np.finfo(np.float32).eps * np.ones(np.shape(covar)[0])

        std = np.sqrt(np.diag(covar))

        return mean, std, covar

samples_x = np.linspace(*DOMAIN, INIT_SAMPLING+2)[1:-1]
samples = np.array([samples_x, objective_function(samples_x)]).T

kr = Kriging()

kr_xarr = np.linspace(*DOMAIN, RES)
mean, std, covar = kr.gpr(*np.array(samples).T, kr_xarr, kernel="maternKernel")

maternKernel = [kr.maternKernel(0, i) for i in np.linspace(0, 10, 500)]

fig, ax = plt.subplots(figsize=(12.8, 4.2))

# Surrogate Model
ax.scatter(*np.array(samples).transpose(), s=7, c='black')
ax.plot(kr_xarr, objective_function(kr_xarr), color='black', linewidth=1, label='objective function')
ax.plot(kr_xarr, mean, linestyle='--', color='black', linewidth=1, label=r'surrogate function')
ax.fill_between(kr_xarr, mean + std, mean - std, alpha=0.2, color='black', label=r'surrogate function $\sigma$', linewidth=0)
ax.fill_between(kr_xarr, mean + 2*std, mean - 2*std, alpha=0.15, color='black', label=r'surrogate function $2\sigma$', linewidth=0)
ax.fill_between(kr_xarr, mean + 3*std, mean - 3*std, alpha=0.1, color='black', label=r'surrogate function $3\sigma$', linewidth=0)

for i in range(RANDFUN):
    sample = np.random.multivariate_normal(mean, covar)
    ax.plot(kr_xarr, sample, linewidth=0.5, color='black')
    maxind = np.argmax(sample)
    ax.scatter(kr_xarr[maxind], sample[maxind], s=24, c='black', marker="*", label=None if i > 0 else "Maxima of Samples")

ax.set_xlim(*DOMAIN)

ax.set_xlabel(r'$x$', fontsize=16)
ax.set_ylabel(r'$f(x)$', fontsize=16)
ax.legend()

fig.tight_layout()
fig.savefig('qPO.svg')
