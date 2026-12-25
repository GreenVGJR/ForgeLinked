"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const forgescript_1 = require("@tryforge/forgescript");
const index_js_1 = require("../../index.js");
const trackPlaylist_js_1 = require("../../managers/trackPlaylist.js");
const trackSummary_js_1 = require("../../managers/trackSummary.js");
exports.default = new forgescript_1.NativeFunction({
    name: '$playerAddTrack',
    description: 'Add a track to a player',
    version: '1.0.0',
    brackets: true,
    unwrap: true,
    args: [
        {
            name: 'guildId',
            description: 'The guild id to add the track to',
            type: forgescript_1.ArgType.Guild,
            required: true,
            rest: false,
        },
        {
            name: 'query',
            description: 'The query to search for',
            type: forgescript_1.ArgType.String,
            required: true,
            rest: false,
        },
        {
            name: 'source',
            description: 'The source to use',
            type: forgescript_1.ArgType.String,
            required: false,
            rest: false,
        },
    ],
    output: forgescript_1.ArgType.Json,
    async execute(ctx, [guildId, query, source]) {
        try {
            const extension = ctx.client.getExtension(index_js_1.ForgeLinked, true);
            if (!extension)
                return this.customError('ForgeLinked extension not found');
            const lavalink = extension.lavalink;
            const player = lavalink.getPlayer(guildId.id);
            if (!player)
                return this.customError('Player not found for this guild.');
            if (!(await extension.reconnectPlayerToActiveNode(player)))
                return this.customError('Lavalink node is not connected. Please wait for the node to reconnect.');
            if (!player.connected) {
                try {
                    await player.connect();
                }
                catch (connErr) {
                    return this.customError(`Failed to connect to voice: ${connErr instanceof Error ? connErr.message : 'Unknown error'}`);
                }
            }
            let result;
            try {
                result = await player.search({ query, source: source }, ctx.member);
            }
            catch (err) {
                return this.customError(`Search failed: ${err instanceof Error ? err.message : String(err)}`);
            }
            if (!result)
                return this.customError('No results found for the provided query.');
            if (result.loadType === 'error') {
                const exception = result.exception;
                return this.customError(`Search failed: ${exception?.message ?? 'The Lavalink node returned an error.'}`);
            }
            if (!result.tracks.length || result.loadType === 'empty') {
                return this.customError('No results found for the provided query.');
            }
            const startIndex = player.queue.tracks.length;
            let playlist;
            if (result.loadType === 'playlist') {
                const playlistDurationMs = result.tracks.reduce((sum, t) => sum + (t.info.duration || 0), 0);
                (0, trackPlaylist_js_1.stampPlaylistTracks)(result.tracks, result.playlist, {
                    durationMs: playlistDurationMs,
                    trackCount: result.tracks.length,
                });
                await player.queue.add(result.tracks);
                const stamp = (0, trackPlaylist_js_1.getPlaylistInfo)(result.tracks[0]);
                playlist = {
                    isPlaylist: true,
                    name: stamp.playlistName ?? '',
                    uri: stamp.playlistUrl ?? '',
                    duration: String(playlistDurationMs),
                    trackCount: result.tracks.length,
                    tracks: result.tracks.map((t) => (0, trackSummary_js_1.buildTrackSummary)(t)),
                };
            }
            else {
                (0, trackPlaylist_js_1.stampPlaylistTracks)(result.tracks.slice(0, 1), null);
                await player.queue.add(result.tracks[0]);
                playlist = {
                    isPlaylist: false,
                    name: '',
                    uri: '',
                    duration: '0:00',
                    trackCount: 0,
                    tracks: [],
                };
            }
            const queueLength = player.queue.tracks.length;
            if (!player.playing && !player.paused) {
                try {
                    await player.play();
                }
                catch (playErr) {
                    return this.customError(`Failed to start playback: ${playErr instanceof Error ? playErr.message : String(playErr)}`);
                }
            }
            return this.successJSON({
                ...(0, trackSummary_js_1.buildTrackSummary)(result.tracks[0]),
                playlist,
                type: result.loadType === 'playlist' ? 'playlist' : 'track',
                startIndex,
                queueLength,
            });
        }
        catch (error) {
            return this.customError(`Internal Error: ${error.message ?? 'Unknown'}`);
        }
    },
});
//# sourceMappingURL=playerAddTrack.js.map