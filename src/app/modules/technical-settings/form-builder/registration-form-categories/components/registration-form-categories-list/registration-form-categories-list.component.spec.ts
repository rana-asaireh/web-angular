import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationFormCategoriesListComponent } from './registration-form-categories-list.component';

describe('RegistrationFormCategoriesListComponent', () => {
	let component: RegistrationFormCategoriesListComponent;
	let fixture: ComponentFixture<RegistrationFormCategoriesListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RegistrationFormCategoriesListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RegistrationFormCategoriesListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
