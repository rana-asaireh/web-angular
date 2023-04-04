import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileMiniCardComponent } from './profile-mini-card.component';

describe('ProfileMiniCardComponent', () => {
	let component: ProfileMiniCardComponent;
	let fixture: ComponentFixture<ProfileMiniCardComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileMiniCardComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileMiniCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
