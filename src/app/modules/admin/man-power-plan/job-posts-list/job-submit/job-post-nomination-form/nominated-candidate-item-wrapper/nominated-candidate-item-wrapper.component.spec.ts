import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NominatedCandidateItemWrapperComponent } from './nominated-candidate-item-wrapper.component';

describe('NominatedCandidateItemWrapperComponent', () => {
	let component: NominatedCandidateItemWrapperComponent;
	let fixture: ComponentFixture<NominatedCandidateItemWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [NominatedCandidateItemWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(NominatedCandidateItemWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
