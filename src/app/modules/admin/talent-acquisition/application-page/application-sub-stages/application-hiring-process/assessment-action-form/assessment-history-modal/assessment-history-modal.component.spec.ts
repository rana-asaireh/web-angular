import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssessmentHistoryModalComponent } from './assessment-history-modal.component';

describe('AssessmentHistoryModalComponent', () => {
	let component: AssessmentHistoryModalComponent;
	let fixture: ComponentFixture<AssessmentHistoryModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AssessmentHistoryModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AssessmentHistoryModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
