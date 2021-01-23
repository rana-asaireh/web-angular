import { TestBed } from '@angular/core/testing';

import { AdminsUpdateGuard } from './admins-update.guard';

describe('AdminsUpdateGuard', () => {
  let guard: AdminsUpdateGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(AdminsUpdateGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
