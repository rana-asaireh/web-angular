import { ComponentFixture, TestBed } from '@angular/core/testing';

import { nominatedCandidateItemActionsComponent } from './nominated-candidate-item-actions.component';

describe('nominatedCandidateItemActionsComponent', () => {
	let component: nominatedCandidateItemActionsComponent;
	let fixture: ComponentFixture<nominatedCandidateItemActionsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [nominatedCandidateItemActionsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(nominatedCandidateItemActionsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
