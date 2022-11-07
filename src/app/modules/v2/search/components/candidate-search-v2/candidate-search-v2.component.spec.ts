import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CandidateSearchV2Component } from './candidate-search-v2.component';

describe('CandidateSearchV2Component', () => {
	let component: CandidateSearchV2Component;
	let fixture: ComponentFixture<CandidateSearchV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CandidateSearchV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CandidateSearchV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
