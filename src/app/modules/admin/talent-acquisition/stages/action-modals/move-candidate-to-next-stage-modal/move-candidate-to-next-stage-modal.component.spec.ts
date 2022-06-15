import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoveCandidateToNextStageModalComponent } from './move-candidate-to-next-stage-modal.component';

describe('MoveCandidateToNextStageModalComponent', () => {
	let component: MoveCandidateToNextStageModalComponent;
	let fixture: ComponentFixture<MoveCandidateToNextStageModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MoveCandidateToNextStageModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MoveCandidateToNextStageModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
