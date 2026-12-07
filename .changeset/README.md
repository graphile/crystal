# Changesets notes

Docs: https://github.com/changesets/changesets

## publishConfig.directory

Our prepack scripts build publishable packages in `release/`. Changesets v3
selects Yarn for this workspace, but its Yarn publisher rejects
`publishConfig.directory`. We patch the CLI to select npm for publishing so it
honours the release directory.

To leverage this, we need the following in the relevant package.json:

```json
  "scripts": {
    // ...
    // Optional:
    "postpack": "echo 'FORBIDDEN' && exit 1"
  },
  "publishConfig": {
    "access": "public",
    "directory": "release"
  }
```

We use this, for example, in grafast so that we can release a webpacked version
of the code to clear development code and minimise require/import overhead.
