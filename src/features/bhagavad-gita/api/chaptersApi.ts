import {apiSlice} from '@src/app/store/api/apiSlice';
import {Tags} from '@src/app/store/api/tags';

import type {Chapter, ChapterDTO} from '../model/types';

// Backend response matches Chapter[] directly (from chapter.go listChapters handler)
interface ListChaptersParams {
  page_id: number;
  page_size: number;
}

const chaptersApi = apiSlice.injectEndpoints({
  endpoints: builder => ({
    listChapters: builder.query<Chapter[], ListChaptersParams>({
      query: ({page_id, page_size}) => ({
        url: '/chapters',
        params: {page_id, page_size},
      }),
      transformResponse: (response: ChapterDTO[]) =>
        response.map(item => ({
          id: item.ID,
          title: item.Title,
          subtitle: item.Subtitle,
          description: item.Description,
        })),
    }),

    getChapter: builder.query<Chapter, number>({
      query: id => `/chapters/${id}`,
      transformResponse: (item: ChapterDTO) => ({
        id: item.ID,
        title: item.Title,
        subtitle: item.Subtitle,
        description: item.Description,
      }),
      providesTags: (_result, _error, id) => [
        {type: Tags.Chapters, id: id.toString()},
      ],
    }),
  }),
});

export const {useListChaptersQuery, useGetChapterQuery} = chaptersApi;
export default chaptersApi;
