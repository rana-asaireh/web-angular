import { ComponentFixture, TestBed } from '@angular/core/testing';

import { secondaryStepperComponent } from './secondary-stepper.component';

describe('secondaryStepperComponent', () => {
	let component: secondaryStepperComponent;
	let fixture: ComponentFixture<secondaryStepperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [secondaryStepperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(secondaryStepperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
