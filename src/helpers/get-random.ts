function getRandom(min: number, max: number): number {
    // eslint-disable-next-line sonarjs/pseudo-random, @typescript-eslint/no-magic-numbers
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export { getRandom };
