import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NominatedCandidateItemActionsComponent } from './nominated-candidate-item-actions.component';

describe('NominatedCandidateItemActionsComponent', () => {
	let component: NominatedCandidateItemActionsComponent;
	let fixture: ComponentFixture<NominatedCandidateItemActionsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [NominatedCandidateItemActionsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(NominatedCandidateItemActionsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
