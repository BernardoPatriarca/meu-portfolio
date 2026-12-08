// A single requestAnimationFrame loop for everything animated. It runs only
// while at least one task is active and the tab is visible.

const tasks = new Set();
let running = false;

function loop(time) {
    if (!tasks.size || document.hidden) {
        running = false;
        return;
    }
    for (const fn of tasks) fn(time);
    requestAnimationFrame(loop);
}

function wake() {
    if (running || !tasks.size || document.hidden) return;
    running = true;
    requestAnimationFrame(loop);
}

document.addEventListener('visibilitychange', wake);

/** Adds a per-frame task. Returns a function that removes it. */
export function onFrame(fn) {
    tasks.add(fn);
    wake();
    return () => tasks.delete(fn);
}
