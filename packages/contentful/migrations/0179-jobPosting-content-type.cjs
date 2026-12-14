module.exports = function (migration) {
  const jobPosting = migration
    .createContentType("jobPosting")
    .name("Vacancy")
    .description("An advertised vacancy for a staff position, internship, etc")
    .displayField("title");

  jobPosting
    .createField("title")
    .name("Title")
    .type("Symbol")
    .localized(true)
    .required(true)
    .validations([
      {
        size: {
          max: 100,
        },

        message:
          "This is an H1 field, it needs to be not more than 100 characters.",
      },
    ])
    .disabled(false)
    .omitted(false);

  jobPosting
    .createField("identifier")
    .name("URL slug")
    .type("Symbol")
    .localized(false)
    .required(true)
    .validations([
      {
        unique: true,
      },
    ])
    .disabled(false)
    .omitted(false);

  jobPosting
    .createField("description")
    .name("Description")
    .type("Symbol")
    .localized(true)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false);

  jobPosting
    .createField("image")
    .name("Social media image")
    .type("Link")
    .localized(false)
    .required(false)
    .validations([
      {
        linkMimetypeGroup: ["image"],
      },
      {
        assetImageDimensions: {
          width: {
            min: 300,
            max: null,
          },

          height: {
            min: 250,
            max: null,
          },
        },

        message: "Please make sure the image is at least 300x250px",
      },
    ])
    .disabled(false)
    .omitted(false)
    .linkType("Asset");

  jobPosting
    .createField("employmentType")
    .name("Position type")
    .type("Symbol")
    .localized(false)
    .required(false)
    .validations([
      {
        in: ["Full-time", "Part-time", "Internship"],
      },
    ])
    .disabled(false)
    .omitted(false);

  jobPosting
    .createField("baseSalary")
    .name("Salary")
    .type("Symbol")
    .localized(false)
    .required(false)
    .validations([
      {
        size: {
          max: 50,
        },
      },
    ])
    .disabled(false)
    .omitted(false);

  jobPosting
    .createField("primaryImageOfPage")
    .name("Featured image")
    .type("Link")
    .localized(false)
    .required(false)
    .validations([
      {
        linkContentType: ["imageWithAttribution"],
      },
    ])
    .disabled(false)
    .omitted(false)
    .linkType("Entry");

  jobPosting
    .createField("datePosted")
    .name("Vacancy posted")
    .type("Date")
    .localized(false)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false);
  jobPosting
    .createField("validThrough")
    .name("Application deadline")
    .type("Date")
    .localized(false)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false);
  jobPosting
    .createField("jobLocation")
    .name("Location")
    .type("Symbol")
    .localized(false)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false);

  jobPosting
    .createField("hasPart")
    .name("Sections")
    .type("Array")
    .localized(false)
    .required(false)
    .validations([
      {
        size: {
          max: 40,
        },
      },
    ])
    .disabled(false)
    .omitted(false)
    .items({
      type: "Link",

      validations: [
        {
          linkContentType: ["richText"],
        },
      ],

      linkType: "Entry",
    });

  jobPosting.changeFieldControl("title", "builtin", "singleLine", {});
  jobPosting.changeFieldControl("identifier", "builtin", "slugEditor", {});

  jobPosting.changeFieldControl("description", "builtin", "singleLine", {
    helpText: "For SEO, please make sure there is a short description.",
  });

  jobPosting.changeFieldControl("image", "builtin", "assetLinkEditor", {});
  jobPosting.changeFieldControl("employmentType", "builtin", "dropdown", {});
  jobPosting.changeFieldControl("baseSalary", "builtin", "singleLine", {});
  jobPosting.changeFieldControl(
    "primaryImageOfPage",
    "builtin",
    "entryLinkEditor",
    {}
  );
  jobPosting.changeFieldControl("datePosted", "builtin", "datePicker", {});
  jobPosting.changeFieldControl("validThrough", "builtin", "datePicker", {});
  jobPosting.changeFieldControl("jobLocation", "builtin", "singleLine", {});
  jobPosting.changeFieldControl("hasPart", "builtin", "entryLinksEditor", {});
};
