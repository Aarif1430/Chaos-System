# Chaos in a double pendulum

Two double pendulums start almost the same way: one is held a hundredth of a degree further out. For a few seconds they
look like one. Then they part, and each goes its own way.

**[Run it in your browser](https://aarif1430.github.io/Chaos-System/)**

![A blue and an orange pendulum swinging together, then separating](animation.gif)

## Chaotic is not random

Nothing here is left to chance. Run it again and you get exactly the same motion. What makes it **chaotic** is that a tiny
difference at the start grows, on average, by about the same factor every second, until it is as large as the pendulum
itself.

So measuring the start better helps surprisingly little. This is how long it takes until the tips are half a metre apart:

| Difference at the start | Half a metre apart after |
| ---: | ---: |
| 1° | 4.6 s |
| 0.1° | 7.6 s |
| 0.01° | 9.1 s |
| 0.001° | 10.9 s |
| 0.0001° | 13.9 s |
| 0.00001° | 16.1 s |

**Ten times closer buys about two more seconds.** The weather behaves the same way, which is why it can be forecast for
days but not for months.

In the chart, the distance between the tips is on a scale where each line is a thousand times the one below. Steady growth
is a straight climb on that scale. It levels off when the pendulums are as far apart as their arms allow.

## How it works

Both arms are 1 m long, with equal weights at the joint and the tip, no weight in the arms and no friction. With θ₁ and θ₂
the angles from hanging straight down, ω₁ and ω₂ their speeds, and δ = θ₁ − θ₂, the equations of motion are

$$\dot\omega_1 = \frac{-3g\sin\theta_1 - g\sin(\theta_1 - 2\theta_2) - 2\sin\delta\,(\omega_2^2 + \omega_1^2\cos\delta)}{3 - \cos 2\delta}$$

$$\dot\omega_2 = \frac{2\sin\delta\,(2\omega_1^2 + 2g\cos\theta_1 + \omega_2^2\cos\delta)}{3 - \cos 2\delta}$$

They have no solution you can write down as a formula, so the program moves the pendulums forward a thousandth of a second
at a time, with the fourth-order Runge–Kutta method.

**Is it accurate?** Without friction the energy should never change, and here it stays constant to better than one part in
a million. But chaos applies to the program too: its own tiny errors grow like any other difference. The motion you see is
a true-to-life one, just not exactly what a real pendulum with this start would do half a minute later. Nothing could
tell you that.

## Run it yourself

There is nothing to install or build. Download the code and open `index.html`.

| File | |
| --- | --- |
| `chaos.js` | The physics, the drawing and the chart |
| `index.html`, `style.css` | The page |

## License

[MIT](LICENSE)
