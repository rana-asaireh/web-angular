import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CandidatesListV2Component } from './candidates-list-v2.component';

describe('CandidatesListV2Component', () => {
	let component: CandidatesListV2Component;
	let fixture: ComponentFixture<CandidatesListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CandidatesListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CandidatesListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
