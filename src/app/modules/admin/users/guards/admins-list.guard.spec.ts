import { TestBed } from '@angular/core/testing';

import { AdminsListGuard } from './admins-list.guard';

describe('AdminsListGuard', () => {
  let guard: AdminsListGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(AdminsListGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
