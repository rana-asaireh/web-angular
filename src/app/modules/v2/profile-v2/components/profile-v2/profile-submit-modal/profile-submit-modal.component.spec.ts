import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileSubmitModalComponent } from './profile-submit-modal.component';

describe('ProfileSubmitModalComponent', () => {
	let component: ProfileSubmitModalComponent;
	let fixture: ComponentFixture<ProfileSubmitModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileSubmitModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileSubmitModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
