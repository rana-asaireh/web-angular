import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColoredArrowStepperComponent } from './colored-arrow-stepper.component';

describe('ColoredArrowStepperComponent', () => {
	let component: ColoredArrowStepperComponent;
	let fixture: ComponentFixture<ColoredArrowStepperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ColoredArrowStepperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ColoredArrowStepperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
