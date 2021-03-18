import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamFeedsSubStageComponent } from './team-feeds-sub-stage.component';

describe('TeamFeedsSubStageComponent', () => {
	let component: TeamFeedsSubStageComponent;
	let fixture: ComponentFixture<TeamFeedsSubStageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TeamFeedsSubStageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TeamFeedsSubStageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
