import { TestBed } from '@angular/core/testing';

import { AdminsCreateGuard } from './admins-create.guard';

describe('AdminsCreateGuard', () => {
  let guard: AdminsCreateGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(AdminsCreateGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
