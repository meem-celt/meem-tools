import { ClientNameConventionPipe } from './client-name-convention.pipe';

describe('ClientNameConventionPipe', () => {
  it('create an instance', () => {
    const pipe = new ClientNameConventionPipe();
    expect(pipe).toBeTruthy();
  });
});
