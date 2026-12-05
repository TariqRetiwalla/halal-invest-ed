import { realpathSync } from 'node:fs';
import { relative } from 'node:path';

// This inventory survives deletion or accidental exclusion of a required spec.
const browserTitles = [
  'synthetic learner retries sign-in, reads the unlocked lesson and retains access after reload',
  'native landing uses the learning palette and text-first feature cards',
];
const requiredByProject = {
  integration: {
    file: 'contract.spec.ts',
    titles: ['session and lesson access agree with the disposable student membership and saved state'],
  },
  desktop: { file: 'lesson.spec.ts', titles: browserTitles },
  mobile: { file: 'lesson.spec.ts', titles: browserTitles },
};

export default class RequiredScenarios {
  constructor({ projects }) {
    this.projects = projects;
  }

  onBegin(_config, suite) {
    this.suite = suite;
  }

  async onEnd() {
    const problems = [];
    const collected = this.suite?.allTests() ?? [];
    for (const project of this.projects) {
      const { file, titles } = requiredByProject[project];
      const tests = collected.filter(item => item.parent.project()?.name === project);
      for (const title of titles) {
        const matches = tests.filter(item =>
          item.title === title && relative(realpathSync(item.parent.project().testDir), item.location.file) === file
        );
        if (matches.length !== 1) {
          problems.push(`[${project}] ${title}: expected one required case, found ${matches.length}`);
          continue;
        }
        const [item] = matches;
        const statuses = item.results.map(attempt => attempt.status);
        if (item.expectedStatus !== 'passed' || statuses.length !== 1 || statuses[0] !== 'passed') {
          problems.push(`[${project}] ${title}: expectedStatus=${item.expectedStatus}, actual=${statuses.join(',') || 'no attempts'}`);
        }
      }
    }
    if (problems.length) {
      console.error('Mandatory acceptance failed:\n' + problems.join('\n'));
      return { status: 'failed' };
    }
  }
}
