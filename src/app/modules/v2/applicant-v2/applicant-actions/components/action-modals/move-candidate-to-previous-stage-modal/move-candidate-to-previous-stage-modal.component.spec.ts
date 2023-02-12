import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoveCandidateToPreviousStageModalComponent } from './move-candidate-to-previous-stage-modal.component';

describe('MoveCandidateToPreviousStageModalComponent', () => {
	let component: MoveCandidateToPreviousStageModalComponent;
	let fixture: ComponentFixture<MoveCandidateToPreviousStageModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MoveCandidateToPreviousStageModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MoveCandidateToPreviousStageModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
