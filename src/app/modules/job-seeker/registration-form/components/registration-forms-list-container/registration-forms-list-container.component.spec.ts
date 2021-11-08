import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationFormsListContainerComponent } from './registration-forms-list-container.component';

describe('RegistrationFormsListContainerComponent', () => {
	let component: RegistrationFormsListContainerComponent;
	let fixture: ComponentFixture<RegistrationFormsListContainerComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RegistrationFormsListContainerComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RegistrationFormsListContainerComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
