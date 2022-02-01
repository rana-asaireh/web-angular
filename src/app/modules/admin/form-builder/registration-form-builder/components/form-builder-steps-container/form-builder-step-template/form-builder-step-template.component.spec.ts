import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormBuilderStepTemplateComponent } from './form-builder-step-template.component';

describe('FormBuilderStepTemplateComponent', () => {
	let component: FormBuilderStepTemplateComponent;
	let fixture: ComponentFixture<FormBuilderStepTemplateComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FormBuilderStepTemplateComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FormBuilderStepTemplateComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
