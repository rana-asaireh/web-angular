import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CandidateHistoryItemComponent } from './candidate-history-item.component';

describe('CandidateHistoryItemComponent', () => {
	let component: CandidateHistoryItemComponent;
	let fixture: ComponentFixture<CandidateHistoryItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CandidateHistoryItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CandidateHistoryItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
