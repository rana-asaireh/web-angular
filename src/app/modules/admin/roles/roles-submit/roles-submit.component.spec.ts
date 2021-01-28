import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RolesSubmitComponent } from './roles-submit.component';

describe('RolesSubmitComponent', () => {
  let component: RolesSubmitComponent;
  let fixture: ComponentFixture<RolesSubmitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RolesSubmitComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RolesSubmitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
