import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OffersSharedWithCandidatesV2Component } from './offers-shared-with-candidates-v2.component';

describe('OffersSharedWithCandidatesV2Component', () => {
	let component: OffersSharedWithCandidatesV2Component;
	let fixture: ComponentFixture<OffersSharedWithCandidatesV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OffersSharedWithCandidatesV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OffersSharedWithCandidatesV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
