import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationTeamFeedsComponent } from './application-team-feeds.component';

describe('ApplicationTeamFeedsComponent', () => {
	let component: ApplicationTeamFeedsComponent;
	let fixture: ComponentFixture<ApplicationTeamFeedsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationTeamFeedsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationTeamFeedsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
