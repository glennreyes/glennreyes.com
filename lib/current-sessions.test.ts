import { describe, expect, it } from 'vitest';

import { listSessions } from './current-sessions';

describe('listSessions', () => {
  it('lists each current session once even after its first appearance is recorded', () => {
    const current = [
      { slug: 'first', title: 'First talk' },
      { slug: 'second', title: 'Second talk' },
    ];
    const archive = [
      { slug: 'second', title: 'Earlier title' },
      { slug: 'past', title: 'Previous talk' },
    ];

    expect(listSessions(current, archive)).toEqual([
      { slug: 'first', title: 'First talk', status: 'ACTIVE' },
      { slug: 'second', title: 'Second talk', status: 'ACTIVE' },
      { slug: 'past', title: 'Previous talk', status: 'INACTIVE' },
    ]);
  });
});
