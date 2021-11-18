import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormBuilderSectionConfigModalComponent } from './form-builder-section-config-modal.component';

describe('FormBuilderSectionConfigModalComponent', () => {
	let component: FormBuilderSectionConfigModalComponent;
	let fixture: ComponentFixture<FormBuilderSectionConfigModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FormBuilderSectionConfigModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FormBuilderSectionConfigModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
