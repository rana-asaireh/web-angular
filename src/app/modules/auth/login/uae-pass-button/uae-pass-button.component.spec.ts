import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UaePassButtonComponent } from './uae-pass-button.component';

describe('UaePassButtonComponent', () => {
  let component: UaePassButtonComponent;
  let fixture: ComponentFixture<UaePassButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UaePassButtonComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UaePassButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
