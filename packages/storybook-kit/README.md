# @popcan/storybook-kit

What stories share: decorators (motion and tooltip providers, the light and dark toolbar global), and sample helpers
for long text, many items and loading, failed and loaded states. Used by `apps/storybook` and by stories in
`packages/*/src`. Its exports point at TypeScript source. `sampleDevices`, `sampleDeviceNames` and `sampleServers` are the invented devices and servers the page stories share.
The file samples (`sampleEntries`, `sampleRoots`, `sampleImages`, `sampleFilesNow`, `sampleFileText`), the persona
(`samplePersona`, `emptyPersona`) and the calendar week (`storyEvents`, `storyAt`, `storyNow`, `storyZone`,
`storyHostile`) live here so no vendored package ships story data; they take their types and calendar math from
`@popcan/ui`, the only reason this package depends on it.
The apps (`sampleApps`, `sampleApp`, `SampleScreen`, `sampleShots` and the task, history, review and store text samples)
are what the Apps stories and `Pages/Apps` share.
