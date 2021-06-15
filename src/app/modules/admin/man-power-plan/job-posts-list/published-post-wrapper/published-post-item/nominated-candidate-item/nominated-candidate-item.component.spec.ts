import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NominatedCandidateItemComponent } from './nominated-candidate-item.component';

describe('NominatedCandidateItemComponent', () => {
	let component: NominatedCandidateItemComponent;
	let fixture: ComponentFixture<NominatedCandidateItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [NominatedCandidateItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(NominatedCandidateItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
