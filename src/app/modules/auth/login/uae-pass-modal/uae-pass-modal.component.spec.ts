import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UaePassModalComponent } from './uae-pass-modal.component';

describe('UaePassModalComponent', () => {
  let component: UaePassModalComponent;
  let fixture: ComponentFixture<UaePassModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UaePassModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UaePassModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
