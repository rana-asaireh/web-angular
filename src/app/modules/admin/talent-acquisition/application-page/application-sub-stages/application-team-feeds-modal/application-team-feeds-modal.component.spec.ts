import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationTeamFeedsModalComponent } from './application-team-feeds-modal.component';

describe('ApplicationTeamFeedsModalComponent', () => {
	let component: ApplicationTeamFeedsModalComponent;
	let fixture: ComponentFixture<ApplicationTeamFeedsModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationTeamFeedsModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationTeamFeedsModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
