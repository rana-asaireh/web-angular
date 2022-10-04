import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvancedSharedApplicantsV2Component } from './advanced-shared-applicants-v2.component';

describe('AdvancedSharedApplicantsV2Component', () => {
	let component: AdvancedSharedApplicantsV2Component;
	let fixture: ComponentFixture<AdvancedSharedApplicantsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AdvancedSharedApplicantsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AdvancedSharedApplicantsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
