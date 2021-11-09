import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormBuilderAvailableInputsListComponent } from './form-builder-available-inputs-list.component';

describe('FormBuilderAvailableInputsListComponent', () => {
	let component: FormBuilderAvailableInputsListComponent;
	let fixture: ComponentFixture<FormBuilderAvailableInputsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FormBuilderAvailableInputsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FormBuilderAvailableInputsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
