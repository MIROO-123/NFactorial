export interface MbArtistCredit { name: string; artist?: { id: string; name: string }; }
export interface MbTag { name: string; count?: number; }
export interface MbArtist {
  id: string; name: string; country?: string; disambiguation?: string;
  area?: { name: string }; 'life-span'?: { begin?: string; end?: string; ended?: boolean };
  genres?: MbTag[]; tags?: MbTag[];
}
export interface MbRecording { id: string; title: string; length?: number; 'artist-credit'?: MbArtistCredit[]; genres?: MbTag[]; tags?: MbTag[]; relations?: Array<{ work?: { languages?: string[] } }>; releases?: Array<{ id: string; title: string; date?: string; country?: string; 'release-group'?: { id: string; title?: string; 'first-release-date'?: string; genres?: MbTag[] } }>; }
export interface MbReleaseGroup { id: string; title: string; 'first-release-date'?: string; 'primary-type'?: string; 'artist-credit'?: MbArtistCredit[]; genres?: MbTag[]; tags?: MbTag[]; releases?: Array<{ id: string; title: string; date?: string; status?: string }> }
export interface MbMedium { position: number; tracks?: Array<{ id: string; title: string; length?: number; position: number; recording?: { id: string } }> }
export interface MbRelease { id: string; title: string; date?: string; country?: string; media?: MbMedium[]; 'artist-credit'?: MbArtistCredit[]; 'release-group'?: MbReleaseGroup; }
export interface SearchResponse { artists?: MbArtist[]; recordings?: MbRecording[]; 'release-groups'?: MbReleaseGroup[]; }
