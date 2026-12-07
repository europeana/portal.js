import { collectionLinkGen } from './collectionLinkGen.js';

describe('utils/collectionLinkGen', () => {
  describe('collectionLinkGen', () => {
    describe('when the item id is not for data.europeana.eu', () => {
      const item = { id: 'http://data.example.org/item/1234', prefLabel: { en: 'Other site' } };

      it('is null', () => {
        expect(collectionLinkGen(item)).toBeNull();
      });
    });

    describe('when the item id is for data.europeana.eu', () => {
      const id = 'http://data.europeana.eu/concept/194';

      describe('and pathMatch is supplied', () => {
        const pathMatch = '194-visual-art';
        const item = { id, pathMatch };

        it('uses pathMatch in the link route', () => {
          expect(collectionLinkGen(item)).toEqual({
            name: 'collections-type-all', params: { pathMatch: '194-visual-art', type: 'topic' }
          });
        });
      });

      describe('and EN prefLabel is supplied', () => {
        const prefLabel = { en: 'Visual arts' };
        const item = { id, prefLabel };

        it('uses EN prefLabel in the link route', () => {
          expect(collectionLinkGen(item)).toEqual({
            name: 'collections-type-all', params: { pathMatch: '194-visual-arts', type: 'topic' }
          });
        });
      });

      describe('and neither pathMatch nor EN prefLabel is supplied', () => {
        const item = { id };

        it('uses the 2nd path part from the URI in the link route', () => {
          expect(collectionLinkGen(item)).toEqual({
            name: 'collections-type-all', params: { pathMatch: '194', type: 'topic' }
          });
        });
      });
    });
  });
});
