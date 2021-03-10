import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PersonalInformationModalComponent } from './personal-information-modal.component';

describe('PersonalInformationModalComponent', () => {
	let component: PersonalInformationModalComponent;
	let fixture: ComponentFixture<PersonalInformationModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PersonalInformationModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PersonalInformationModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
