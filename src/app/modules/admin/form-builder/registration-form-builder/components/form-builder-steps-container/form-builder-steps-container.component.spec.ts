import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormBuilderStepsContainerComponent } from './form-builder-steps-container.component';

describe('FormBuilderStepsContainerComponent', () => {
	let component: FormBuilderStepsContainerComponent;
	let fixture: ComponentFixture<FormBuilderStepsContainerComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FormBuilderStepsContainerComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FormBuilderStepsContainerComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
