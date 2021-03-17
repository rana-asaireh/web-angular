import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PersonalInformationFilterComponent } from './personal-information-filter.component';

describe('PersonalInformationFilterComponent', () => {
	let component: PersonalInformationFilterComponent;
	let fixture: ComponentFixture<PersonalInformationFilterComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PersonalInformationFilterComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PersonalInformationFilterComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
