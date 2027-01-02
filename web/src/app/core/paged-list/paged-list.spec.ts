import { Subject } from 'rxjs';
import { type LoadedPage, PagedList } from './paged-list';

describe('PagedList', () => {
  let list: PagedList<string>;
  let requests: { page: number; response: Subject<LoadedPage<string>> }[];

  beforeEach(() => {
    list = new PagedList((item) => item);
    requests = [];
  });

  const loadPage = (page: number) => {
    const response = new Subject<LoadedPage<string>>();
    requests.push({ page, response });
    return response;
  };
  const pages = () => requests.map(({ page }) => page);
  const answer = (items: string[], hasNextPage = true) =>
    requests.at(-1)?.response.next({ items, hasNextPage });
  const fail = (error: unknown) => requests.at(-1)?.response.error(error);

  it('starts empty and asks for nothing', () => {
    expect(list.status()).toBe('idle');
    expect(list.items()).toEqual([]);
    list.loadNextPage();
    list.retryFailedPage();
    expect(list.status()).toBe('idle');
  });

  it('adds each page after the previous one, until the last', () => {
    list.loadFirstPage(loadPage);
    expect(list.status()).toBe('loadingFirstPage');
    answer(['a', 'b']);
    expect(list.status()).toBe('ready');

    list.loadNextPage();
    expect(list.status()).toBe('loadingNextPage');
    expect(list.items()).toEqual(['a', 'b']);
    answer(['c'], false);
    expect(list.items()).toEqual(['a', 'b', 'c']);
    expect(list.hasNextPage()).toBe(false);

    list.loadNextPage();
    expect(pages()).toEqual([0, 1]);
  });

  it('asks for a page only once at a time', () => {
    list.loadFirstPage(loadPage);
    list.loadNextPage();
    answer(['a']);
    list.loadNextPage();
    list.loadNextPage();
    expect(pages()).toEqual([0, 1]);
  });

  it('keeps an item once, within a page and between pages', () => {
    list.loadFirstPage(loadPage);
    answer(['a', 'a', 'b']);
    list.loadNextPage();
    answer(['b', 'c']);
    expect(list.items()).toEqual(['a', 'b', 'c']);
  });

  it('keeps the items after a failure, and asks again only for the missing page', () => {
    const error = new Error('Lost');
    list.loadFirstPage(loadPage);
    answer(['a']);
    list.loadNextPage();
    fail(error);
    expect(list.status()).toBe('failed');
    expect(list.error()).toBe(error);
    expect(list.items()).toEqual(['a']);

    list.loadNextPage();
    expect(pages()).toEqual([0, 1]);

    list.retryFailedPage();
    expect(list.status()).toBe('loadingNextPage');
    expect(list.error()).toBeNull();
    answer(['b']);
    expect(list.items()).toEqual(['a', 'b']);
    expect(pages()).toEqual([0, 1, 1]);
  });

  it('asks again for the first page', () => {
    list.loadFirstPage(loadPage);
    fail(new Error('Lost'));
    list.retryFailedPage();
    expect(list.status()).toBe('loadingFirstPage');
    expect(pages()).toEqual([0, 0]);
  });

  it('forgets the previous list and its late answer', () => {
    list.loadFirstPage(loadPage);
    answer(['a']);
    list.loadNextPage();
    const late = requests.at(-1)?.response;

    list.loadFirstPage(loadPage);
    expect(late?.observed).toBe(false);
    expect(list.items()).toEqual([]);
    answer(['a', 'b']);
    expect(list.items()).toEqual(['a', 'b']);
    expect(pages()).toEqual([0, 1, 0]);
  });

  it('cancels the request when it is cleared', () => {
    list.loadFirstPage(loadPage);
    list.clear();
    expect(requests.at(-1)?.response.observed).toBe(false);
    expect(list.status()).toBe('idle');
  });
});
