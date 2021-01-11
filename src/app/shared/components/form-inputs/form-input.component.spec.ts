import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoreInputsComponent } from './core-inputs.component';

describe('CoreInputsComponent', () => {
  let component: CoreInputsComponent;
  let fixture: ComponentFixture<CoreInputsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CoreInputsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CoreInputsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
