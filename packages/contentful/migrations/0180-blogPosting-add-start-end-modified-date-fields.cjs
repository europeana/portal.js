module.exports = function(migration) {
  const contentType = migration.editContentType('blogPosting');

  contentType
    .createField('dateModified')
    .name('Date modified')
    .type('Date')
    .localized(false)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false);
  contentType
    .createField('startDate')
    .name('Start date')
    .type('Date')
    .localized(false)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false);
  contentType
    .createField('endDate')
    .name('End date')
    .type('Date')
    .localized(false)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false);

  contentType.changeFieldControl('dateModified', 'builtin', 'datePicker', {});
  contentType.changeFieldControl('startDate', 'builtin', 'datePicker', {});
  contentType.changeFieldControl('endDate', 'builtin', 'datePicker', {});

  contentType.moveField('dateModified').afterField('datePublished');
  contentType.moveField('startDate').afterField('dateModified');
  contentType.moveField('endDate').afterField('startDate');
};
