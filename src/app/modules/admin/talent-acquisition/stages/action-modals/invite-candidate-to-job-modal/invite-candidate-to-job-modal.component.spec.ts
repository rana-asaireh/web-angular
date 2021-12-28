import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviteCandidateToJobModalComponent } from './invite-candidate-to-job-modal.component';

describe('InviteCandidateToJobModalComponent', () => {
	let component: InviteCandidateToJobModalComponent;
	let fixture: ComponentFixture<InviteCandidateToJobModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviteCandidateToJobModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviteCandidateToJobModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
