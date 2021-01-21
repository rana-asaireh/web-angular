import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeftNavChildComponent } from './left-nav-child.component';

describe('LeftNavChildComponent', () => {
  let component: LeftNavChildComponent;
  let fixture: ComponentFixture<LeftNavChildComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LeftNavChildComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LeftNavChildComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
