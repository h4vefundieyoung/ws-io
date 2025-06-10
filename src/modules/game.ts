import { texts } from "../data.js";
import { getRandom } from "../helpers/get-random.js";
import { SECONDS_FOR_GAME, SECONDS_TIMER_BEFORE_START_GAME } from "../socket/config.js";
import { type GameNamespace } from "../types/index.js";

class Game {
    intervalId: null | ReturnType<typeof setTimeout>;
    namespace: GameNamespace;
    room: string;

    constructor(namespace: GameNamespace, room: string) {
        this.namespace = namespace;
        this.room = room;
        this.intervalId = null;
    }

    public async startGame(): Promise<void> {
        const min = 0;
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        const max = texts.length - 1;

        this.namespace.to(this.room).emit("gameStarted", getRandom(min, max));
        await this.setGameTimer();
    }

    public stopGame(): void {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }

    private async setGameTimer(): Promise<void> {
        await this.setPreGameTimer();
        this.namespace.to(this.room).emit("timerStarted");

        const emmiter = ((time: number): void => {
            this.namespace.to(this.room).emit("gameTimer", time);
        }).bind(this);

        await this.setTimer(SECONDS_FOR_GAME, emmiter);
    }

    private setPreGameTimer(): Promise<void> {
        const emmiter = ((time: number): void => {
            this.namespace.to(this.room).emit("pregameTimer", time);
        }).bind(this);

        return this.setTimer(SECONDS_TIMER_BEFORE_START_GAME, emmiter);
    }

    private setTimer(time: number, callback: (time: number) => void): Promise<void> {
        return new Promise((resolve) => {
            const interval = 1000;
            let currentTime = time;

            const recursiveTimeout = ((): void => {
                if (!currentTime) {
                    resolve();

                    return;
                }

                callback(currentTime--);
                this.intervalId = setTimeout(recursiveTimeout, interval);
            }).bind(this);

            recursiveTimeout();
        });
    }
}

export { Game };
