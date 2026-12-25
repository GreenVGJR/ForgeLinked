export interface SummaryTrackLike {
    info: {
        identifier?: string | null;
        title?: string | null;
        author?: string | null;
        uri?: string | null;
        duration?: number | null;
        artworkUrl?: string | null;
        sourceName?: string | null;
        isStream?: boolean | null;
        isSeekable?: boolean | null;
    };
    requester?: unknown;
}
export interface CoreTrackSummary {
    identifier: string;
    title: string;
    author: string;
    uri: string;
    duration: string;
    artworkUrl: string | null;
    sourceName: string;
    isStream: boolean;
    isSeekable: boolean;
    requester: string | null;
}
export interface PlaylistSummary {
    isPlaylist: boolean;
    name: string;
    uri: string;
    duration: string;
    trackCount: number;
    tracks: CoreTrackSummary[];
}
export declare function buildTrackSummary(track: SummaryTrackLike): CoreTrackSummary;
