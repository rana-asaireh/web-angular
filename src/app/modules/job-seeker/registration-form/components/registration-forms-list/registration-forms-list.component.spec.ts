import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationFormsListComponent } from './registration-forms-list.component';

describe('RegistrationFormsListComponent', () => {
	let component: RegistrationFormsListComponent;
	let fixture: ComponentFixture<RegistrationFormsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RegistrationFormsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RegistrationFormsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
