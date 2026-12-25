"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const forgescript_1 = require("@tryforge/forgescript");
const index_js_1 = require("../../index.js");
var LoopMode;
(function (LoopMode) {
    LoopMode["OFF"] = "off";
    LoopMode["TRACK"] = "track";
    LoopMode["QUEUE"] = "queue";
})(LoopMode || (LoopMode = {}));
exports.default = new forgescript_1.NativeFunction({
    name: '$playerSetLoopMode',
    aliases: ['$playerToggleLoop'],
    description: 'Set repeat mode to off, track, or queue',
    version: '2.1.0',
    brackets: false,
    unwrap: true,
    args: [
        {
            name: 'guildId',
            description: 'The guild id to set the loop mode for',
            type: forgescript_1.ArgType.Guild,
            required: false,
            rest: false,
        },
        {
            name: 'mode',
            description: 'The loop mode',
            type: forgescript_1.ArgType.Enum,
            enum: LoopMode,
            required: true,
            rest: false,
        },
    ],
    output: forgescript_1.ArgType.Boolean,
    async execute(ctx, [guildId, mode]) {
        try {
            const extension = ctx.client.getExtension(index_js_1.ForgeLinked, true);
            const linked = extension?.lavalink;
            if (!linked)
                return this.customError('ForgeLinked is not initialized');
            if (!guildId)
                guildId = ctx.guild;
            if (!guildId)
                return this.customError('Unable to find any guild. Ensure this command was ran inside of a guild and not DMs or a group chat');
            if (!mode)
                return this.customError('Invalid loop mode');
            const player = linked.getPlayer(guildId.id);
            if (!player)
                return this.customError('Player not found');
            if (!(await extension.reconnectPlayerToActiveNode(player)))
                return this.customError('Lavalink node is not connected. Please wait for the node to reconnect.');
            await player.setRepeatMode(mode);
            return this.success(true);
        }
        catch (err) {
            return this.customError(`Failed to set loop mode: ${err instanceof Error ? err.message : String(err)}`);
        }
    },
});
//# sourceMappingURL=playerSetLoopMode.js.map