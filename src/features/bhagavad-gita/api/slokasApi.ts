import {apiSlice} from '@src/app/store/api/apiSlice';
import {Tags} from '@src/app/store/api/tags';

// Matches slokaResponse from sloka.go
interface Sloka {
  id: number;
  chapter_id: number;
  sloka: string;
  transliteration: string;
  purport?: string;
  explanation?: string;
}

const slokasApi = apiSlice.injectEndpoints({
  endpoints: builder => ({
    listSlokasByChapter: builder.query<Sloka[], number>({
      query: chapterId => `/chapters/${chapterId}/slokas`,
    }),

    getSloka: builder.query<Sloka, number>({
      query: id => `/slokas/${id}`,
      providesTags: (_result, _error, id) => [
        {type: Tags.Slokas, id: id.toString()},
      ],
    }),
  }),
});

export const {useListSlokasByChapterQuery, useGetSlokaQuery} = slokasApi;
export default slokasApi;
