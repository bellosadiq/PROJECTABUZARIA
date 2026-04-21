const { spawnSync } = require('node:child_process');

const steps = [
  'seedDepartments.js',
  'seedCourses.js',
  'seedStaff.js',
  'seedLecturers.js',
  'seedStudents.js',
  'seedRegistrations.js',
  'seedResults.js',
];

for (const step of steps) {
  const result = spawnSync(process.execPath, [__dirname + `/${step}`], {
    stdio: 'inherit',
  });

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

console.log('Demo data seed completed successfully.');
