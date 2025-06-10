import { texts } from "../data.js";
import { getRandom } from "../helpers/get-random.js";
import { SECONDS_FOR_GAME, SECONDS_TIMER_BEFORE_START_GAME } from "../socket/config.js";
import { type GameNamespace } from "../types/index.js";

interface GamePlayerList {
    progress: number;
    typed: string;
}

class Game {
    gameText: string;
    intervalId: null | ReturnType<typeof setTimeout>;
    namespace: GameNamespace;
    playerList: Map<string, GamePlayerList>;
    room: string;

    constructor(namespace: GameNamespace, room: string) {
        this.playerList = new Map();
        this.namespace = namespace;
        this.room = room;
        this.intervalId = null;
        this.gameText = "";
    }

    public emitProgress(typed: string, username: string): void {
        const player = this.playerList.get(username);

        if (player) {
            player.typed += typed;
            // eslint-disable-next-line @typescript-eslint/no-magic-numbers
            const progress = Math.ceil(player.typed.length / (this.gameText.length / 100));
            this.namespace.to(this.room).emit("gameProgressUpdate", progress, username);
        }
    }

    public async startGame(players: string[]): Promise<void> {
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        const max = texts.length - 1;
        const min = 0;
        const random = getRandom(min, max);

        for (const player of players) {
            this.playerList.set(player, { progress: 0, typed: "" });
        }

        this.gameText = texts[random];
        this.namespace.to(this.room).emit("gameStarted", random);

        await this.setGameTimer();
    }

    public stopGame(): void {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.playerList.clear();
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
