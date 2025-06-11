import { texts } from "../data.js";
import { getRandom } from "../helpers/get-random.js";
import { SECONDS_FOR_GAME, SECONDS_TIMER_BEFORE_START_GAME } from "../socket/config.js";
import { type GameNamespace } from "../types/index.js";

interface GamePlayerList {
    placement: number;
    progress: number;
    typed: string;
}

const hundredPercent = 100;

class Game {
    currentPlace: number;
    gameDone: boolean;
    gameResolver: ((value: PromiseLike<void> | void) => void) | null;
    gameText: string;
    intervalId: null | ReturnType<typeof setTimeout>;
    namespace: GameNamespace;
    playerList = new Map<string, GamePlayerList>();
    room: string;

    constructor(namespace: GameNamespace, room: string) {
        this.playerList = new Map();
        this.namespace = namespace;
        this.room = room;
        this.intervalId = null;
        this.gameText = "";
        this.currentPlace = 1;
        this.gameResolver = null;
        this.gameDone = false;
    }

    public emitProgress(typed: string, username: string): void {
        const player = this.playerList.get(username);

        if (player) {
            player.typed += typed;
            player.progress = Math.ceil(player.typed.length / (this.gameText.length / hundredPercent));
            this.namespace.to(this.room).emit("gameProgressUpdate", player.progress, username);

            if (player.progress === hundredPercent) {
                player.placement = this.currentPlace++;
            }

            if (this.checkGameEnd() && !this.gameDone) {
                this.endGame();
            }
        }
    }

    public removePlayer(playerName: string): void {
        this.playerList.delete(playerName);

        if (this.checkGameEnd() && !this.gameDone) {
            this.endGame();
        }
    }

    public async startGame(players: string[]): Promise<void> {
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        const max = texts.length - 1;
        const min = 0;
        const random = getRandom(min, max);

        for (const player of players) {
            this.playerList.set(player, { placement: 0, progress: 0, typed: "" });
        }

        this.gameDone = false;
        this.gameText = texts[random];
        this.namespace.to(this.room).emit("gameStarted", random);

        await this.setPreGameTimer();
        await this.setGameTimer();

        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (!this.gameDone) {
            this.endGame();
        }
    }

    public stopGame(): void {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }

        if (this.gameResolver) {
            this.gameResolver();
        }

        this.intervalId = null;
        this.currentPlace = 1;

        for (const [player] of this.playerList) {
            this.namespace.to(this.room).emit("gameProgressUpdate", Number(null), player);
        }

        this.playerList.clear();
    }

    private checkGameEnd(): boolean {
        if (this.playerList.size === Number(null)) {
            return false;
        }

        return [...this.playerList].every(([_, { progress }]) => progress === hundredPercent);
    }

    private endGame(): void {
        const results = [...this.playerList]
            .sort(([, { placement }], [, { placement: _placement }]) => {
                const firstUserPlacement = placement || this.currentPlace;
                const secondUserPlacement = _placement || this.currentPlace;

                return firstUserPlacement - secondUserPlacement;
            })
            .map(([username]) => username);

        this.stopGame();

        this.namespace.to(this.room).emit("gameEnd", results);

        this.gameDone = true;
    }

    private setGameTimer(): Promise<void> {
        this.namespace.to(this.room).emit("timerStarted");

        const emmiter = ((time: number): void => {
            this.namespace.to(this.room).emit("gameTimer", time);
        }).bind(this);

        return this.setTimer(SECONDS_FOR_GAME, emmiter);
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
            this.gameResolver = resolve;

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
