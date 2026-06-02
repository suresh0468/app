import {apiSlice} from '@src/app/store/api/apiSlice';
import {Tags} from '@src/app/store/api/tags';

import type {Verse, VerseDTO} from '../model/types';

const versesApi = apiSlice.injectEndpoints({
  endpoints: builder => ({
    listVersesByChapter: builder.query<Verse[], number>({
      query: chapterId => `/chapters/${chapterId}/slokas`,
      transformResponse: (response: VerseDTO[]) =>
        response.map((item, index) => ({
          id: item.id,
          chapterNumber: item.chapter_id,
          verseNumber: index + 1,
          text: item.sloka,
          transliteration: item.transliteration,
          meaning: item.purport || '',
          explanation: item.explanation || '',
        })),
      providesTags: (_result, _error, chapterId) => [
        {type: Tags.Chapters, id: chapterId.toString()},
      ],
    }),
  }),
});

export const {useListVersesByChapterQuery} = versesApi;
export default versesApi;
