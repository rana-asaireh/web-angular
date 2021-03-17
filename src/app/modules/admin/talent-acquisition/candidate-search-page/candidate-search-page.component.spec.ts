import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CandidateSearchPageComponent } from './candidate-search-page.component';

describe('CandidateSearchPageComponent', () => {
	let component: CandidateSearchPageComponent;
	let fixture: ComponentFixture<CandidateSearchPageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CandidateSearchPageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CandidateSearchPageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
