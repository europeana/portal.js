module.exports = function(migration) {
  const landingPage = migration.editContentType('landingPage');

  landingPage.editField('hasPart').items({
    type: 'Link',
    validations: [
      {
        linkContentType: [
          'automatedPersonGroup',
          'cardGroup',
          'documentLinkSection',
          'embedSection',
          'illustrationGroup',
          'imageCard',
          'imageCardGroup',
          'infoCardGroup',
          'landingSubSection',
          'personGroup',
          'primaryCallToAction',
          'testimonialCardGroup'
        ]
      }
    ],
    linkType: 'Entry'
  });

  const landingSubSection = migration.editContentType('landingSubSection');

  landingSubSection.editField('hasPart').items({
    type: 'Link',
    validations: [
      {
        linkContentType: [
          'automatedCardGroup',
          'automatedPersonGroup',
          'cardGroup',
          'documentLinkSection',
          'illustrationGroup',
          'infoCardGroup',
          'imageCard',
          'personGroup',
          'testimonialCardGroup'
        ]
      }
    ],

    linkType: 'Entry'
  });
};
