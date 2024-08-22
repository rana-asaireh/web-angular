import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationFormCategoryModalComponent } from './registration-form-category-modal.component';

describe('RegistrationFormCategoryModalComponent', () => {
	let component: RegistrationFormCategoryModalComponent;
	let fixture: ComponentFixture<RegistrationFormCategoryModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RegistrationFormCategoryModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RegistrationFormCategoryModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
