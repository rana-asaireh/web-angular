import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CandidateSearchItemV2Component } from './candidate-search-item-v2.component';

describe('CandidateSearchItemV2Component', () => {
	let component: CandidateSearchItemV2Component;
	let fixture: ComponentFixture<CandidateSearchItemV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CandidateSearchItemV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CandidateSearchItemV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
