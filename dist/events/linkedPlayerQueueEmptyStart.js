"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const forgescript_1 = require("@tryforge/forgescript");
const __1 = require("..");
const ForgeLinkedEventManager_1 = require("../structures/ForgeLinkedEventManager");
exports.default = new ForgeLinkedEventManager_1.ForgeLinkedEventHandler({
    name: 'linkedPlayerQueueEmptyStart',
    version: '2.0.0',
    description: 'This event is called when the queue empty handler starts (the timeout)',
    listener(player, timeoutMs) {
        const commands = this.getExtension(__1.ForgeLinked, true).commands.get('linkedPlayerQueueEmptyStart');
        const guild = this.guilds.cache.get(player.guildId);
        const channel = player.textChannelId ? this.channels.cache.get(player.textChannelId) : undefined;
        for (const command of commands) {
            forgescript_1.Interpreter.run({
                obj: channel ?? guild,
                client: this,
                command,
                data: command.compiled.code,
                extras: { player, timeoutMs },
            });
        }
    },
});
//# sourceMappingURL=linkedPlayerQueueEmptyStart.js.map