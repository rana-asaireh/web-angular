import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileVideoModalComponent } from './profile-video-modal.component';

describe('ProfileVideoModalComponent', () => {
	let component: ProfileVideoModalComponent;
	let fixture: ComponentFixture<ProfileVideoModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileVideoModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileVideoModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
