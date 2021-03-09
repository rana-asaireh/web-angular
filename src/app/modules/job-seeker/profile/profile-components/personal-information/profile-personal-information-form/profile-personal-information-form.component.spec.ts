import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfilePersonalInformationFormComponent } from './profile-personal-information-form.component';

describe('ProfilePersonalInformationFormComponent', () => {
	let component: ProfilePersonalInformationFormComponent;
	let fixture: ComponentFixture<ProfilePersonalInformationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfilePersonalInformationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfilePersonalInformationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
