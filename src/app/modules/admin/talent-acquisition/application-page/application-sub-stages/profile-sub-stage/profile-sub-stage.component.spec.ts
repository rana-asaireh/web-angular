import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileSubStageComponent } from './profile-sub-stage.component';

describe('ProfileSubStageComponent', () => {
	let component: ProfileSubStageComponent;
	let fixture: ComponentFixture<ProfileSubStageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileSubStageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileSubStageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
