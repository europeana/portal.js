module.exports = function(migration) {
  const automatedPersonGroup = migration
    .createContentType('automatedPersonGroup')
    .name('Automated person group')
    .description('Automated person group per working group or task force')
    .displayField('identifier');

  automatedPersonGroup
    .createField('identifier')
    .name('Group ID')
    .type('Symbol')
    .localized(false)
    .required(true)
    .validations([
      {
        unique: true
      }
    ])
    .disabled(false)
    .omitted(false);

  const blogPosting = migration.editContentType('blogPosting');

  blogPosting
    .editField('hasPart').items({
      type: 'Link',
      validations: [
        {
          linkContentType: ['automatedPersonGroup', 'cardGroup', 'documentLinkSection', 'embed', 'imageComparison', 'imageWithAttribution', 'link', 'personGroup', 'richText']
        }
      ],
      linkType: 'Entry'
    });

  const landingPage = migration.editContentType('landingPage');

  landingPage.editField('hasPart').items({
    type: 'Link',
    validations: [
      {
        linkContentType: [
          'automatedPersonGroup',
          'cardGroup',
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
