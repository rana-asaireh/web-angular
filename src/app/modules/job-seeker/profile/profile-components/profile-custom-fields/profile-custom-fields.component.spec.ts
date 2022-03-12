import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileCustomFieldsComponent } from './profile-custom-fields.component';

describe('ProfileCustomFieldsComponent', () => {
	let component: ProfileCustomFieldsComponent;
	let fixture: ComponentFixture<ProfileCustomFieldsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileCustomFieldsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileCustomFieldsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
