import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CandidateHistoryModalComponent } from './candidate-history-modal.component';

describe('CandidateHistoryModalComponent', () => {
	let component: CandidateHistoryModalComponent;
	let fixture: ComponentFixture<CandidateHistoryModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CandidateHistoryModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CandidateHistoryModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
